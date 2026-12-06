## The course in one page

CMP 305 builds one idea at a time. First, how to **measure** an algorithm (Big-O). Then a ladder of data structures, each fixing a weakness of the one before:

- **Arrays/vectors** give O(1) access but slow insertion.
- **Linked lists** give O(1) insertion but slow access.
- **Stacks and queues** restrict a list to the operations that are O(1).
- **Trees** add hierarchy.
- **BSTs** add order, for O(h) search.
- **Heaps** add a shape rule, for O(log n) priority queues.
- **Graphs** drop all restrictions, to model any network.

Everything is written in C++ with dynamic memory, the "big three" (destructor, copy constructor, copy assignment) and templates.

The final practice sheet focuses on **trees, BSTs, heaps and graphs**, but the exam is cumulative. Expect traces: show the structure after each step, and give the output.

## 0 · Dynamic memory

Memory lives in three places: the **stack** (locals and parameters, freed automatically), the **heap** (anything made with `new`, which you must `delete`) and **global/static** data.

- A static array needs a compile-time size. A dynamic array (`new int[n]`) is sized at run time and freed with `delete[]`.
- Losing the last pointer to heap memory is a **memory leak**.
- A dynamic 2D array is an array of row pointers: allocate the pointer array, then each row. Free in **reverse** order: rows first, then the pointer array.
- Wrapping such code in a class (`Matrix`) is the first step toward ADTs.

## 1 · Recursion

A recursive function solves a problem by calling itself on a smaller version. It needs a **base case** (returns directly; without it you get a stack overflow) and a **recursive case** that moves toward the base case. Each call gets its own stack frame; returns unwind from the base case upward.

- Classic examples: factorial, sum 1..n, power xⁿ.
- **Fibonacci** shows the danger: two recursive calls recompute the same values, giving exponential time. A bottom-up table fixes it in O(n). That is the idea behind **dynamic programming**.
- Recursion is usually slower than a loop (call overhead) but clearer. It's the natural tool for trees.

## 2 · Algorithm analysis

We don't time algorithms in seconds. We count operations as a function of input size n, f(n), then keep the leading term: **19n³ + 17n² → O(n³)**.

- **O** is the upper bound (worst case, the one we report), **Ω** the lower bound (best case), **Θ** the tight bound.
- Growth ladder: 1 < log n < n < n log n < n² < n³ < 2ⁿ < n!. A higher growth rate means a **less** efficient algorithm.
- Loop rules:
    - A step of +c → O(n).
    - A step of ×c or ÷c → O(log n).
    - Nested loops multiply.
    - Consecutive loops add.
- Space complexity counts only extra memory: no table → O(1), 1D table → O(n), 2D table → O(n²).
- Design techniques: brute force, divide and conquer, greedy, dynamic programming, backtracking, incremental.

## 5 · Vector (array-based list)

A vector wraps a heap array with a **size** (used slots) and a **capacity** (allocated slots).

- When full, `push_back` **doubles** the capacity (0 → 1 → 2 → 4 → 8…) and copies the elements across. That makes it O(1) amortised.
- `insert_at`/`remove_at` shift elements: O(n). `[]` and `at` are O(1). `clear` keeps the capacity.
- The copy constructor and copy assignment do a **deep copy**. A shallow copy would share the array and double-free it.
- Classic trap: calling `remove_at(i)` inside a forward loop skips the next element.

## 6 · Singly linked list

Nodes (data + `next`) are scattered in memory and chained from `head` to a nullptr.

- Insertion and deletion need no shifting: just rewire pointers, and always **attach the new node's link first**.
- With head and tail: push_front, push_back and pop_front are O(1). **pop_back is O(n)**, because you must walk to the node before the tail.
- Index access (`at`, `insert_at`) is O(n), because you must walk to the position.
- Never traverse with `head` itself.
- `clear` must delete every node.

## 7 · Stack, queue, circular and doubly linked lists

These are restricted or extended linked lists.

