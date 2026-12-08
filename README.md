# Data Structures & Algorithms Final

by Hashim AlJamal · CMP 305 study site

A static study site for the CMP 305 Data Structures & Algorithms final:

- **Notes** — full lecture notes (lectures 0–11, slides + video transcripts + both practice docs), with a section filter and table of contents.
- **Lectures** — all 14 recorded lectures with switchable subtitles, playback speed (0.75×–2.5×), a searchable transcript you can click to jump to any moment, resume-where-you-left-off, and links to the matching notes and practice questions.
- **Material** — every lecture slide deck (381 slides) the Final, Midterm 1 and Midterm 2 practice documents, and the real Midterm 2 paper with an answer key. Slides with PowerPoint animations are split into steps, so builds that overlap never hide anything: step through them with ←/→, play them, or see every step at once in the strip under the slide. Slides are rendered sharp enough to zoom into (Z, drag to pan). Search across all slides, and download the original .pptx/.docx or a PDF.
- **Structures** — a reference page for every structure after algorithm analysis (vector, singly/circular/doubly linked lists, stack, queue, binary tree, BST, heap, graph): what it stores, each function with its worst-case f(n) and O( ), the formulas, and diagrams of how the operations work.
- **Diagrams** — trees, BSTs, heaps and graphs in the notes and practice are drawn as SVG from small text specs (```tree / ```bst / ```heap / ```graph / ```array / ```list code blocks, rendered by `js/diagrams.js`). Heap steps and BST shapes are computed from the operations, so each swap and deletion is shown exactly.
- **Practice** — 185 questions from the Final, Midterm 1 and Midterm 2 practice sheets, the actual Midterm 2 exam, lecture/slide examples and new questions. Filter by source and lesson, search, shuffle, and flip each question between **Practice** (with scratch space) and **Solution**. 105 questions with definite answers (outputs, traversals, heap arrays, Big-O…) have **Check your answer** boxes that mark you right or wrong; the rest let you mark yourself after reading the solution. Progress is saved in your browser.
- **Summary** — the whole course on one page.
- **Cheat sheet** — everything condensed into dense columns (use the Print button).

## Viewing

Open `index.html` in a browser, or turn on GitHub Pages: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / root**.
All libraries (marked, KaTeX, highlight.js) are vendored in `vendor/`, so the site works offline.

## Editing content

All content lives in `content/`:

| File | What it is |
| --- | --- |
| `content/notes.md` | Notes tab |
| `content/summary.md` | Summary tab |
| `content/cheatsheet.md` | Cheat sheet tab |
| `content/questions/*.yaml` | Practice questions, one file per lesson |
| `lectures/videos/*.mp4`, `lectures/subtitles/*.vtt` / `*.srt` | Lecture videos and subtitles (the Lectures tab reads the VTT through `build.py`) |
| `materials/slides/<deck>/`, `materials/docs/<doc>/` | Rendered slide frames (`sNN-K.webp` = slide NN, animation step K), thumbnails, `manifest.json`, PDF and originals; practice document pages. `build.py` turns the manifests into `js/materials.js` |
| `content/checks.yaml` | Auto-check answers, keyed by question id (format explained at the top of the file) |

Each question looks like:

```yaml
- id: unique-id
  source: final | mid1 | mid2 | mid2exam | lecture | new
  lesson: memory | recursion | analysis | vector | linkedlist | stackqueue | circdoubly | trees | bst | heap | graph
  ref: Heap Q1          # optional label shown on the card
  q: |
    Markdown question text
  a: |
    Markdown solution
```

After editing, rebuild the bundle the page loads:

```sh
pip install pyyaml
python3 build.py      # writes js/content.js
```
