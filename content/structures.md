# Data Structures Reference

Every structure from the course after algorithm analysis: what it stores, its functions (with the course's names), the formulas you need, a picture of how its operations work, and the cost of each function as **f(n)** and **O( )**.

## How to read the cost tables

- **n** = number of elements (for graphs: **V** vertices, **E** edges; for trees: **h** = height).
- **f(n)** = the worst-case count of the step that dominates the work: element **moves** (copies/shifts) for arrays, **hops** (following `next`) for lists, **comparisons** for trees and heaps, **cells/entries scanned** for graphs. A small constant like **1** or **4** means a fixed number of steps no matter how big n is.
- **O( )** = f(n) with constants and lower-order terms dropped (e.g. f(n) = n − 1 → O(n), f(n) = ⌊log₂ n⌋ → O(log n)).

| Structure | Access by position | Search | Insert | Delete | Notes |
| --- | --- | --- | --- | --- | --- |
| Vector | O(1) | O(n) | O(1)\* back, O(n) middle | O(1) back, O(n) middle | \*amortised |
| Singly linked list | O(n) | O(n) | O(1) front/back | O(1) front, O(n) back | head + tail |
| Stack | top only, O(1) | — | push O(1) | pop O(1) | LIFO |
| Queue | front only, O(1) | — | enqueue O(1) | dequeue O(1) | FIFO |
| Circular list | O(n) | O(n) | O(1) front/back | O(1) front, O(n) back | tail only |
| Doubly linked list | O(n) | O(n) | O(1) anywhere given a node | O(1) given a node | 2 pointers per node |
| BST | — | O(h) | O(h) | O(h) | h = log n … n − 1 |
| Max-heap | max only, O(1) | O(n) | O(log n) | O(log n) | complete tree in an array |
| Graph (matrix) | edge test O(1) | BFS O(V²) | addEdge O(1) | removeEdge O(1) | V² memory |
| Graph (list) | edge test O(V) | BFS O(V + E) | addEdge O(1) | removeEdge O(V) | V + E memory |

## Vector (array-based list)

A dynamic array: a pointer to a heap block (`data_`), **size** (slots in use) and **capacity** (slots allocated). When full it **doubles**.

```array
cells: 10 20 30 40
title: full: size 4 = capacity 4
---
cells: 10 20 30 40 50 - - -
new: 4
title: push_back(50): new block of 8, copy 4 elements, then add (size 5)
```

```array
cells: 10 20 30 40 -
hl: 1
title: insert_at(1, 15): size 4, capacity 5
---
cells: 10 20 20 30 40
arrows: 3>4 2>3 1>2
title: shift RIGHT, starting from the back (n − i = 3 moves)
---
cells: 10 15 20 30 40
new: 1
title: write 15 into index 1, size++
```

```array
cells: 10 15 20 30 40
del: 1
title: remove_at(1)
---
cells: 10 20 30 40 40
arrows: 2>1 3>2 4>3
title: shift LEFT, starting from the front (n − i − 1 = 3 moves), size−−
```

**Formulas**

- Capacity growth from empty: 0 → 1 → 2 → 4 → 8 → … After k pushes, capacity = the smallest power of 2 ≥ k.
- Resizes during k pushes: ⌈log₂ k⌉ + 1. Total elements copied: 1 + 2 + 4 + … < 2k → **amortised O(1)** per push.
- `insert_at(i)` moves **n − i** elements; `remove_at(i)` moves **n − i − 1**.
- Address of element i: base + i × sizeof(T) → O(1) random access.
- Unused slots = capacity − size. `clear()` sets size = 0 but **keeps** capacity.

| Function | What it does | f(n) worst | O |
| --- | --- | --- | --- |
| `Vector()` | empty: data_ = nullptr, 0, 0 | 1 | O(1) |
| `Vector(int n, const T& val)` | n copies of val | n | O(n) |
| `Vector(const Vector&)`, `operator=` | deep copy | n | O(n) |
| `~Vector()` | `delete[] data_` | 1 | O(1) |
| `reserve(m)` | new block of m, copy size_ elements | n | O(n) |
| `push_back(x)` | add at the end; doubles when full | 1, or n + 1 on a resize | O(1) amortised, O(n) worst |
| `pop_back()` | `--size_` | 1 | O(1) |
| `insert_at(i, x)` | shift i…n−1 right, write x | n − i (n at i = 0) | O(n) |
| `remove_at(i)` | shift i+1…n−1 left | n − i − 1 (n − 1 at i = 0) | O(n) |
| `operator[](i)`, `at(i)` | element i (`at` checks bounds) | 1 | O(1) |
| `front()`, `back()`, `size()`, `empty()` | | 1 | O(1) |
| `clear()` | size_ = 0 | 1 | O(1) |
| `contains(x)` | linear search | n comparisons | O(n) |
| `remove(x)` | find x, then remove_at | n (search + shift together) | O(n) |

## Singly linked list

Nodes `{data, next}` scattered in memory. The list keeps `front_` (head), `back_` (tail) and `size_`. The last node's `next` is nullptr.

```list
nodes: H E A P
ptr: head=0 tail=3
title: 4 nodes, tail->next = ∅
```

```list
nodes: A B C D
ptr: head=0 tail=3
title: push_front(X)
---
nodes: X A B C D
new: 0
ptr: head=0 tail=4
title: ① n = new node(X, head) ② head = n: 2 pointer steps
```

```list
nodes: A B C D
ptr: temp=1
title: insert X after temp
---
nodes: A B X C D
loose: 2
new: 2
ptr: temp=1 nn=2
links: 2>3
title: ① nn->next = temp->next (FIRST, or C is lost)
---
nodes: A B X C D
new: 2
ptr: temp=1
title: ② temp->next = nn
```

```list
nodes: A B C D
ptr: head=0 prev=2 tail=3
del: 3
title: pop_back: walk prev from head until prev->next == tail (n − 2 hops), then delete tail, tail = prev
```

**Formulas**

- Reaching index i: `node_at(i)` follows **i** links.
- Memory: n × (sizeof(T) + 1 pointer) + head, tail, size.
- Empty: head = tail = nullptr. One node: head == tail.
- Removing the last node needs its **predecessor**, and a singly list can only find it by walking from the head → O(n).

| Function | What it does | f(n) worst | O |
| --- | --- | --- | --- |
| `push_front(x)` | new node → old head; head = it | 1 allocation + 2 links | O(1) |
| `push_back(x)` | tail->next = new node; tail = it | 1 allocation + 2 links | O(1) (needs tail) |
| `pop_front()` | head = head->next; delete old | 2 | O(1) |
| `pop_back()` | find the node before tail | n − 2 hops (+ 3) | O(n) |
| insert after `temp` | `nn->next = temp->next; temp->next = nn` | 2 links | O(1) |
| remove after `current` | `current->next = temp->next; delete temp` | 2 | O(1) |
| `node_at(i)`, `at(i)` | walk i steps | i (n − 1 worst) | O(n) |
| `insert_at(i, x)`, `remove_at(i)` | walk to i − 1, then link | i − 1 hops (+ 2) | O(n) |
| `contains(x)` | walk and compare | n comparisons | O(n) |
| `clear()`, `~linked_list()` | delete every node | n deletes | O(n) |
| copy constructor, `operator=` | push_back every element | n | O(n) |
| `size()`, `empty()`, `front()`, `back()` | | 1 | O(1) |

## Stack (LIFO)

Last in, first out. Only the **top** is reachable. The course's linked stack keeps the top as the **first node**, so push = add first and pop = remove first.

```array
vertical
cells: 5 8 3 -
ptr: top=2
title: stack (bottom → top): 5, 8, 3
---
vertical
cells: 5 8 3 9
new: 3
ptr: top=3
title: push(9)
---
vertical
cells: 5 8 3 -
del: 3
ptr: top=2
title: pop() returns 9
```

```list
nodes: 9 3 8 5
ptr: Top=0
title: linked stack: Top → most recent, push/pop at the head
```

**Formulas**

- After p pushes and q pops (q ≤ p): size = p − q.
- Items come out in the **reverse** of the order they went in (push 1 2 3 → pop 3 2 1).
- Balanced brackets: push every opener, pop on every closer; balanced ⇔ every pop matches and the stack ends empty.

| Function | What it does | f(n) worst | O |
| --- | --- | --- | --- |
| `push(x)` | `Top = new Node(x, Top)` | 1 allocation + 1 link | O(1) |
| `pop()` | save data, `Top = Top->next`, delete | 3 | O(1) |
| `top()` | `Top->data` (throws if empty) | 1 | O(1) |
| `is_empty()`, `size()` | | 1 | O(1) |
| `clear()`, destructor | pop every node | n | O(n) |
| copy constructor, `operator=` | copy top → bottom, keep order | n | O(n) |

## Queue (FIFO)

First in, first out. **Enqueue at the back, dequeue at the front** (the other way round would make dequeue a remove-last, O(n) on a singly list).

```list
nodes: A B C
ptr: front=0 back=2
title: queue
---
nodes: A B C D
new: 3
ptr: front=0 back=3
title: enqueue(D): back->next = n; back = n
---
nodes: B C D
ptr: front=0 back=2
title: dequeue() returns A: front = front->next
```

**Formulas**

- Items leave in the **same** order they arrived.
- After e enqueues and d dequeues (d ≤ e): size = e − d.
- When the last element is dequeued, front becomes nullptr **and back must be reset to nullptr too**.

| Function | What it does | f(n) worst | O |
| --- | --- | --- | --- |
| `enqueue(x)` | link at the back | 1 allocation + 2 links | O(1) |
| `dequeue()` | unlink the front, return its data | 3 | O(1) |
| `front()` / `first()`, `back()` | peek | 1 | O(1) |
| `empty()`, `size()` | | 1 | O(1) |
| `clear()`, destructor, copy, `operator=` | every node | n | O(n) |

## Circular linked list (CList)

Singly linked, but the last node points back to the first. The list stores **only `tail`** (and `Size`): the head is `tail->next`.

```list
nodes: A B C D
kind: circular
ptr: head=0 tail=3
title: head is tail->next; no ∅ anywhere
```

```list
nodes: A B C
kind: circular
ptr: tail=2
title: start
---
nodes: X A B C
kind: circular
new: 0
ptr: tail=3
title: add_First(X): splice after tail
---
nodes: A B C X
kind: circular
new: 3
ptr: tail=3
title: add_Last(X): same splice, then tail = X
```

```list
nodes: A B C D
kind: circular
ptr: tail=3
title: rotate()
---
nodes: B C D A
kind: circular
hl: 3
ptr: tail=3
title: tail = tail->next: A moves to the back (1 step)
```

**Formulas**

- head = `tail->next`. One node: `tail->next == tail`. Empty: tail = nullptr.
- After k rotations of an n-element list, the element that was at position k mod n is at the front.
- Loops stop by counting to `Size` (there is no nullptr to stop at).

| Function | What it does | f(n) worst | O |
| --- | --- | --- | --- |
| `add_First(node)` | `node->next = tail->next; tail->next = node` | 2 links | O(1) |
| `add_Last(node)` | same 2 links + `tail = node` | 3 | O(1) |
| `remove_First()` | `tail->next = head->next; delete head` | 2 | O(1) |
| `remove_Last()` | walk to the node before tail | n − 1 hops | O(n) |
| `rotate()` | `tail = tail->next` | 1 | O(1) |
| `first()`, `last()`, `size()`, `isEmpty()` | | 1 | O(1) |
| `print()`, `contains(x)` | walk Size nodes | n | O(n) |
| `clear()` | break the circle, delete every node | n | O(n) |

## Doubly linked list (DList)

Nodes `{data, prev, next}`. The list keeps `head`, `tail`, `Size`; `head->prev` and `tail->next` are nullptr. Every node knows its neighbours, so **removing a given node is O(1)**.

```list
nodes: A B C D
kind: doubly
ptr: head=0 tail=3
title: walk forward with next, backward with prev
```

```list
nodes: A B X C D
kind: doubly
loose: 2
new: 2
ptr: P=1 node=2 S=3
links: 2>1 2>3
title: insert_between(node, P, S): ① node->prev = P ② node->next = S
---
nodes: A B X C D
kind: doubly
new: 2
ptr: P=1 S=3
title: ③ P->next = node ④ S->prev = node: 4 pointer changes
```

```list
nodes: A B C D
kind: doubly
del: 2
ptr: P=1 node=2 S=3
title: remove(node)
---
nodes: A B D
kind: doubly
ptr: P=1 S=2
title: P->next = S; S->prev = P; delete node (2 links)
```

**Formulas**

- Memory: n × (sizeof(T) + **2** pointers).
- Insert = **4** pointer updates (2 on the new node, 1 on each neighbour). Remove = **2** updates.
- No P (inserting at the front) → `head = node`; no S (at the back) → `tail = node`.
- `reverse()` swaps data from both ends: ⌊n/2⌋ swaps.

| Function | What it does | f(n) worst | O |
| --- | --- | --- | --- |
| `insert_between(node, P, S)` | link node between adjacent P and S | 4 links | O(1) |
| `add_First(node)`, `add_Last(node)` | insert_between at an end | 4 | O(1) |
| `remove(node)` | relink P and S, delete | 2 links | O(1) |
| `remove_First()`, `remove_Last()` | remove(head) / remove(tail) | 2 | O(1) |
| `first()`, `last()`, `size()`, `empty()` | | 1 | O(1) |
| `contains(x)`, `printForward()`, `printBackward()` | walk the list | n | O(n) |
| `reverse()` | swap data walking inward | ⌊n/2⌋ swaps | O(n) |
| `is_palindrome()` | compare head/tail walking inward | ⌊n/2⌋ comparisons | O(n) |
| `clear()`, copy, `operator=` | every node | n | O(n) |

## Binary tree

Each node has at most two children (`left`, `right`). Recursive functions visit every node once.

```tree
compare
nest: A(B(D,E),C(F,G))
labels: A=1 B=2 D=3 E=4 C=5 F=6 G=7
title: preorder (root, L, R): A B D E C F G
---
nest: A(B(D,E),C(F,G))
labels: D=1 B=2 E=3 A=4 F=5 C=6 G=7
title: inorder (L, root, R): D B E A F C G
---
nest: A(B(D,E),C(F,G))
labels: D=1 E=2 B=3 F=4 G=5 C=6 A=7
title: postorder (L, R, root): D E B F G C A
---
nest: A(B(D,E),C(F,G))
labels: A=1 B=2 C=3 D=4 E=5 F=6 G=7
title: level order (queue): A B C D E F G
```

```heap
array: A B C D E F G
hl: 1
new: 3 4
title: array form: node i has children 2i + 1, 2i + 2 and parent ⌊(i − 1)/2⌋
```

**Formulas** (h = height, edges counted)

- Nodes at depth d: at most **2^d**. Edges = **n − 1**.
- Perfect tree of height h: **2^(h+1) − 1** nodes, **2^h** leaves, **2^h − 1** internal.
- Height of a binary tree with n nodes: **⌊log₂ n⌋ ≤ h ≤ n − 1** (complete … skewed).
- Full binary tree: leaves = internal + 1.
- Linked binary tree with n nodes has **n + 1** null child pointers.
- Array form: children 2i + 1 and 2i + 2, parent ⌊(i − 1)/2⌋; a skewed tree of height h needs 2^(h+1) − 1 slots.

| Function | What it does | f(n) worst | O |
| --- | --- | --- | --- |
| `preorder`, `inorder`, `postorder` | recursive visit of every node | n visits | O(n) |
| `levelOrder()` | BFS with a queue | n enqueues + n dequeues | O(n) |
| `height(v)` | 1 + max(height(L), height(R)); empty = −1 | n calls | O(n) |
| `count(v)`, `leaves(v)` | 1 + count(L) + count(R) | n calls | O(n) |
| `contains(x)` (any binary tree) | may have to look everywhere | n comparisons | O(n) |
| destructor (`destroy`) | postorder delete | n | O(n) |

## Binary search tree (BST)

For every node: all keys in the **left** subtree are smaller, all keys in the **right** subtree are larger. Every operation follows **one root-to-leaf path**, so its cost is the height h.

```bst
compare
bst: 50 30 70 20 40 60 80
path: 50 30 40
hl: 40
title: find(40): 40 < 50 left, 40 > 30 right → found (3 comparisons)
---
bst: 50 30 70 20 40 60 80 35
path: 50 30 40 35
new: 35
title: insert(35): same walk, attach where it falls off
```

```bst
bst: 50 30 70 20 40 60 35
del: 50
hl: 40
path: 50 30 40
title: remove(50), two children: predecessor = max of left subtree = 40
---
bst: 40 30 70 20 35 60
new: 40 35
title: copy 40 up, delete the old 40 (its child 35 moves up)
```

```bst
compare
bst: 4 2 6 1 3 5 7
title: balanced: h = ⌊log₂ 7⌋ = 2 → O(log n)
---
bst: 1 2 3 4 5 6 7
title: sorted inserts → skewed: h = n − 1 = 6 → O(n)
```

**Formulas**

- Search, insert and delete cost **h + 1** comparisons in the worst case.
- **⌊log₂ n⌋ ≤ h ≤ n − 1**: balanced → O(log n), skewed → O(n).
- Inorder traversal = keys in **sorted** order.
- Building by n inserts: Σ depths. Sorted input → 0 + 1 + … + (n − 1) = **n(n − 1)/2** comparisons → O(n²); random/balanced → O(n log n).
- Predecessor = **max of the left subtree** (rightmost), successor = **min of the right subtree** (leftmost).
- Delete: leaf → remove; one child → child moves up; two children → copy the predecessor's key in, then delete the predecessor (which has at most a left child).

| Function | What it does | f(n) worst | O |
| --- | --- | --- | --- |
| `find(key)` / `contains(key)` | go left/right by comparison | h + 1 comparisons | O(h): O(log n) … O(n) |
| `insert(key)` | find the empty spot, attach a leaf | h + 1 | O(h) |
| `remove(key)` | find + predecessor search + unlink | h + 1 (the paths together are one root-to-leaf walk) | O(h) |
| `minValue()`, `maxValue()` | go left / right to the end | h | O(h) |
| predecessor / successor | max of left / min of right subtree | h | O(h) |
| `inorder()` (sorted output), other traversals | every node | n | O(n) |
| build from n keys | n inserts | n(n − 1)/2 (sorted input) | O(n²) worst, O(n log n) balanced |

## Heap (max-heap / priority queue)

A **complete** binary tree stored in an array where every parent ≥ its children. The maximum is always at index 0.

```heap
array: 16 14 10 8 7 9 3 2 4 1 15
new: 10
title: insert(15): add at the end
---
array: 16 14 10 8 15 9 3 2 4 1 7
hl: 4
swap: 1 4
title: shift-up: swap with smaller parents (7, then 14)
---
array: 16 15 10 8 14 9 3 2 4 1 7
new: 1
title: stops under 16: ⌊log₂ 11⌋ = 3 levels at most
```

```heap
array: 1 14 10 8 7 9 3 2 4
hl: 0
swap: 0 1
title: extractMax(): 16 removed, last (1) moved to the root
---
array: 14 8 10 4 7 9 3 2 1
new: 8
title: shift-down: swap with the larger child each time (14, 8, 4)
```

**Formulas** (0-based array of n elements)

- parent(i) = **⌊(i − 1)/2⌋**, left(i) = **2i + 1**, right(i) = **2i + 2**.
- Leaves are indices **⌊n/2⌋ … n − 1**; internal nodes **0 … ⌊n/2⌋ − 1**.
- Height = **⌊log₂ n⌋**. A heap of height h holds **2^h … 2^(h+1) − 1** elements.
- Shift-up: **1** comparison per level; shift-down: **2** per level (find the larger child, then compare).

| Function | What it does | f(n) worst | O |
| --- | --- | --- | --- |
| `getMax()` | `a_[0]` | 1 | O(1) |
| `insert(key)` | push_back + shiftUp | ⌊log₂ n⌋ comparisons/swaps | O(log n) |
| `extractMax()` / `deleteMax()` | last → root, shiftDown | 2⌊log₂ n⌋ comparisons | O(log n) |
| `remove(i)` | last → i, shiftUp **and** shiftDown | 2⌊log₂ n⌋ | O(log n) |
| `shiftUp(i)` | swap with parent while bigger | ⌊log₂ n⌋ | O(log n) |
| `shiftDown(i)` | swap with larger child while smaller | 2⌊log₂ n⌋ | O(log n) |
| increase / decrease key | change, then shiftUp / shiftDown | ⌊log₂ n⌋ / 2⌊log₂ n⌋ | O(log n) |
| `size()`, `empty()` | | 1 | O(1) |
| search for an arbitrary key | no order between siblings | n | O(n) |
| build by n inserts | n × insert | Σ⌊log₂ i⌋ ≈ n log₂ n | O(n log n) |

## Graph

**V** vertices, **E** edges; directed or undirected, weighted or not. Stored as an **adjacency matrix** (V × V grid) or **adjacency lists** (one list of neighbours per vertex).

```graph
compare
edges: 0-1 0-4 1-2 1-3 1-4 2-3 3-4
pos: 0 0 0, 1 1.3 0, 2 2.4 0.6, 3 1.3 1.3, 4 0 1.3
labels: 0=2 1=4 2=2 3=3 4=3
title: undirected, V = 5, E = 7; badge = degree (sum 14 = 2E)
---
edges: a>b a>c a>d b>c c>d
pos: a 0 0, b 1.4 0, c 1.4 1.2, d 0 1.2
title: directed: out-degree = row sum, in-degree = column sum
```

Matrix and list for the undirected graph above:

| | 0 | 1 | 2 | 3 | 4 | Adjacency list |
| --- | --- | --- | --- | --- | --- | --- |
| **0** | 0 | 1 | 0 | 0 | 1 | 0: 1, 4 |
| **1** | 1 | 0 | 1 | 1 | 1 | 1: 0, 2, 3, 4 |
| **2** | 0 | 1 | 0 | 1 | 0 | 2: 1, 3 |
| **3** | 0 | 1 | 1 | 0 | 1 | 3: 1, 2, 4 |
| **4** | 1 | 1 | 0 | 1 | 0 | 4: 0, 1, 3 |

```graph
edges: 2-8 2-1 2-4 8-0 8-9 1-3 1-7 1-9 4-3 3-5 7-6
pos: 2 2 0, 8 0.6 1, 1 2 1, 4 3.4 1, 0 0 2, 9 1.2 2, 7 2.2 2, 3 3.2 2, 6 2.2 3, 5 3.2 3
hl: 2
labels: 2=1 8=2 1=3 4=4 0=5 9=6 3=7 7=8 5=9 6=10
hledges: 2-8 2-1 2-4 8-0 8-9 1-3 1-7 3-5 7-6
title: BFS(2): queue, mark visited when ENQUEUED; badge = visit order, highlighted = BFS tree
```

**Formulas**

- Handshake: **Σ deg(v) = 2E** (undirected); Σ in-degree = Σ out-degree = **E** (directed).
- Complete graph: **E = V(V − 1)/2** undirected, **V(V − 1)** directed. A simple graph has at most that many edges.
- Tree (connected, no cycles): **E = V − 1**. Connected needs at least V − 1 edges.
- Sparse: E = O(V). Dense: E = O(V²).
- Memory: matrix **V²** cells; lists **V + 2E** entries undirected, **V + E** directed.
- Weighted matrix: weight in the cell, **∞** for no edge, 0 on the diagonal.

| Function | Matrix f(V, E) | Matrix O | List f(V, E) | List O |
| --- | --- | --- | --- | --- |
| `hasEdge(u, v)` | 1 cell | O(1) | deg(u) ≤ V − 1 | O(V) |
| `addEdge(u, v)` | 1 (2 if undirected) | O(1) | 1 push_back (deg(u) to keep a list sorted) | O(1) / O(V) |
| `removeEdge(u, v)` | 1 (2) | O(1) | deg(u) | O(V) |
| `neighbors(u)` | V (scan row u) | O(V) | deg(u) | O(deg u) |
| out-degree(u) | V (row sum) | O(V) | 1 (list length) | O(1) |
| in-degree(v) | V (column sum) | O(V) | V + E (scan every list) | O(V + E) |
| `numEdges()` | V² (or V²/2 upper triangle) | O(V²) | V (+ E) | O(V + E) |
| `addVertex()` | V + 1 (a 0 per row + new row) | O(V) | 1 | O(1) |
| `removeVertex(v)` | V² (erase row v and column v) | O(V²) | V + E | O(V + E) |
| `bfs(s)` | V² (each row scanned once) | O(V²) | V + 2E | O(V + E) |
| memory | V² | O(V²) | V + 2E | O(V + E) |

Choose the **matrix** for dense graphs or many edge tests; choose **lists** for sparse graphs (most real graphs) and traversals.
