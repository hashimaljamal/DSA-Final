## Memory · Recursion · Analysis

### Dynamic memory
- Stack: locals and params (automatic). Heap: `new` (you `delete`). Global: statics.
- `int* a = new int[n]; … delete[] a;` A static array needs a constant size.
- Leak = the last pointer to heap memory is lost before `delete`.
- 2D: `int** A = new int*[r]; A[i] = new int[c];`. Free the rows, then `delete[] A`.

### Recursion
- **Base case** (no call; prevents stack overflow) + **recursive case** (smaller input).
- One stack frame per call; results return from the base case upward.
- Fact(5) = 120; sum(3) = 6; pow(2,5) = 32 (5 calls).
- fib(n) naive: exponential, fib(5) = 15 calls. Table version: O(n) time and space (DP).
- Recursion: clearer but slower (call overhead), O(depth) stack space.

### Big-O
- Count operations → f(n) → keep the leading term, drop constants. 3N + 4 → O(N).
- O = upper/worst · Ω = lower/best · Θ = tight (algorithms with one case).
- 1 < log n < √n < n < n log n < n² < n³ < 2ⁿ < 3ⁿ < n! < nⁿ
- Any positive power of n beats any power of log n. The log base doesn't matter; the exponential base does.
- Linear search: best Ω(1), average and worst O(n).

### Loop rules
| Pattern | Cost |
|---|---|
| no loop, or loop to a constant | O(1) |
| `i += c`, `i -= c` | O(n) |
| `i *= c`, `i /= c` | O(log n) |
| nested n × n | O(n²) |
| inner `j < i` | n(n−1)/2 → O(n²) |
| outer n × inner halving | O(n log n) |
| consecutive loops | add → keep the max |

- Space: no table O(1), 1D O(n), 2D O(n²), recursion O(depth).
- Σi = n(n+1)/2 · Σ2ⁱ = 2ⁿ⁺¹ − 1 · Σ1/i ≈ ln n · log n! = Θ(n log n)
- log(ab) = log a + log b · log aⁿ = n log a · log_b a = log_c a / log_c b · 2^(log n) = n
- Techniques: brute force, divide and conquer (merge sort), greedy (Dijkstra), DP (Fibonacci table), backtracking (N-Queens), incremental.
- Arrange: f₄ = log n < f₂ = n^⅓ < f₅ = 2^(log n) = n < f₁ = 10ⁿ < f₃ = nⁿ

## Lists

### Vector
- Members `data_`, `size_`, `capacity_`. A full `push_back` → `reserve(cap ? 2·cap : 1)`.
- Capacity: 0→1→2→4→8→16. `Vector(n, v)` gives capacity n. `clear()` keeps the capacity.
- `insert_at` (0..size) shifts **right from the back**; `remove_at` (0..size−1) shifts **left from the front**.
- `[]` O(1) · push_back O(1) amortised · insert/remove O(n) · contains O(n).
- Copy = **deep**. Assignment: `if (this != &other)`, allocate new, copy, delete old, `return *this`.
- Trap: `for (i…) if (…) remove_at(i);` skips elements. [5,5,2,8,8,8,1,4] → 5 5 8 8 1.

### Singly linked list
- Node {data, next}; `front_`, `back_`, `size_`; the last node's next = nullptr.
- push_front: `n = new node(v, front_); front_ = n; if (!back_) back_ = n;`
- push_back: empty → `front_ = back_ = n`, else `back_->next = n; back_ = n;`
- Insert after temp: `nn->next = temp->next; temp->next = nn;` (this order!)
- pop_front: `old = front_; front_ = front_->next; if (!front_) back_ = nullptr; delete old;`
- pop_back **O(n)**: walk `prev` until `prev->next == back_`.
- clear: `next = front_->next; delete front_; front_ = next;` loop.
- Traverse with `cur`, never `head`. `at`/`insert_at` O(n) via `node_at`.

### Stack (LIFO) / Queue (FIFO)
- Stack: Top = the first node. push = add-first, pop = remove-first: O(1).
- `T pop(){ old = Top; T v = old->data; Top = Top->next; delete old; --S; return v; }`
- Queue: enqueue at back, dequeue at front: O(1). Dequeue of the last node → `back_ = nullptr`.
- Uses: undo, back button, call stack, balanced brackets, reversing.
- copy_from: append with a `last` pointer (push would reverse the copy).
- Copy ctor `S2(S1)`; assignment `S3 = S2` → guard, clear, copy.

### Circular list (tail only)
- head = `tail->next`; one node: `tail->next == tail`.
- add_First / add_Last: `node->next = tail->next; tail->next = node;` **add_Last also: `tail = node`**.
- remove_First O(1); remove_Last O(n) (walk to the node before tail).
- `rotate(): tail = tail->next;` A B C D → B C D A.
- clear: break the circle first. Loops count with Size.
- Round Robin: `P = remove_First(); run(quantum); add_Last(P);`

### Doubly linked list
- Node {data, prev, next}; head, tail.
- `insert_between(n, P, S)`: `n->prev = P; n->next = S;` then P ? `P->next = n` : `head = n`; S ? `S->prev = n` : `tail = n`.
- add_First = (null, head) · add_Last = (tail, null).
- `remove(n)`: P = n->prev, S = n->next; P ? `P->next = S` : `head = S`; S ? `S->prev = P` : `tail = P`; delete. **O(1)**.
- Insert after temp: `node->next = temp->next; node->prev = temp; temp->next->prev = node; temp->next = node;`
- reverse: swap data from both ends while `L != R && L->prev != R`.

