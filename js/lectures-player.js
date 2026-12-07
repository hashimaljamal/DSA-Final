/* Lectures tab: video player with subtitles, playback speed, clickable transcript and resume.
 * Lecture data (titles + subtitle cues) comes from js/lectures.js, loaded on first use.
 * Subtitles are added with the TextTrack API, so they work from GitHub Pages and from a local file,
 * and they stay visible in fullscreen.
 */
(function () {
  'use strict';

  const SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3];

  const store = {
    get(k, d) { try { const v = localStorage.getItem('dsa:' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('dsa:' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };

  let L = [];               // lectures
  let current = null;       // current lecture object
  let video = null;
  let track = null;
  let lineEls = [];
  let activeLine = -1;
  let userScrolledAt = 0;
  let saveTimer = 0;
  const positions = store.get('lecPos', {});   // id -> seconds
  const watched = store.get('lecMax', {});     // id -> furthest second reached

  const $ = id => document.getElementById(id);

  function fmt(t) {
    t = Math.max(0, Math.floor(t));
    const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
  }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  /* ---------- lecture list & progress ---------- */
  const isDone = lec => (watched[lec.id] || 0) >= lec.duration * 0.95;
  const pctOf = lec => Math.min(100, Math.round(100 * (watched[lec.id] || 0) / (lec.duration || 1)));
  function fmtLong(t) {
    t = Math.round(t / 60);
    const h = Math.floor(t / 60), m = t % 60;
    return h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m`;
  }

  function renderList() {
    const ol = $('lec-list');
    ol.innerHTML = '';
    L.forEach(lec => {
      const li = document.createElement('li');
      li.className = 'lec-row';
      li.dataset.id = lec.id;
      const b = document.createElement('button');
      b.className = 'lec-item' + (current && current.id === lec.id ? ' active' : '');
      b.setAttribute('aria-current', current && current.id === lec.id ? 'true' : 'false');
      b.innerHTML =
        `<span class="lec-num">${esc(lec.num)}</span>` +
        `<span class="lec-meta"><span class="lec-name">${esc(lec.title)}</span>` +
        `<span class="lec-sub"></span>` +
        `<span class="lec-prog"><span></span></span></span>`;
      b.addEventListener('click', () => load(lec.id, true));
      const t = document.createElement('button');
      t.className = 'lec-mark';
      t.addEventListener('click', e => { e.stopPropagation(); setWatched(lec, !isDone(lec)); });
      li.append(b, t);
      ol.appendChild(li);
    });
    updateProgress();
  }

  /* Refresh every progress display without rebuilding the list (keeps keyboard focus). */
  function updateProgress() {
    let total = 0, seen = 0, done = 0;
    L.forEach(lec => {
      total += lec.duration;
      seen += Math.min(lec.duration, watched[lec.id] || 0);
      if (isDone(lec)) done++;
      const li = document.querySelector(`#lec-list .lec-row[data-id="${lec.id}"]`);
      if (!li) return;
      const pct = pctOf(lec), d = isDone(lec);
      li.classList.toggle('done', d);
      li.querySelector('.lec-sub').textContent = fmt(lec.duration) + (d ? ' · ✓ watched' : pct > 0 ? ' · ' + pct + '%' : '');
      li.querySelector('.lec-prog span').style.width = (d ? 100 : pct) + '%';
      const t = li.querySelector('.lec-mark');
      t.textContent = d ? '✓' : '';
      t.title = d ? 'Mark as unwatched' : 'Mark as watched';
      t.setAttribute('aria-label', `${t.title}: ${lec.title}`);
      t.setAttribute('aria-pressed', String(d));
    });
    const pct = total ? Math.round(100 * seen / total) : 0;
    $('course-pct').textContent = pct + '%';
    $('course-bar').style.width = (total ? 100 * seen / total : 0) + '%';
    $('course-bar').parentElement.setAttribute('aria-valuenow', String(pct));
    $('course-time').textContent = `${fmtLong(seen)} of ${fmtLong(total)} watched`;
    $('course-count').textContent = `${done} of ${L.length} lectures done · ${fmtLong(total - seen)} left`;
    const show = document.querySelector('#panel-lectures .show-side');
    if (show) show.lastChild.textContent = `Lectures · ${pct}% watched`;
    if (current) {
      const d = isDone(current);
      const mb = $('lec-mark');
      mb.textContent = d ? '✓ Watched' : 'Mark as watched';
      mb.setAttribute('aria-pressed', String(d));
      mb.title = d ? 'Click to mark this lecture as unwatched' : 'Mark this lecture as fully watched';
    }
  }

  function setWatched(lec, done) {
    if (done) {
      watched[lec.id] = lec.duration;
    } else {
      watched[lec.id] = 0;
      positions[lec.id] = 0;
      if (current && current.id === lec.id && video) { video.pause(); video.currentTime = 0; }
    }
    store.set('lecPos', positions);
    store.set('lecMax', watched);
    updateProgress();
  }

  /* ---------- speed ---------- */
  function buildSpeed() {
    const seg = $('speed-seg');
    seg.innerHTML = '';
    SPEEDS.forEach(r => {
      const b = document.createElement('button');
      b.textContent = r + '×';
      b.dataset.rate = r;
      b.addEventListener('click', () => setSpeed(r));
      seg.appendChild(b);
    });
    markSpeed(store.get('lecSpeed', 1));
  }
  function setSpeed(r) {
    r = Math.min(4, Math.max(0.25, Math.round(r * 100) / 100));
    store.set('lecSpeed', r);
    if (video) video.playbackRate = r;
    markSpeed(r);
  }
  function markSpeed(r) {
    document.querySelectorAll('#speed-seg button').forEach(b => {
      b.setAttribute('aria-pressed', String(Number(b.dataset.rate) === r));
    });
    $('speed-label').textContent = SPEEDS.includes(r) ? 'Speed' : 'Speed ' + r + '×';
  }
  function stepSpeed(dir) {
    const r = video ? video.playbackRate : store.get('lecSpeed', 1);
    const i = SPEEDS.findIndex(s => s >= r - 1e-9);
    const next = SPEEDS[Math.min(SPEEDS.length - 1, Math.max(0, (i < 0 ? SPEEDS.length - 1 : i) + dir))];
    setSpeed(next);
  }

  /* ---------- captions ---------- */
  function applyCaptions() {
    const on = store.get('lecCC', true);
    if (track) track.mode = on ? 'showing' : 'hidden';
    $('cc-toggle').setAttribute('aria-pressed', String(on));
    const big = store.get('lecCCBig', false);
    $('player').classList.toggle('cc-big', big);
    $('cc-size').setAttribute('aria-pressed', String(big));
  }

  /* ---------- load a lecture ---------- */
  function load(id, autoplay) {
    const lec = L.find(x => x.id === id) || L[0];
    if (!lec) return;
    if (video && current) savePos();
    current = lec;
    store.set('lecCurrent', lec.id);

    $('lec-kicker').textContent = 'Lecture ' + lec.num + ' · ' + fmt(lec.duration);
    $('lec-title').textContent = lec.title;
    if (window.DSA) window.DSA.setTitle('lectures', 'Lecture ' + lec.num + ': ' + lec.title);
    $('lec-download').href = lec.srt;
    $('lec-download').setAttribute('download', lec.id + '.srt');
    $('lec-prev').disabled = L.indexOf(lec) === 0;
    $('lec-next').disabled = L.indexOf(lec) === L.length - 1;

    // Fresh <video> each time (text tracks can't be removed from an element).
    const box = $('player');
    box.innerHTML = '';
    video = document.createElement('video');
    video.controls = true;
    video.preload = 'metadata';
    video.playsInline = true;
    video.setAttribute('aria-label', 'Lecture ' + lec.num + ': ' + lec.title);
    video.src = lec.video;
    box.appendChild(video);

    track = video.addTextTrack('subtitles', 'English', 'en');
    const Cue = window.VTTCue || window.TextTrackCue;
    lec.cues.forEach(([a, b, text]) => {
      try { const c = new Cue(a, b, text); c.line = -2; track.addCue(c); } catch (e) { /* ignore */ }
    });
    applyCaptions();

    video.addEventListener('loadedmetadata', () => {
      video.playbackRate = store.get('lecSpeed', 1);
      const pos = positions[lec.id] || 0;
      if (pos > 5 && pos < video.duration - 10) video.currentTime = pos;
    });
    video.addEventListener('ratechange', () => {
      if (Math.abs(video.playbackRate - store.get('lecSpeed', 1)) > 1e-6) {
        store.set('lecSpeed', video.playbackRate);
        markSpeed(video.playbackRate);
      }
    });
    video.addEventListener('timeupdate', onTime);
    video.addEventListener('pause', savePos);
    video.addEventListener('ended', () => { watched[lec.id] = lec.duration; savePos(); updateProgress(); });

    renderTranscript();
    renderList();
    if (autoplay) {
      const p = video.play();
      if (p && p.catch) p.catch(() => { /* autoplay blocked: user presses play */ });
    }
  }

  function savePos() {
    if (!video || !current) return;
    if (video.currentTime < 1 && !(positions[current.id] > 1)) return;   // nothing played yet (or just reset)
    positions[current.id] = video.currentTime;
    watched[current.id] = Math.max(watched[current.id] || 0, video.currentTime);
    store.set('lecPos', positions);
    store.set('lecMax', watched);
  }

  /* ---------- transcript ---------- */
  function renderTranscript() {
    const body = $('tx-body');
    body.innerHTML = '';
    lineEls = [];
    activeLine = -1;
    const frag = document.createDocumentFragment();
    current.cues.forEach(([a, , text], i) => {
      const row = document.createElement('button');
      row.className = 'tx-line';
      row.dataset.i = i;
      row.innerHTML = `<span class="tx-time">${fmt(a)}</span><span class="tx-text">${esc(text)}</span>`;
      row.addEventListener('click', () => {
        video.currentTime = a;
        const p = video.play(); if (p && p.catch) p.catch(() => {});
      });
      frag.appendChild(row);
      lineEls.push(row);
    });
    body.appendChild(frag);
    $('tx-search').value = '';
    $('tx-status').textContent = current.cues.length + ' lines · click any line to jump there';
  }

  function cueIndexAt(t) {
    const c = current.cues;
    let lo = 0, hi = c.length - 1, ans = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (c[mid][0] <= t) { ans = mid; lo = mid + 1; } else hi = mid - 1;
    }
    return ans;
  }

  function onTime() {
    if (!current) return;
    const i = cueIndexAt(video.currentTime);
    if (i !== activeLine) {
      if (lineEls[activeLine]) lineEls[activeLine].classList.remove('active');
      activeLine = i;
      const el = lineEls[i];
      if (el) {
        el.classList.add('active');
        if ($('tx-follow').checked && Date.now() - userScrolledAt > 4000 && el.offsetParent !== null) {
          const body = $('tx-body');
          body.scrollTo({ top: el.offsetTop - body.clientHeight / 3, behavior: 'smooth' });
        }
      }
    }
    const now = Date.now();
    if (now - saveTimer > 5000) { saveTimer = now; savePos(); updateProgress(); }
  }

  function search() {
    const q = $('tx-search').value.trim().toLowerCase();
    let n = 0;
    lineEls.forEach((el, i) => {
      const text = current.cues[i][2];
      const hit = !q || text.toLowerCase().includes(q);
      el.hidden = !hit;
      if (hit && q) n++;
      const span = el.querySelector('.tx-text');
      if (q && hit) {
        const re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
        span.innerHTML = esc(text).replace(re, '<mark>$1</mark>');
      } else span.textContent = text;
    });
    $('tx-status').textContent = q
      ? `${n} line${n === 1 ? '' : 's'} mention “${$('tx-search').value.trim()}”`
      : current.cues.length + ' lines · click any line to jump there';
  }

  /* ---------- keyboard ---------- */
  function onKey(e) {
    if ($('panel-lectures').hidden || !video) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (k === ' ' && tag !== 'button' && tag !== 'video') { e.preventDefault(); video.paused ? video.play() : video.pause(); }
    else if (k === 'j' || k === 'J') { video.currentTime -= 10; }
    else if (k === 'l' || k === 'L') { video.currentTime += 10; }
    else if (k === 'ArrowLeft' && tag !== 'video') { video.currentTime -= 5; }
    else if (k === 'ArrowRight' && tag !== 'video') { video.currentTime += 5; }
    else if (k === '[' || k === '<') { stepSpeed(-1); }
    else if (k === ']' || k === '>') { stepSpeed(1); }
    else if (k === 'c' || k === 'C') { store.set('lecCC', !store.get('lecCC', true)); applyCaptions(); }
  }

  /* ---------- init ---------- */
  function init() {
    L = window.LECTURES || [];
    buildSpeed();
    $('cc-toggle').addEventListener('click', () => { store.set('lecCC', !store.get('lecCC', true)); applyCaptions(); });
    $('cc-size').addEventListener('click', () => { store.set('lecCCBig', !store.get('lecCCBig', false)); applyCaptions(); });
    $('lec-back').addEventListener('click', () => { if (video) video.currentTime -= 10; });
    $('lec-fwd').addEventListener('click', () => { if (video) video.currentTime += 10; });
    $('lec-prev').addEventListener('click', () => { const i = L.indexOf(current); if (i > 0) load(L[i - 1].id, true); });
    $('lec-next').addEventListener('click', () => { const i = L.indexOf(current); if (i < L.length - 1) load(L[i + 1].id, true); });
    $('lec-mark').addEventListener('click', () => current && setWatched(current, !isDone(current)));
    $('lec-notes').addEventListener('click', () => window.DSA && window.DSA.openNotes(current.notes));
    $('lec-practice').addEventListener('click', () => window.DSA && window.DSA.openPractice(current.lesson));
    $('tx-search').addEventListener('input', search);
    $('tx-body').addEventListener('wheel', () => { userScrolledAt = Date.now(); }, { passive: true });
    $('tx-body').addEventListener('touchmove', () => { userScrolledAt = Date.now(); }, { passive: true });
    document.addEventListener('keydown', onKey);
    window.addEventListener('beforeunload', savePos);
    document.addEventListener('visibilitychange', () => { if (document.hidden) savePos(); });
    load(store.get('lecCurrent', L[0] && L[0].id), false);
  }

  // Called by app.js when the Lectures tab is first opened.
  window.initLectures = function () {
    if (window.LECTURES) { init(); return; }
    const s = document.createElement('script');
    s.src = 'js/lectures.js';
    s.onload = init;
    s.onerror = () => { $('lec-title').textContent = 'Could not load the lecture list.'; };
    document.body.appendChild(s);
  };
  window.pauseLecture = function () { if (video && !video.paused) video.pause(); };
})();