- **Stack:** LIFO; push and pop at the top (the first node), all O(1). Used for undo, the back button, function calls, balanced parentheses and reversing.
- **Queue:** FIFO; enqueue at the back, dequeue at the front, all O(1). Never dequeue from the back of a singly linked list, because that would be O(n).
- **Circular list:** keeps only `tail`; `tail->next` is the head.
    - add_First and add_Last are the same splice after the tail; add_Last also moves the tail.
    - `rotate()` is just `tail = tail->next`.
    - Used for **Round Robin** CPU scheduling.
- **Doubly linked list:** a `prev` pointer makes removing any known node and removing the tail O(1).
    - Everything is built on `insert_between(node, P, S)` and `remove(node)`, with null P or S meaning the head or tail.
    - `reverse()` swaps data from both ends inward.

## 8 · Trees and traversal

A tree is a connected graph with no cycles: one root, n − 1 edges, organised in levels.

- **Depth** counts edges down from the root. **Height** counts edges down to the deepest leaf.
- A binary tree has at most 2 children per node. Shapes:
    - **Full:** every node has 0 or 2 children.
    - **Perfect:** full, with all leaves on one level; 2^(h+1) − 1 nodes and 2^h leaves.
    - **Complete:** every level full except the last, which is filled left to right.
    - **Skewed:** height n − 1.
- Representation:
    - **Linked:** each node has left and right pointers.
    - **Array:** children at 2i + 1 and 2i + 2, parent at (i − 1)/2. Ideal for complete trees, wasteful for skewed ones.
- Traversals (all O(n)):
    - **Preorder:** root, left, right.
    - **Inorder:** left, root, right.
    - **Postorder:** left, right, root.
    - **Level order:** uses a queue.

## 9 · Binary search tree

In a BST, left < node < right for **every** subtree, so inorder gives sorted output.

- Search, insert, delete, min and max follow one path: **O(h)**. That is O(log n) when balanced and O(n) when skewed (e.g. inserting sorted keys).
- Insert: search, then attach the new node where you fall off the tree.
- Delete has three cases:
    1. Leaf → remove it.
    2. One child → the child takes its place.
    3. Two children → copy the **in-order predecessor** (max of the left subtree) into the node, then delete that predecessor. This is the rule taught in the lecture.

## 10 · Heap

A binary heap is a **complete** tree stored in an array, with parent ≥ children (max-heap), so the max is at index 0.

- **Insert:** append, then **shift-up** (one comparison per level).
- **Delete(i):** move the last element into slot i, shrink the size, then shift-up **and** shift-down.
- **Shift-down:** swap with the larger child (two comparisons per level).
- Costs: getMax O(1); insert and delete O(log n).
- Leaves sit at indices ⌊n/2⌋ … n − 1.
- Exam advice from the lecture: draw the tree, fix it, write the array back, and count the swaps.

## 11 · Graph

A graph G = (V, E) is the most general structure. It can be:

- directed or undirected
- weighted or unweighted
- connected (strongly or weakly, for digraphs) or not
- cyclic or acyclic
- simple (no self-loops or parallel edges) or not

Counts: degree sum = 2|E|; a complete graph has n(n−1)/2 edges; a connected graph needs ≥ n − 1 edges.

- **Adjacency matrix:** Θ(V²) space, O(1) edge test; best for dense graphs.
- **Adjacency list:** Θ(V + E) space, O(deg) edge test; best for sparse graphs.
- **BFS** uses a queue and a visited array (mark on enqueue). It runs in O(V + E) and builds a BFS tree of shortest paths from the source.

## How to score on the final

1. **Show every intermediate state** in traces: lists after each operation, the stack/queue table, the heap array after each swap, the BFS queue after each dequeue.
2. **Draw before you compute** for trees and heaps. Then write the array.
3. **Check with invariants:** BST inorder must be sorted; every heap parent ≥ its children; a tree has n − 1 edges; degree sum = 2|E|.
4. **Name the rule you used** (predecessor deletion, 0- or 1-based indexing).
5. **Give Big-O with a reason** ("must walk to the node before the tail → O(n)").