| | Singly | Circular | Doubly |
|---|---|---|---|
| remove back | O(n) | O(n) | O(1) |
| remove given node | O(n) | O(n) | O(1) |

## Trees · BST

### Tree terms
- n nodes ↔ n − 1 edges; connected, no cycles. Root: level 0, depth 0.
- **Depth** = edges from the root down to the node. **Height** = edges on the longest path to a leaf (leaf = 0).
- Height of the tree = height of the root = last level.
- Degree = number of children. Leaf = external; parent = internal (includes the root). Siblings share a parent.
- Ancestors = the path up to the root; descendants = the subtree.

### Binary trees
- Full: 0 or 2 children. Perfect: full + leaves on one level. Complete: levels full except the last, filled left→right. Skewed: height n − 1.
- Perfect: 2^(h+1) − 1 nodes · 2^h leaves · 2^h − 1 internal · h = log₂(n+1) − 1
- Any tree: h + 1 ≤ n ≤ 2^(h+1) − 1 · ⌊log₂ n⌋ ≤ h ≤ n − 1
- Level d holds ≤ 2^d nodes. 63 nodes → h = 5, 32 at depth 5.
- Array: L = 2i+1, R = 2i+2, P = (i−1)/2. Good for complete trees, wasteful for skewed.

### Traversals (O(n))
- Pre: root, L, R · In: L, root, R · Post: L, R, root · Level: queue.
- Ex: 1(2(3(4,5),6),7(8,9)): pre 1 2 3 4 5 6 7 8 9 · in 4 3 5 2 6 1 8 7 9 · post 4 5 3 6 2 8 9 7 1
- Pre = In → right-skewed. Pre = Post → a single node.
- Rebuild a tree: the first in pre (or last in post) is the root; split the inorder around it.
- `height(v) = v ? 1 + max(h(L), h(R)) : -1` · delete a tree = postorder.

### BST
- left < node < right in **every** subtree; inorder is sorted. Duplicates ignored.
- Predecessor = max of the left subtree · successor = min of the right subtree.
- Search/insert/delete/min/max = **O(h)**: log n balanced, n skewed (sorted inserts).
- Delete: leaf → null · 1 child → the child replaces it · 2 children → copy the **predecessor**, delete it.
- Q12: insert 15 10 20 8 12 17 25 6 11 13 16 → h = 3, depth(13) = 3; del 10, del 15 → pre **13 8 6 12 11 20 17 16 25**.

## Heap · Graph

### Max-heap
- Complete tree in an array + parent ≥ children. Root = max. Duplicates OK.
- Leaves: ⌊n/2⌋ … n−1. Height ⌊log₂ n⌋. Size between 2^h and 2^(h+1) − 1.
- **Insert:** push_back, shiftUp (1 comparison per level).
- **Delete(i):** `a[i] = last; pop_back; shiftUp(i); shiftDown(i);`
- shiftDown: swap with the **larger** child (2 comparisons per level). Check `l < n`, `r < n`.
- getMax O(1) · insert/delete/shift O(log n).
- Key went up → shiftUp; key went down → shiftDown (max-heap).
- 12 7 15 3 18 9 20 → [20 15 18 3 7 9 12]; deleteMax → 20, [18 15 12 3 7 9]; → 18, [15 9 12 3 7].
- [40 25 30 15 20 9 12]: 20→45 → [45 40 30 15 25 9 12]; 40→10 → [30 25 12 15 20 9 10].

```cpp
void shiftUp(int i){ while(i>0 && a[i]>a[(i-1)/2]){ swap(a[i],a[(i-1)/2]); i=(i-1)/2; } }
```

### Graph terms
- G = (V, E). Directed (arcs) or undirected; weighted; simple = no self-loops or parallel edges.
- Path length = number of edges; cycle = a path that returns to its start; simple = no repeats.
- Connected (undirected) · strongly (directed paths both ways) · weakly (ignoring direction).
- Degree; in/out-degree. Σdeg = 2|E| · Σin = Σout = |E|.
- K_n: n(n−1)/2 undirected, n(n−1) directed. Connected ⇒ ≥ n − 1 edges (n − 1 = a tree).
- Sparse m = O(n) → O(n+m) = O(n) · dense m = O(n²) → O(n²).

### Representations
| | Matrix | List |
|---|---|---|
| space | Θ(V²) | Θ(V+E) |
| edge test | O(1) | O(deg) ≤ O(V) |
| neighbours | O(V) | O(deg) |
| add edge | O(1) | O(1)/O(deg) |
| best for | dense | sparse |

- Matrix: diagonal 0 = no self-loops; undirected = symmetric; out = row sum, in = column sum; edges = number of 1s (÷2 if undirected); weighted: ∞ = no edge.
- List: total entries |E| directed, 2|E| undirected. V=100, E=120 → 10,000 cells vs 240 + 100.

### BFS
- Queue + visited[]; **mark when enqueued**; O(V + E).
- Tree: no visited set needed, start at the root. Graph: choose a source; output = BFS tree of shortest paths.
- From 2 (lecture): 2 8 1 4 0 9 3 7 5 6.

```cpp
visited[s]=true; q.push(s);
while(!q.empty()){ v=q.front(); q.pop(); visit(v);
  for(w: nbrs(v)) if(!visited[w]){ visited[w]=true; q.push(w);} }
```
