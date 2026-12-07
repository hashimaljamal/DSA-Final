## How to use these notes

These notes cover every lecture in CMP 305 (Dr. Ameera Jaradat, AUS), built from the slides, the lecture video transcripts and both practice docs. The course is taught in **C++**, so all code is C++.

The final practice sheet focuses on **Trees, Binary Trees, BSTs, Heaps and Graphs**, but the instructor says it does *not* cover every final topic. Treat the final as cumulative and expect the newest material to carry the most weight.

| Area | What the practice sheets ask for | Where in these notes |
| --- | --- | --- |
| Trees and binary trees | Definitions, depth vs height, perfect/full/complete formulas, array vs linked representation, all four traversals | Trees and Tree Traversals |
| Binary search trees | Build by inserting, draw, height, depth, delete (all 3 cases), traversal of the result | Binary Search Trees |
| Heaps | Insert with sift-up, deleteMax with sift-down, array after each step, increase/decrease key | Heaps and Priority Queues |
| Graphs | Definitions and terms, adjacency matrix vs list, complexity table, BFS trace with queue contents | Graphs |
| Vector (array list) | Trace push\_back / insert\_at / remove\_at with size and capacity | Array-Based Lists |
| Stack, queue | Trace push/pop/enqueue/dequeue, copy constructor vs assignment | Stacks and Queues |
| Circular and doubly linked lists | Trace add/remove/rotate, pointer surgery for insert between | Circular and Doubly Linked Lists |
| Singly linked list | insertBefore, union of two lists, clear() | Singly Linked Lists |
| Recursion and Big-O | Trace recursive calls, find the complexity of loops and recursive functions | Recursion; Algorithm Analysis |

Grading: labs 10%, homework 5%, Midterm I 25%, Midterm II 25%, **Final 35%**.

## 0. Getting Started: dynamic memory in C++

Every data structure in this course is built on dynamic memory: `new` takes memory from the heap at run time, and `delete` gives it back.

### Where memory lives

| Region | Holds | Managed by |
| --- | --- | --- |
| Run-time stack | Local variables, function parameters | Compiler (freed automatically when the function returns) |
| Heap | Anything created with `new` | You (must `delete` it) |
| Global data | Global and static variables | Compiler |

### Static vs dynamic arrays

- A **static array**'s size must be a compile-time constant, so `int x; cin >> x; int arr[x];` is an error in standard C++.
- A **dynamic array** is sized at run time: `int* arr = new int[x];`. It lives on the heap; the pointer `arr` lives on the stack.
- Free it with `delete[] arr;` (use `delete[]` for arrays, `delete` for a single object).

### Memory leak

A leak happens when the last pointer to heap memory is destroyed before the memory is freed. In `void foo() { float* p = new float[size]; ... }` with no `delete[] p;`, the local `p` disappears when `foo` returns but the array stays on the heap, unreachable. **Rule: every `new` needs a matching `delete`.**

### Dynamic 2D arrays (array of pointers)

```cpp
int** arr = new int*[n];          // 1. array of n row pointers
for (int i = 0; i < n; i++)
    arr[i] = new int[m];          // 2. each row gets m ints

arr[i][j] = i + j;                // use like a normal 2D array

for (int i = 0; i < n; i++)       // 3. free rows first...
    delete[] arr[i];
delete[] arr;                     // ...then the pointer array
```

Free in reverse order of allocation: rows first, then the array of row pointers. Deleting `arr` first would lose the row addresses and leak every row.

### Column-processing examples from the slides

To scan **by column**, the outer loop runs over columns and the inner over rows, and you index `B[row][col]` as `B[j][i]`.

- *Count columns with at least one odd value:* for each column, scan rows; on the first odd value do `count++` and `break`.
- *Count columns that are all odd:* for each column count the odds; if `odds == m` (number of rows) then `count++`.
- The slides then wrap the same code in a `Matrix` class with `create()`, `count()` and `destroy()` — the first example of turning raw arrays into a programmer-defined type, which is the idea behind every ADT that follows.

### All code from the Getting Started slides

**1D dynamic array: fill and print** (slide 17):

```cpp
int main() {
    int size;
    cin >> size;
    int* array = new int[size];
    for (int i = 0; i < size; ++i) array[i] = i * 10;   // 0 10 20 30 ...
    for (int i = 0; i < size; ++i) cout << array[i] << " ";
    delete[] array;                                      // must delete every new[]
    return 0;
}
```

**Static vs dynamic in one program** (slide 20): `int A[4];` is a static array on the **stack**; `int* B = new int[n];` is on the **heap**. The program fills `B[i] = i*i`, sums it, frees B, then prints the sum.

**Read and print a 2D dynamic array** (slide 24):

```cpp
int** A = new int*[rows];
for (int i = 0; i < rows; i++) A[i] = new int[cols];
for (int i = 0; i < rows; i++)
    for (int j = 0; j < cols; j++) cin >> A[i][j];
for (int i = 0; i < rows; i++) {
    for (int j = 0; j < cols; j++) cout << A[i][j] << " ";
    cout << endl;
}
for (int i = 0; i < rows; i++) delete[] A[i];
delete[] A;
```

With 3 rows and 3 columns and `arr[i][j] = i + j`, the output is `0 1 2 / 1 2 3 / 2 3 4` (slide 23).

**Example 2: sum of a 2D array** (slide 25): m rows, n columns, `B[i][j] = i * j`, `sum += B[i][j]`, print the sum, then free each row and the pointer array.

**Count columns with at least one odd integer** (slide 26):

```cpp
int count = 0;
for (int i = 0; i < n; i++) {          // i = column
    for (int j = 0; j < m; j++) {      // j = row
        if (B[j][i] % 2 == 1) { count++; break; }   // one odd is enough
    }
}
```

Note: with `B[i][j] = i*j`, row 0 and column 0 are all zeros, so column 0 never counts.

**Count columns that contain only odd integers** (slide 27), as a function:

```cpp
int count(int** B, int m, int n) {
    int count = 0;
    for (int i = 0; i < n; i++) {
        int odds = 0;
        for (int j = 0; j < m; j++)
            if (B[j][i] % 2 == 1) odds++;
        if (odds == m) count++;        // every row in this column was odd
    }
    return count;
}
```

Here the matrix is filled with `B[i][j] = i*j + 1`.

**The same thing as a class — "arrays as a programmer-defined data type"** (slide 28):

```cpp
class Matrix {
    int** B; int m; int n;
public:
    void create() {
        cout << "#rows: "; cin >> m;
        B = new int*[m];
        cout << "#columns: "; cin >> n;
        for (int j = 0; j < m; j++) B[j] = new int[n];
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++) B[i][j] = i * j + 1;
    }
    int count() { /* same body as the function above, using members m, n, B */ }
    void destroy() {
        for (int i = 0; i < m; i++) delete[] B[i];
        delete[] B;
    }
};
int main() { Matrix m; m.create(); cout << m.count(); m.destroy(); }
```

### Course facts from lecture 0

- Textbook: M.A. Weiss, *Data Structures and Algorithm Analysis in C++*, 4th ed. Supplements: Cormen et al. (CLRS), Drozdek, Malik.
- Learning outcomes: derive time complexity; implement ADTs (vectors, lists, stacks, queues, trees, heaps, priority queues, hash tables, graphs); use C++ and the STL; use recursion; apply searching and sorting.
- The syllabus also lists hashing, searching, sorting and balanced trees. None of the uploaded slides or videos cover them.

## 1. Recursion

A recursive function solves a problem by calling itself on a smaller version of the same problem, until it reaches a case small enough to answer directly.

### Anatomy: two required parts

- **Base case (stopping case):** returns a value directly with *no* recursive call. It stops the recursion. Without it, every call builds another stack frame until the program crashes with a **stack overflow**.
- **Recursive case:** the function calls itself with a *smaller* argument that moves toward the base case.
- A function may have several base cases or recursive cases, but it must have at least one of each.

### What happens in memory

Each call gets its own **stack frame** (activation record) on the run-time stack, holding its parameters, local variables and return address. Calls pile up on the way down; when the base case returns, frames are popped one by one and each return value is plugged into the caller's expression on the way back up.

### Factorial

```latex
n! = \begin{cases} 1 & n = 1 \\ n \cdot (n-1)! & n > 1 \end{cases}
```

```cpp
int Fact(int n) {
    if (n == 1) return 1;          // base case
    return n * Fact(n - 1);        // recursive case
}
```

Trace of `Fact(5)`:

| Going down (calls) | Coming back (returns) |
| --- | --- |
| Fact(5) = 5 \* Fact(4) | returns 5 \* 24 = **120** |
| Fact(4) = 4 \* Fact(3) | returns 4 \* 6 = 24 |
| Fact(3) = 3 \* Fact(2) | returns 3 \* 2 = 6 |
| Fact(2) = 2 \* Fact(1) | returns 2 \* 1 = 2 |
| Fact(1) → base case | returns 1 |

**Optimised base case:** `if (n <= 2) return n;` gives the same answers (1! = 1, 2! = 2) but saves one call, so 4 frames instead of 5. The lecture uses this to show you can tune base cases to cut call overhead.

The iterative version uses one frame and two variables: `result = 1; for (i = 2; i <= n; i++) result *= i;`

### Sum of 1..n

```cpp
int sum(int n) {
    if (n == 1) return 1;
    return n + sum(n - 1);
}
```

`sum(3)` = 3 + sum(2) = 3 + (2 + sum(1)) = 3 + (2 + 1) = **6**.

### Power x^n (n ≥ 0)

```cpp
double power(double x, int n) {
    if (n == 0) return 1;          // x^0 = 1
    if (n == 1) return x;          // optional extra base case
    return x * power(x, n - 1);
}
```

`power(2,5)` → 2·power(2,4) → 2·power(2,3) → 2·power(2,2) → 2·power(2,1) = 2. Returns climb back: 2 → 4 → 8 → 16 → **32**.

### Fibonacci: when recursion is a bad idea

F(0) = 0, F(1) = 1, F(n) = F(n−1) + F(n−2). Sequence: 0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55.

```cpp
int fib(int n) {
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);   // TWO recursive calls
}
```

Each call makes two more, so the call tree roughly doubles each level. The same values are recomputed many times (fib(2) is computed 3 times inside fib(5)). Running time is **exponential**, about O(2^n).

**Fix — iterative with a table (intro to dynamic programming):** store each answer once and build up from the bottom.

```cpp
int fibonacci(int n) {
    int F[n + 1];
    F[0] = 0; F[1] = 1;
    for (int i = 2; i <= n; i++)
        F[i] = F[i - 1] + F[i - 2];
    return F[n];
}
```

Time **O(n)**, space **O(n)**. Dynamic programming = save sub-results in a table (1D or 2D array) so nothing is recalculated.

### Recursion vs iteration

|  | Recursion | Iteration |
| --- | --- | --- |
| Speed | Usually slower: call/return overhead | Usually faster |
| Memory | One stack frame per active call | One frame |
| Code | Short, elegant, mirrors the math definition | Can be longer or messier |
| Use when | Problem is naturally recursive (trees!), readability matters more than speed | Efficiency matters and a loop is easy |

The lecture's bottom line: it is a trade-off between **readability and efficiency**. Recursion becomes essential later for tree traversals, tree height and BST operations.

## 2. Algorithm Analysis

We judge an algorithm by how its operation count grows with input size n, not by seconds on a clock: count basic operations, write them as f(n), then keep only the dominant term.

### Key definitions

- **Algorithm:** a finite, well-defined sequence of steps that turns input into output. Algorithms = **design** (build a solution) + **analysis** (measure how it performs as n grows).
- **Correct:** halts on every input with the right output.
- **Time complexity:** how running time grows as n grows. **Space complexity:** extra memory (work space only, *not* the input) as n grows.
- **Time–space trade-off:** faster usually costs more memory, and vice versa (e.g. the Fibonacci table). Time is the main concern.
- We count operations (assignments, comparisons, arithmetic) instead of seconds because seconds depend on hardware, while the growth rate does not.

### Design techniques (know one example each)

| Technique | Idea | Examples |
| --- | --- | --- |
| Brute force | Try every possibility | Naive string matching, exhaustive TSP |
| Divide and conquer | Split into same-type subproblems, solve recursively, combine | Merge sort, quicksort, binary search |
| Greedy | Take the locally best choice at each step | Dijkstra, Prim, Kruskal, Huffman, fractional knapsack |
| Dynamic programming | Overlapping subproblems solved once and stored in a table | Fibonacci table, 0/1 knapsack, LCS, edit distance |
| Backtracking | Build partial solutions, abandon dead ends (brute force with pruning) | N-Queens, Sudoku, subset sum |
| Incremental | Solve for n−1, then extend by one element | Insertion sort |

### Best, average and worst case

Linear search for key x in n elements:

- **Best:** x is first → 1 comparison → O(1).
- **Average:** x could be anywhere → about n/2 comparisons → O(n).
- **Worst:** x is last or absent → n comparisons → O(n).

Worst case is the one we care about: it is an upper bound and an absolute guarantee. Some algorithms (sum of an array) have the same cost in every case.

### Asymptotic notation

| Notation | Meaning | Think of it as |
| --- | --- | --- |
| **O (Big-O)** | Upper bound: grows *at most* this fast | ≤, worst case — used most |
| **Ω (Big-Omega)** | Lower bound: grows *at least* this fast | ≥, best case |
| **Θ (Big-Theta)** | Tight bound: both O and Ω | = exactly |

**Rule:** keep the leading term, drop constants and lower terms.

- 19n³ + 17n² − 3n → O(n³)
- 2 log n + 5n² − 5 → O(n²), so this algorithm beats the O(n³) one
- 17n⁴ + 200n³ + 10n + log n + 30 → O(n⁴)

Limitation: asymptotic results describe large n; they can mislead for small fixed inputs.

### The growth-rate ladder (slowest to fastest)

| Class | Name | Typical source |
| --- | --- | --- |
| O(1) | constant | No loop/recursion; loop to a fixed constant c |
| O(log n) | logarithmic | Loop variable multiplied/divided by a constant; binary search |
| O(n) | linear | Loop variable +/− a constant |
| O(n log n) | linearithmic | Linear loop around a halving loop; merge sort |
| O(n²), O(n³) | polynomial (quadratic, cubic) | Nested loops |
| O(2^n), O(c^n) | exponential | Naive recursive Fibonacci |
| O(n!) | factorial | All permutations |

Useful facts: the base of a log does not matter (log₂ n, log₃ n, log₁₀ n are all O(log n)); any polynomial beats any power of log; a higher-degree polynomial beats a lower one; the base of an exponential *does* matter (3^n grows faster than 2^n); n! grows faster than c^n.

### Counting operations line by line

```cpp
int Sum(int A[], int N) {
    int s = 0;            // 1
    int i = 0;            // 1
    while (i < N) {       // N + 1  (last test fails)
        s = s + A[i];     // N
        i = i + 1;        // N
    }
    return s;             // 1
}                         // f(N) = 3N + 4  →  O(N)
```

`findMax`: `max = A[0]` (1), loop test (n), compare (n), assignment `max = A[i]` (0 to n), return (1). Best case 2n + 3, worst case 3n + 3; both O(n).

### Rules of thumb for loops

| Code pattern | Complexity |
| --- | --- |
| No loops/recursion, or `for (i=1; i<=c; i++)` with c constant | O(1) |
| `i += 1`, `i += 2`, `i -= c` | O(n) (n/2 and n/c are still linear) |
| `i *= 2`, `i /= 2`, `x = x*5`, `x = x/3` | O(log n) |
| Two nested loops each to n (or N and M) | O(n²) (or O(NM)) — count how often the innermost line runs |
| Three nested loops to n | O(n³) |
| Consecutive (not nested) loops of m and n | O(m + n); if m = n, O(n) |
| Outer loop to n, inner halving loop (`k = n; while k>0: k/=2`) | O(n log n) |

### Worked samples from the slides

1. `for j in 1..n-1: i = j-1; while i >= 0: i--` → inner runs 1 + 2 + … + (n−1) = n(n−1)/2 times → **O(n²)**.
2. Two nested loops 0..n−1 doing `test += i*j` → n·n → **O(n²)**.
3. `for j in 1..n: k = n; while k >= 0: k = k/2` → n × log n → **O(n log n)**.
4. `for x in 1..n: k = x; while k > 0: k = k/2` → log 1 + log 2 + … + log(n−1) = log((n−1)!) → **O(n log n)**.

### Summations to memorise

```latex
\sum_{i=1}^{n} i = \frac{n(n+1)}{2} = O(n^2) \qquad \sum_{i=0}^{n} 2^i = 2^{n+1} - 1 \qquad \sum_{i=1}^{n} \frac{1}{i} \approx \ln n \qquad \log(n!) = \Theta(n \log n)
```

Log rules: log(ab) = log a + log b; log(a/b) = log a − log b; log(a^n) = n log a; log\_b(a) = log\_c(a) / log\_c(b). In this course, "log" means log₂.

### Space complexity examples

Sum of an array: a few variables → O(1) extra space. Iterative Fibonacci with a table: O(n). A recursive function uses O(depth of recursion) stack space, e.g. recursive factorial is O(n) space.

### More from the lectures and slide images

**Correctness, explained:** an algorithm is correct only if it halts with the right output for **every** input. If it never halts on some input, or halts with a wrong answer for some kinds of input, it is incorrect, even if it works most of the time.

**Why time matters more than space today:** memory is plentiful and fast, while data sizes are huge and users want fast responses. Both still matter: an algorithm that is fast but eats all memory starves other processes.

**When to use which notation (as the lecture puts it):** Big-O gives the worst case (linear search is O(n)). Big-Ω gives the best case (linear search is Ω(1)). Big-Θ is used when an algorithm has only one case, so its cost is always the same (summing an array is Θ(n)).

**Hard problems:** problems that only have exponential or factorial algorithms are called hard, because no polynomial-time algorithm for them is known.

**Growth rate vs efficiency are opposites:** the higher a function's growth rate, the *less* efficient the algorithm. Of f(n) = O(n³) and g(n) = O(n²), f grows faster, so the algorithm with g is more efficient.

**Small n can mislead.** The lecture's comparison of 2n + 20 against n²: the linear function is larger until about n ≈ 5.6, after which n² overtakes it for good. Likewise n³ looks bigger than 2^n up to about n = 10, and only after that does the exponential show its real growth. Asymptotic analysis only cares about large n.

**Growth table from the slides** (how many steps each class needs):

| n | log n | n log n | n² | n³ | 2^n |
| --- | --- | --- | --- | --- | --- |
| 4 | 2 | 8 | 16 | 64 | 16 |
| 10 | 3.3 | 33 | 100 | 1,000 | 1,024 |
| 100 | 6.6 | 660 | 10,000 | 10^6 | 1.27 × 10^30 |
| 1,000 | 9.9 | 9,900 | 10^6 | 10^9 | 1.07 × 10^301 |
| 1,000,000 | 19.9 | 1.99 × 10^7 | 10^12 | 10^18 | too large |

Scalability point from the slides: an O(n) algorithm handles millions of items easily, while an O(n³) algorithm can freeze with a few hundred thousand.

**How to count a loop:** look at three things — the starting value, the stopping condition, and the step. The loop test runs one extra time (the failing check), so it is n + 1, but writing n is fine because the +1 disappears in Big-O. Counting down from n to 1 costs the same as counting up.

**findMax best vs worst case:** if the array is sorted descending (max first), `max = A[i]` never runs → 2n + 3. If sorted ascending, it runs every time → 3n + 3. Both are O(n), so findMax effectively has one case. A loop is what makes an algorithm O(n); without loops or calls it is O(1).

**Nested loops shortcut:** for simple nested loops, find the outer loop's count and the inner loop's count separately and multiply. Outer n × inner m = nm, which is written O(n²) when both grow with the input.

**Why halving is logarithmic:** starting at 16 and halving reaches 1 in 4 steps (16 → 8 → 4 → 2 → 1); 32 takes 5 steps. Doubling from 1 up to n is the same count. Dividing by 3 or 10 instead only changes the log base, which Big-O ignores.

**Space complexity rule of thumb (from the lecture):** count only extra (auxiliary) storage, not the input. No extra array → **O(1)**. An extra 1D array → **O(n)**. An extra 2D array → **O(n²)**. Linear search and findMax are O(1) space.

**Log facts from the slides** (all logs base 2 unless shown):

- lg n = log₂ n; ln n = log\_e n (e ≈ 2.71); lg^k n = (lg n)^k; lg lg n = lg(lg n).
- a = b^(log\_b a); log\_c(ab) = log\_c a + log\_c b; log\_b(a^n) = n log\_b a; log\_b a = log\_c a / log\_c b; a^(log\_b x) = x^(log\_b a).
- log(nm) = log n + log m; log n² = 2 log n = O(log n); log₂ n = log₃ n = log₁₀ n = ln n up to a constant, so all are O(log n).
- (log₁₀ n)⁴ and (log₂ n)⁴ have the same order.

**Orderings from the slides:**

- log(log n) < log n < log² n < log³ n < log⁴ n < n^(1/5) < n^(1/3) < n^(1/2) < n — any positive power of n beats any power of log n.
- n² < n^2.5 < n³ < n⁴ < n⁵ — higher degree wins.
- 2^n < 3^n < 4^n < 5^n — the base of an exponential matters.
- 2^n < n! < n^n.
- log n² < 2^(log n) < n², since 2^(log n) = n.

**Summations from the slides:**

```latex
\sum_{k=1}^{n} k = \frac{n(n+1)}{2} \qquad \sum_{k=0}^{n} x^k = \frac{x^{n+1}-1}{x-1}\ (x \neq 1) \qquad \sum_{k=0}^{\infty} x^k = \frac{1}{1-x}\ (|x|<1)
```

```latex
\sum_{k=1}^{n} \frac{1}{k} \approx \ln n \qquad \sum_{k=1}^{n} \lg k \approx n \lg n \qquad \sum_{k=1}^{n} k^p \approx \frac{n^{p+1}}{p+1}
```

**Exercise from the slides — arrange by growth rate:** f₁ = 10^n, f₂ = n^(1/3), f₃ = n^n, f₄ = log₂ n, f₅ = 2^(log₂ n) = n. Answer: **f₄ < f₂ < f₅ < f₁ < f₃**.

**Sample Algorithm (1) worked:** inner loop runs 1, 2, …, N times, so the total is 1 + 2 + … + N = N(N+1)/2 = ½(N² + N) → **O(N²)**.

**Pseudocode conventions:** if…then…else, while…do, repeat…until, for…do; indentation instead of braces; `Algorithm name(args)` with Input/Output lines; `return expr`; ← for assignment, = for equality; superscripts allowed. Pseudocode is informal, more structured than English, less detailed than a program, and hides language details. The slides show linear search (return the index, or −1 if not found) and findMax in pseudocode.

## 5. Array-Based Lists (Vector)

A vector is a dynamic array that grows itself: it keeps a pointer to a heap block, a **size** (elements in use) and a **capacity** (slots allocated), and doubles the capacity whenever it is full.

### Data members and the big three

```cpp
template <typename T>
class Vector {
    T*  data_;      // heap block
    int capacity_;  // slots allocated
    int size_;      // slots in use
```

| Member | What it does |
| --- | --- |
| `Vector()` | data\_ = nullptr, capacity 0, size 0 |
| `Vector(int cap)` | `reserve(cap)`; size stays 0 |
| `Vector(int n, const T& val)` | reserve(n), fill n copies → size = capacity = n |
| `~Vector()` | `delete[] data_;` |
| Copy constructor `Vector(const Vector& other)` | **Deep copy**: reserve(other.capacity\_), copy every element, copy size. The two vectors share no memory. |
| Copy assignment `operator=` | Guard `if (this != &other)`; allocate new block, copy, `delete[]` old block, adopt new one; return `*this` |

Why deep copy: a shallow copy would copy only the pointer, so both objects would point at the same block, edits would leak across, and both destructors would `delete[]` the same memory (crash).

### Growth: `reserve` and `push_back`

```cpp
void reserve(int newCap) {
    if (newCap <= capacity_) return;     // never shrinks
    T* newData = new T[newCap];
    for (int i = 0; i < size_; ++i) newData[i] = data_[i];
    delete[] data_;
    data_ = newData;
    capacity_ = newCap;
}

void push_back(const T& value) {
    if (size_ == capacity_)
        reserve(capacity_ == 0 ? 1 : capacity_ * 2);   // 0→1, then double
    data_[size_++] = value;
}
```

Starting from empty, capacity goes **0 → 1 → 2 → 4 → 8 → 16**. After k pushes, capacity is the smallest power of 2 that is ≥ k.

| Pushes | 1 | 2 | 3 | 4 | 5 | 6–8 | 9–16 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Capacity | 1 | 2 | 4 | 4 | 8 | 8 | 16 |

A single push that triggers a resize copies every element (O(n)), but doubling makes that rare, so push\_back is **O(1) amortised**.

### Insert and remove by index

```cpp
void insert_at(int index, const T& value) {   // valid: 0..size_
    if (index < 0 || index > size_) throw std::out_of_range("...");
    if (size_ == capacity_) reserve(capacity_ == 0 ? 1 : capacity_ * 2);
    for (int i = size_; i > index; --i)        // shift RIGHT, from the back
        data_[i] = data_[i - 1];
    data_[index] = value;
    ++size_;
}

void remove_at(int index) {                    // valid: 0..size_-1
    if (index < 0 || index >= size_) throw std::out_of_range("...");
    for (int i = index; i < size_ - 1; ++i)    // shift LEFT, from the front
        data_[i] = data_[i + 1];
    --size_;
}
```

Shift direction matters: inserting shifts right starting from the back (otherwise you overwrite), removing shifts left starting from the front. `insert_at(size(), x)` is the same as push\_back.

### Other members

- `operator[](i)`: no bounds check. `at(i)`: throws `out_of_range` if i < 0 or i ≥ size.
- `front()` = data\_\[0\]; `back()` = data\_\[size\_−1\].
- `pop_back()`: just `--size_` if size > 0. `clear()`: `size_ = 0` — **capacity is kept**.
- `contains(v)`: linear scan, returns bool, is `const`. `remove(v)`: finds the **first** match and calls `remove_at`; returns true/false. T must support `==`.

### Complexity

| Operation | Time |
| --- | --- |
| `[]`, `at`, `front`, `back`, `size`, `pop_back`, `clear` | O(1) |
| `push_back` | O(1) amortised, O(n) when it resizes |
| `insert_at`, `remove_at` (front/middle) | O(n) — elements shift |
| `contains`, `remove(value)` | O(n) |
| Copy constructor / assignment / `reserve` | O(n) |

### Exam trap: removing inside a forward loop skips elements

```cpp
for (int i = 0; i < v.size(); i++)
    if (v[i] % 2 == 0) v.remove_at(i);
```

After `remove_at(i)` the next element slides into position i, but the loop then does i++ and never checks it. With \[5, 5, 2, 8, 8, 8, 1, 4\] this leaves **\[5, 5, 8, 8, 1\]** (size 5, capacity 8) — two 8s survive. Also note `v.size()` is re-evaluated every iteration, so the loop bound shrinks. (Fix: only do i++ when you don't remove, or loop backwards.)

### Trace from the Midterm 2 practice

`push_back(3,6,9,12,15)` → capacities 1, 2, 4, 4, 8 → `(size=5, capacity=8): 3 6 9 12 15`. Then `insert_at(2,7)` → 3 6 7 9 12 15; `remove_at(0)` → 6 7 9 12 15; `push_back(front()+back()) = push_back(21)` → `(size=6, capacity=8): 6 7 9 12 15 21`.

### Everything else from the Vector slides

(There is no video for this lecture, so this comes from the slides only.)

- The STL `std::vector` is a dynamic array: contiguous memory like an array, but it grows and shrinks at run time. Example: `vector<int> v = {10, 20, 30};`, then `v.size()` and `v.capacity()`.
- When a full vector gets a `push_back(50)` (size 4, capacity 4), it does four things: allocate a block **double** the size, copy the old elements across, insert the new element, and free the old block.
- STL methods listed on the slides: push\_back, pop\_back, size, capacity, empty, clear, resize (change size), reserve (change capacity), at (safe access), front, back, begin (iterator to first), end (iterator past last), insert, erase.
- Class diagram notes: **composition (◆)** — the vector owns its T\[\] array, so the array lives and dies with the vector. `<T>` is a template (generic) parameter. at = O(1), push\_back = O(1), insert/erase = O(n) because elements shift.
- Constructors: `Vector<int> a;` (empty), `Vector<int> a(5);` (capacity 5, size 0), `Vector<int> a(5, 100);` (five 100s). Copy: `Vector<int> b(a);`.
- Copy assignment allocates the new block **before** deleting the old one, so if `new` fails the vector is still intact.
- Element access: `T& operator[](int)` is the mutator (lets you assign, `a[0] = 999`); `const T& operator[](int) const` is the accessor used on const vectors.

### The slides' test program and its output

| Code | Printed |
| --- | --- |
| push\_back 10, 20, …, 60 into a | a after push\_backs (size=6, capacity=8): 10 20 30 40 50 60 |
| `a[0] = 999;` | a\[0\] = 999 |
| `Vector<int> b(a); b[1] = -1;` | a unchanged: 999 20 30 40 50 60; b: 999 -1 30 40 50 60 (deep copy) |
| `c = a; c.push_back(777);` | a unchanged (size=6, capacity=8); c (size=7, capacity=8): 999 20 30 40 50 60 777 |
| `c = c;` | c unchanged — self-assignment is safe |
| `e.reserve(20);` | capacity 20, size 0 |
| `Vector<int> d(5, -100);` | (size=5, capacity=5): -100 -100 -100 -100 -100 |
| words: push "hello", "temp", "world" | (size=3, capacity=4): hello temp world; back() = world |
| `words.pop_back();` | (size=2, capacity=4): hello temp; empty() = false |
| `words.clear();` | empty() = true, capacity still 4 |
| h = 1 2 3 4 | (size=4, capacity=4) |
| `h.insert_at(0, 100)` | (size=5, capacity=8): 100 1 2 3 4 |
| `h.insert_at(3, 200)` | (size=6, capacity=8): 100 1 2 200 3 4 |
| `h.insert_at(h.size(), 300)` | (size=7, capacity=8): 100 1 2 200 3 4 300 |
| `h.remove_at(0)` | (size=6): 1 2 200 3 4 300 |
| `h.remove_at(2)` | (size=5): 1 2 3 4 300 |
| `h.remove_at(h.size()-1)` | (size=4, capacity=8): 1 2 3 4 |
| k = 5 7 5 9; `k.remove(5)` | true → 7 5 9 (first 5 only) |
| `k.remove(42)` | false → 7 5 9 |
| contains(7), contains(42), then remove(7) and contains(7) | true, false, false |

The `print` helper used everywhere: `cout << label << " (size=" << v.size() << ", capacity=" << v.capacity() << "): ";` then each element followed by a space.

## 6. Singly Linked Lists

A linked list is a chain of nodes scattered in memory, each holding data and a pointer to the next node. It trades fast random access for fast insert/delete without shifting.

### Array vs linked list

|  | Array / Vector | Linked list |
| --- | --- | --- |
| Memory | Contiguous | Anywhere; nodes linked by pointers |
| Access by index | **Random access**, O(1) | **Sequential access**: walk from head, O(n) |
| Insert/delete | Slow: shift elements, O(n) | Fast once you have the right pointer: O(1), no shifting |
| Extra memory | None per element (but unused capacity) | One pointer per node |

### The node and the list

```cpp
template <typename T>
class linked_list {
    class node {                         // nested, private helper class
    public:
        T data;
        node* next;
        node(const T& value, node* nxt = nullptr) : data(value), next(nxt) {}
    };
    node* front_;          // head (nullptr when empty)
    node* back_;           // tail (nullptr when empty)
    unsigned int size_;
```

- Empty list: front\_ = back\_ = nullptr, size 0. One element: front\_ and back\_ point to the same node.
- The last node's `next` is nullptr.
- `new node(...)` allocates on the heap and calls the node's constructor.

### Traversal

```cpp
for (node* cur = front_; cur != nullptr; cur = cur->next)
    cout << cur->data << " ";
```

**Never traverse with `head` itself** — moving head loses the start of the list (and leaks every node before it). Always use a separate pointer like `cur`.

`node_at(i)` walks i steps from front\_: O(i).

### Core operations (pointer order matters)

**push\_front (add first)** — O(1)

1. `n = new node(value, front_)` (new node points at old head)
2. `front_ = n`
3. If the list was empty, `back_ = n`
4. `size_++`

**push\_back (add last)** — O(1) *because we keep a tail pointer*

1. `n = new node(value)` (next = nullptr)
2. If empty: `front_ = back_ = n`; else `back_->next = n; back_ = n;`
3. `size_++`

**Insert after a node `temp`** — O(1)

1. `nn = new node(e)`
2. `nn->next = temp->next` ← **first**, or you lose the rest of the list
3. `temp->next = nn`
4. `size++`

**pop\_front (remove first)** — O(1)

1. `old = front_`
2. `front_ = front_->next`
3. If `front_` is now nullptr, set `back_ = nullptr`
4. `delete old; size_--`

**Remove the node after `current`** — O(1)

1. `temp = current->next`
2. `current->next = temp->next`
3. If temp was the tail, `back_ = current`
4. `delete temp; size--`

**pop\_back (remove last)** — **O(n)**. There is no way to get from the tail back to the node before it, so walk from the front until `prev->next == back_` (n−1 steps), then `delete back_; back_ = prev; back_->next = nullptr;`. Special case: one node → delete it and set both pointers to nullptr. (This is why a doubly linked list exists.)

**insert\_at(index, value)** — index 0 → push\_front; index == size → push\_back; otherwise `prev = node_at(index-1); prev->next = new node(value, prev->next); size_++`. O(n).

**remove\_at(index)** — index 0 → pop\_front; otherwise `prev = node_at(index-1); target = prev->next; prev->next = target->next; if (target == back_) back_ = prev; delete target; size_--`. O(n).

### The big three

```cpp
void clear() {                       // O(n)
    while (front_ != nullptr) {
        node* next = front_->next;   // save the rest BEFORE deleting
        delete front_;
        front_ = next;
    }
    back_ = nullptr;
    size_ = 0;
}
~linked_list() { clear(); }

linked_list(const linked_list& other) : front_(nullptr), back_(nullptr), size_(0) {
    for (node* cur = other.front_; cur != nullptr; cur = cur->next)
        push_back(cur->data);        // deep copy, same order
}

linked_list& operator=(const linked_list& other) {
    if (this != &other) {            // self-assignment guard
        clear();
        for (node* cur = other.front_; cur != nullptr; cur = cur->next)
            push_back(cur->data);
    }
    return *this;
}
```

The self-assignment guard matters: without it, `a = a` would `clear()` the list and then copy from the now-empty list.

### Complexity summary

| Operation | Time |
| --- | --- |
| push\_front, pop\_front, push\_back (with tail), front(), back(), size(), empty() | O(1) |
| pop\_back | O(n) |
| at(i), insert\_at, remove\_at, contains, node\_at | O(n) |
| clear, destructor, copy | O(n) |

### Practice answers (Midterm 2, Part 2)

**insertBefore(p, x)** with head and tail pointers:

```cpp
void insertBefore(Node* p, int x) {
    Node* newNode = new Node(x);
    if (p == head) {                    // case 1: new head
        newNode->next = head;
        head = newNode;
        if (tail == nullptr) tail = newNode;
    } else {                            // case 2: find p's predecessor
        Node* prev = head;
        while (prev->next != p) prev = prev->next;
        prev->next = newNode;
        newNode->next = p;
    }
}
```

**Union L1 ∪ L2** using only list operations:

```cpp
template <typename T>
linked_list<T> list_union(const linked_list<T>& L1, const linked_list<T>& L2) {
    linked_list<T> R;
    for (unsigned i = 0; i < L1.size(); ++i) R.push_back(L1.at(i));
    for (unsigned i = 0; i < L2.size(); ++i)
        if (!R.contains(L2.at(i))) R.push_back(L2.at(i));
    return R;
}
```

Note: because `at(i)` is O(n) on a linked list, this loop is O(n²) just for indexing, plus O(n·m) for `contains`.

### More from the linked list lectures

**Physical vs logical view.** An array of \[10, 45, 57\] sits at consecutive addresses, e.g. 100, 104, 108 (4 bytes per int). Its logical view (indices 0, 1, 2) matches its physical layout; only the start address differs. A linked list of the same values might put the nodes at addresses like 101, 706 and anywhere else. Each node stores the next node's address, and the last stores nullptr. Logically you picture a neat chain; physically the nodes are scattered.

**Why head is sacred:** head is your only connection to the list. Lose it and every node becomes unreachable (lost and leaked). A tail pointer is a convenience: you could drop it and still have a working list.

**struct vs class for the node:** either works (struct comes from C). The course uses a lightweight class with just `data` and `next`. Because head is a pointer, members are reached with `->` (arrow) rather than `.`.

**Pointer-access exercise from the slides** (list H → E → A → P → null):

| Code | Effect / output |
| --- | --- |
| `cout << head->data;` / `cout << head->next->data;` | H / E |
| `head = head->next;` then the same two prints | E / A (H is now lost) |
| On the original list: `head->next = head->next->next;` then the same two prints | H / A (E is skipped and leaked) |
| `head->next->next->next->next = head;` | P now points back to H: the list becomes circular |

**General recipe.** Insert = create a node → attach it (new node's links first) → size++. Remove = check the list is not empty → isolate the node with a temp pointer → relink around it → `delete temp` → size−−. Inserting never checks for emptiness, but removing always does (throw `underflow_error`).

**Rule of the singly linked list:** you can only move forward. To insert or remove anywhere except the front, you need a pointer to the **previous** node.

**Why `new`/`delete` matter:** `new` takes a block from free memory; `delete` hands it back so other processes can use it. Clearing a list by just setting front = back = nullptr and size = 0 "works" but leaves every node stranded in memory. The correct clear deletes nodes one by one: `next = front->next; delete front; front = next;`.

**Remove the tail, alternative order** (both correct): walk temp to the node before tail, then either (a) `temp->next = nullptr; delete tail; tail = temp;`, or (b) `delete tail; tail = temp; tail->next = nullptr;`. The walk takes n − 1 steps, so it is O(n).

**Traversing an array vs a list:** array: `for (i = 0; i < size; i++) process(a[i]);`. List: start `cur = head`, stop at `cur == nullptr`, step `cur = cur->next`. Example list 298 → −73 → 39 → 21 prints `298 -73 39 21`.

**contains() trace:** looking for 39 in 298 → −73 → 39 → 21 compares 298, −73, then 39 and returns true. Looking for 7 walks to nullptr and returns false.

**node\_at(index)** moves `cur` forward `index` times from front. Worst case is index = size − 1, so it is O(n). This is why `at`, `insert_at` and `remove_at` are O(n) on a list: the cost is reaching the spot, not shifting.

### The slides' test program and its output

| Code | List afterwards |
| --- | --- |
| push\_back(2), push\_back(3), push\_front(1) | 1 2 3 |
| insert\_at(1, 10) | 1 10 2 3 |
| insert\_at(4, 99) | 1 10 2 3 99 (index == size → push\_back) |
| insert\_at(0, 0) | 0 1 10 2 3 99 |
| remove\_at(2), then remove\_at(4) | 0 1 2 3 (removes 10, then 99) |
| contains(2), contains(42) | 1, 0 |
| pop\_front(), pop\_back() | 1 2 |
| `linked_list<int> copy(list);` then `list.push_back(5);` | copy = 1 2; list = 1 2 5 |
| `assigned = list; assigned = assigned;` | assigned = 1 2 5 (self-assignment is safe) |

The slides' `print` uses `l.at(i)` in a loop, so printing is O(n²) for a linked list. Each element is followed by a tab and the line ends with `  size= <n> `.

## 7.1–7.2 Stacks and Queues

Stacks and queues are restricted lists: a stack only touches one end (LIFO), a queue adds at the back and removes from the front (FIFO). Built on a singly linked list, every core operation is O(1).

### Stack (LIFO — Last In, First Out)

Only the **top** can be accessed. Think of a stack of books or a can of chips with one opening.

| Operation | Meaning | Time |
| --- | --- | --- |
| `push(e)` | Add e on top | O(1) |
| `pop()` | Remove (and return) the top; error if empty | O(1) |
| `top()` | Look at the top without removing; error if empty | O(1) |
| `is_empty()`, `size()` | Queries | O(1) |
| copy constructor, `operator=`, `clear()`, destructor | Whole-stack work | O(n) |

**Uses:** browser back history, undo in an editor, the run-time call stack (local variables of nested function calls), checking balanced parentheses, reversing a sequence.

**Linked implementation:** the top is the **first node** of the list, so push = add-first and pop = remove-first.

```cpp
template <typename T>
class Stack {
    Node* Top = nullptr;
    int   S   = 0;
public:
    void push(const T& value) {
        Top = new Node(value, Top);      // new node points at old top
        ++S;
    }
    T pop() {
        if (is_empty()) throw std::underflow_error("pop: stack is empty");
        Node* old = Top;
        T value = old->data;             // copy data out BEFORE delete
        Top = Top->next;
        delete old;
        --S;
        return value;
    }
    const T& top() const {
        if (is_empty()) throw std::underflow_error("top: stack is empty");
        return Top->data;
    }
```

**copy\_from(other)** walks `other` from top to bottom and appends each copy at the end of the new chain (tracking a `last` pointer), so the copy keeps the same order. If you used `push` instead, the copy would come out **reversed**.

`Stack() = default;` tells the compiler to generate the default constructor because the members already have default values (`Top = nullptr`, `S = 0`).

### Queue (FIFO — First In, First Out)

Items leave in the order they arrived, like a line at a counter.

| Operation | Meaning | Time |
| --- | --- | --- |
| `enqueue(e)` | Add e at the **back** | O(1) |
| `dequeue()` | Remove and return the **front**; error if empty | O(1) |
| `front()` / `first()`, `back()` | Peek at either end | O(1) |
| `empty()`, `size()` | Queries | O(1) |

**Linked implementation:** keep both `front_` and `back_`. Enqueue at the back (= push\_back), dequeue at the front (= pop\_front). Doing it the other way round would make dequeue a remove-last, which is O(n) on a singly linked list.

```cpp
void enqueue(const T& value) {
    node* n = new node(value);
    if (empty()) front_ = back_ = n;
    else { back_->next = n; back_ = n; }
    ++size_;
}

T dequeue() {
    if (empty()) throw std::underflow_error("empty queue");
    node* temp = front_;
    T value = temp->data;
    front_ = front_->next;
    if (front_ == nullptr) back_ = nullptr;   // queue became empty
    delete temp;
    --size_;
    return value;
}
```

Copy constructor: start empty, then `enqueue` every element of `other` from front to back. Copy assignment: guard against self-assignment, `clear()`, then do the same.

### Copy constructor vs copy assignment (applies to every class in the course)

|  | Copy constructor | Copy assignment |
| --- | --- | --- |
| Triggered by | `Stack<int> S2(S1);` or `Stack<int> S2 = S1;` at declaration | `S3 = S2;` when S3 already exists |
| Target before | Brand new, empty | Already has its own contents |
| Steps | copy\_from(other) | `if (this != &other) { clear(); copy_from(other); } return *this;` |

Why the self-assignment guard: `clear()` would destroy the data you are about to copy from.

### Midterm 2 trace: stack + queue

```cpp
Stack<int> S; queue<int> Q;
for (int i = 1; i <= 5; i++) S.push(i * 10);
while (S.size() > 2) Q.enqueue(S.pop());
cout << S.top() << " " << Q.front() << " " << Q.back();   // (a)
S.push(Q.dequeue()); S.push(Q.dequeue());
cout << S.top() << " " << S.size() << " " << Q.size();    // (b)
while (!S.is_empty()) Q.enqueue(S.pop());
cout << Q.front() << " " << Q.back() << " " << Q.size();  // (c)
```

| After | S (top → bottom) | Q (front → back) | Output |
| --- | --- | --- | --- |
| pushes | 50 40 30 20 10 | empty |  |
| while loop | 20 10 | 50 40 30 | (a) **20 50 30** |
| two pushes | 40 50 20 10 | 30 | (b) **40 4 1** |
| final loop | empty | 30 40 50 20 10 | (c) **30 10 5** |

### Midterm 2 trace: copies are independent

S1 = \[3 2 1\] (top first). `Stack S2(S1)` copies it, then `S2.push(4)` → S2 = \[4 3 2 1\]. `S1.pop()` → S1 = \[2 1\]. Q gets S1.top() = 2 and S2.top() = 4. `S3 = S2` → \[4 3 2 1\]; `S2.clear()`. `S1.push(Q.dequeue())` → S1 = \[2 2 1\]. `S3.push(Q.dequeue()*10)` → S3 = \[40 4 3 2 1\].

Output: **3 0 5** then **40 1 1** (S3.top, Q.empty() = true = 1, S2.is\_empty() = true = 1). Booleans print as 1/0.

### More from the stack and queue lectures

**Stacks and queues are restricted linked lists.** A stack uses only *insert first* (push) and *remove first* (pop). A queue uses only *insert last* (enqueue) and *remove first* (dequeue). A stack needs just one pointer (`Top`, the same idea as `front`). A queue needs two “guards”: `front` for removals and `back` for insertions.

**How each stack application works (from the lecture):**

- **Browser back button:** each page you visit is pushed; Back pops the current page and shows the new top.
- **Undo:** every edit is pushed; Undo pops the most recent one.
- **Function calls:** each call pushes a frame (its local variables) onto the run-time stack; `return` pops it and goes back to the caller. This holds for any function calls, not just recursion.
- **Balanced parentheses:** scan the expression. Push every opening bracket; on a closing bracket, pop. If you try to pop an empty stack, or the stack is not empty at the end, the brackets are unbalanced.
- **Reversing a sequence:** push every element, then pop them all; they come out reversed.

**Example 6.3 — stack operations from the slides** (top is the rightmost):

| Operation | Returns | Stack |
| --- | --- | --- |
| push(5) | – | \[5\] |
| push(3) | – | \[5, 3\] |
| size() | 2 | \[5, 3\] |
| pop() | 3 | \[5\] |
| is\_empty() | false | \[5\] |
| pop() | 5 | \[ \] |
| is\_empty() | true | \[ \] |
| pop() | error | \[ \] |
| push(7) | – | \[7\] |
| push(9) | – | \[7, 9\] |
| top() | 9 | \[7, 9\] |
| push(4) | – | \[7, 9, 4\] |
| size() | 3 | \[7, 9, 4\] |
| pop() | 4 | \[7, 9\] |
| push(6) | – | \[7, 9, 6\] |
| push(8) | – | \[7, 9, 6, 8\] |
| pop() | 8 | \[7, 9, 6\] |

**Example 6.4 — queue operations from the slides** (front is the leftmost):

| Operation | Returns | Queue |
| --- | --- | --- |
| enqueue(5) | – | \[5\] |
| enqueue(3) | – | \[5, 3\] |
| size() | 2 | \[5, 3\] |
| dequeue() | 5 | \[3\] |
| is\_empty() | false | \[3\] |
| dequeue() | 3 | \[ \] |
| is\_empty() | true | \[ \] |
| dequeue() | error | \[ \] |
| enqueue(7) | – | \[7\] |
| enqueue(9) | – | \[7, 9\] |
| first() | 7 | \[7, 9\] |
| enqueue(4) | – | \[7, 9, 4\] |
| size() | 3 | \[7, 9, 4\] |
| dequeue() | 7 | \[9, 4\] |

**copy\_from step by step** (copying 9 → 3 → 5): `last` starts as nullptr. First node: `Top = n; last = n`. Every later node: `last->next = n; last = n`. Each step also does `++S`. This keeps the order 9, 3, 5. Cost O(n).

**The stack's `pop` comes in two versions on the slides:** one returns `T` (copy `old->data` out *before* `delete old`), and the complete class at the end uses `void pop()` with a separate `top()` to read the value. The midterm practice uses the returning version (`Q.enqueue(S.pop())`).

**Queue special cases:** enqueue on an empty queue must set **both** `front_` and `back_` to the new node. Dequeue of the **only** node leaves `front_` as nullptr, so `back_` must be reset to nullptr too. Otherwise enqueue touches only `back_` and dequeue touches only `front_`.

**Copy assignment cost:** clearing the left queue (size m) plus copying the right one (size n) = O(m + n), which is O(n).

**The stack demo program from the slides:**

| Code | Output |
| --- | --- |
| new stack: is\_empty(), size() | is\_empty: 1, size: 0 |
| push 10, 20, 30 | top = 30, size = 3 |
| pop() | top = 20, size = 2 |
| `copy(s)`, `assigned = s`, `assigned = assigned`, then `s.push(99)` | s.top = 99, copy.top = 20, assigned.top = 20 — the copies are independent |
| pop everything from `copy`, printing top each time | 20 10 (LIFO order) |
| `copy.pop()` and `copy.top()` on the empty stack | caught: pop: stack is empty / caught: top: stack is empty |

A queue can be built on an array or a linked list. The lecture uses a linked list, but the queue's behaviour (insert last, remove first) is the same either way.

## 7.3–7.4 Circular and Doubly Linked Lists

A circular list links the tail back to the head so one `tail` pointer reaches both ends; a doubly linked list gives each node a `prev` pointer so you can walk backwards and remove any node in O(1).

### Circular linked list (CList)

- Stores **only `tail`** and `Size`. The head is `tail->next`.
- Empty: `tail == nullptr`. One node: the node points to itself (`tail->next == tail`).
- There is no nullptr at the end, so loops count with `Size` (`for (i = 0; i < Size; ++i, cur = cur->next)`) or stop when they come back to the start.

**add\_First(node)** and **add\_Last(node)** — both O(1):

```cpp
void add_First(Node* node) {
    if (isEmpty()) { node->next = node; tail = node; }
    else {
        node->next = tail->next;   // new node → old head
        tail->next = node;         // tail → new node (new head)
    }
    ++Size;
}

void add_Last(Node* node) {
    if (isEmpty()) node->next = node;
    else {
        node->next = tail->next;   // same two links as add_First...
        tail->next = node;
    }
    tail = node;                   // ...then MOVE tail to the new node
    ++Size;
}
```

**The key exam question — difference between add\_First and add\_Last:** the pointer surgery is identical (splice the node in right after tail). The only difference is that add\_Last also does `tail = node`, so the new node becomes the tail instead of the head.

**remove\_First()** — O(1): `head = tail->next`; if `head == tail` (one node) set `tail = nullptr`, else `tail->next = head->next`; `delete head; --Size`.

**remove\_Last()** — **O(n)**: one node → delete it, tail = nullptr. Otherwise walk `prev` from the head until `prev->next == tail`, then `prev->next = tail->next` (prev now points to head), `delete tail; tail = prev`.

**rotate()** — O(1): move the front element to the back. Conceptually `add_Last(remove_First())`, but it is just `tail = tail->next;` (the old head becomes the new tail).

**clear()** — break the circle first (`cur = tail->next; tail->next = nullptr;`) so a normal "until nullptr" delete loop can end.

**Application — Round Robin CPU scheduling:** each process gets a fixed time slice (quantum). Repeat: `P = CL.remove_First(); service P; CL.add_Last(P);` (or just service the head and `rotate()`). A circular list is a natural FIFO that cycles forever.

### Midterm 2 trace: circular list

| Step | List (head → tail) | Output |
| --- | --- | --- |
| add\_Last(5), add\_First(8), add\_Last(2), add\_First(6) | 6 8 5 2 | print: **6 8 5 2** |
| first(), last(), size() |  | **6 2 4** |
| rotate() | 8 5 2 6 |  |
| add\_Last(9) | 8 5 2 6 9 | print: **8 5 2 6 9** |
| remove\_Last(), remove\_First() | 5 2 6 | print: **5 2 6** |
| first(), last() |  | **5 6** |

### Doubly linked list (DList)

Each node has `data`, `prev`, `next`. The list keeps `head`, `tail`, `Size`. `head->prev` and `tail->next` are nullptr. You can traverse both ways.

```cpp
class Node {
public:
    T data; Node* prev; Node* next;
    Node(const T& v, Node* p = nullptr, Node* n = nullptr) : data(v), prev(p), next(n) {}
};
```

**insert\_between(node, P, S)** — the one insertion routine everything else uses, O(1):

```cpp
void insert_between(Node* node, Node* P, Node* S) {
    // P and S must be adjacent: P->next == S
    node->prev = P;
    node->next = S;
    if (P != nullptr) P->next = node; else head = node;   // no P → new head
    if (S != nullptr) S->prev = node; else tail = node;   // no S → new tail
    ++Size;
}
void add_First(Node* node) { insert_between(node, nullptr, head); }
void add_Last (Node* node) { insert_between(node, tail, nullptr); }
```

**remove(node)** — O(1), no searching for the predecessor:

```cpp
T remove(Node* node) {
    Node* P = node->prev;
    Node* S = node->next;
    if (P != nullptr) P->next = S; else head = S;   // removing the head
    if (S != nullptr) S->prev = P; else tail = P;   // removing the tail
    T value = node->data;
    delete node;
    --Size;
    return value;
}
```

**Insert `node` right after `temp` using only these two pointers** (Midterm 2, Part 3) — order matters, because `temp->next` must still point to the old successor while you use it:

1. `node->next = temp->next;`
2. `node->prev = temp;`
3. `temp->next->prev = node;`
4. `temp->next = node;`

**clear()** fill-in (two accepted answers): `Node* temp = head->next; delete head; head = temp;` or `Node* temp = head; head = head->next; delete temp;` — then `tail = nullptr; Size = 0;`.

**reverse()** swaps data walking inward from both ends: `while (L != R && L->prev != R) { swap(L->data, R->data); L = L->next; R = R->prev; }` — the two stop conditions handle odd and even lengths. O(n).

**printForward** walks `head → next`; **printBackward** walks `tail → prev`.

### Midterm 2 trace: doubly linked list

Loop i = 1..6: if i % 3 == 0 add\_First(2i) else add\_Last(2i) → **12 6 2 4 8 10**.

`p = last()` (10), then `p = p->prev` twice → p is **4**. Print p, p->prev, p->next → **4 2 8**.

`insert_between(99, p->prev, p)` → 12 6 2 **99** 4 8 10. `remove(p->prev->prev)`: p->prev is 99, its prev is 2 → remove 2 → 12 6 99 4 8 10. printBackward → **10 8 4 99 6 12**. `contains(2) contains(99) size()` → **0 1 6**.

### Comparing the list family

| Operation | Singly (head+tail) | Circular (tail only) | Doubly (head+tail) |
| --- | --- | --- | --- |
| Add first | O(1) | O(1) | O(1) |
| Add last | O(1) | O(1) | O(1) |
| Remove first | O(1) | O(1) | O(1) |
| Remove last | **O(n)** | **O(n)** | **O(1)** |
| Remove a given node | O(n) (find predecessor) | O(n) | **O(1)** |
| Search / contains | O(n) | O(n) | O(n) |
| Walk backwards | No | No | Yes |
| Extra memory per node | 1 pointer | 1 pointer | 2 pointers |

### More from the circular and doubly linked list lectures

**Why the circular list keeps only `tail`:** in a circular list `tail->next` is always the head, so one pointer gives both ends (they are adjacent). Keeping only `head` would make reaching the tail O(n).

**The Node class is public and nested** in both CList and DList. Callers create nodes themselves (`new Node(5)`) and pass the node pointer to `add_First`/`add_Last`/`insert_between`/`remove`, which is why the practice code writes `L.add_Last(new Node(5))` and `using Node = DList<int>::Node;`.

**Circular list views:** empty → `tail == nullptr`, size 0. One node → tail points to it and `tail->next` points back to itself. Many nodes → a chain with `tail->next` = head.

**CList copy\_from:** if `other` is empty, return. Otherwise start at `cur = other.tail->next` (the head) and loop `Size` times: `add_Last(new Node(cur->data)); cur = cur->next;`. Counting with Size is needed because there is no nullptr to stop at.

**CList add\_Last walked through:** (1) `node->next = tail->next` (new node points at the head); (2) `tail->next = node` (old tail points at the new node, which for a moment is the “first” node); (3) `tail = node` makes it the last. Skip step 3 and you have add\_First.

**CList contains / print:** start at `tail->next`, loop Size times; print outputs each value followed by `->`. Printing an empty list outputs `(empty)`.

**Rotate example from the slides:** A B C D (A at the front, D the tail) → after `tail = tail->next` the tail is A, so the order reads B C D A.

**Round Robin in detail:** the operating system keeps a **ready queue** of processes waiting for the CPU. Each process gets a fixed **time quantum** (e.g. 2 ms). If it hasn't finished when the quantum ends, it is removed from the CPU and put at the back of the queue, and the next process runs. The slides' example: P1 needs 4, P2 needs 3, P3 needs 5 time units. Round Robin is fair: every process gets regular turns, so waiting and response times stay low. The ready queue is a circular list allowed only remove\_First and add\_Last, i.e. a **circular queue**.

**Doubly linked list analogies from the lecture:** a singly linked list is a one-way road (or a half-duplex channel); a doubly linked list is a two-way road (full duplex). From any node you can go `next` or `prev`.

**DList insert\_between checks, in order:** (1) if `node == nullptr`, throw `invalid_argument` (the transcript says “do nothing”); (2) if P and S are both non-null but `P->next != S`, throw `invalid_argument("prev and next are not adjacent")`; (3) then the four pointer updates. P == nullptr means the node becomes the new head; S == nullptr means it becomes the new tail.

**DList remove handles the ends:** if P is nullptr you are removing the head, so `head = S`. If S is nullptr you are removing the tail, so `tail = P`. This way neither end pointer is lost. O(1). A null node argument returns without doing anything.

**DList queries:** `size()`, `isEmpty()`, `first()` (returns the head **node pointer**), `last()` (returns the tail node pointer) are all O(1). `contains(value)` is a sequential search, O(n).

**reverse() stop condition explained:** L starts at head and moves forward, R starts at tail and moves back, swapping **data** (not nodes) using a temp. With an odd count they meet (`L == R`). With an even count they cross, which shows up as `L->prev == R`. Either one stops the loop.

**Two more variations named at the end:** a **circular queue** is a circular list limited to insert-last and remove-first. A **circular doubly linked list** is a doubly linked list where `tail->next == head` and `head->prev == tail`.

## 8. Trees and Tree Traversals

A tree is a hierarchical, non-linear structure: a connected graph with no cycles, one root, and exactly n − 1 edges for n nodes. Binary trees (at most two children) are the core of the final.

### Linear vs non-linear

Linear structures (arrays, vectors, lists, stacks, queues) arrange data in a single level, one after another. Non-linear structures (trees, graphs) arrange data on multiple levels with relationships between elements.

### Terminology (memorise exact definitions)

| Term | Definition |
| --- | --- |
| Root | The single top node; it has no parent |
| Edge | Link between two nodes; a tree with N nodes has N − 1 edges |
| Parent / internal node | A node that has at least one child |
| Child | A node with a parent (every node except the root) |
| Leaf / external / terminal node | A node with no children |
| Siblings | Nodes with the same parent |
| Degree of a node | Number of children it has |
| Degree of a tree | Highest degree of any node |
| Level | Root is level 0, its children level 1, and so on |
| Path / path length | Sequence of nodes and edges between two nodes; length = **number of edges** |
| **Depth of a node** | Number of edges from the **root down to the node**. Root depth = 0. Depth = level. |
| **Height of a node** | Number of edges on the **longest path from the node down to a leaf**. Every leaf has height 0. |
| Height of the tree | Height of the root = depth of the deepest leaf = number of the last level |
| Subtree | A node and all its descendants; every node is the root of its own subtree |
| Ancestors | All nodes on the path from a node up to the root (not including itself) |
| Descendants | All nodes in the subtree below a node |
| Forest | A set of disjoint trees |

**Depth vs height (Final practice Q1):** depth counts edges *down from the root to the node*; height counts edges *from the node down to its deepest leaf*. Depth looks up, height looks down.

```tree
compare
nest: A(B(D,E(I,J),F),C(G(K),H))
hl: A
labels: A=0 B=1 C=1 D=2 E=2 F=2 G=2 H=2 I=3 J=3 K=3
title: depth = edges up to the root (badge)
---
nest: A(B(D,E(I,J),F),C(G(K),H))
hl: A
labels: A=3 B=2 C=2 D=0 E=1 F=0 G=1 H=0 I=0 J=0 K=0
title: height = longest path down to a leaf (badge)
```

### Binary trees

A binary tree is a tree in which every node has **at most 2 children**, each labelled left or right. Recursive definition: a binary tree is either **empty**, or a root node with a left binary subtree and a right binary subtree (either may be empty).

Applications: **expression trees** (leaves = operands, internal nodes = operators; e.g. ((((3+1)×3)/((9−5)+2))−((3×(7−4))+6))) and **decision trees** (internal nodes = yes/no questions, leaves = outcomes).

### Shapes of binary tree

| Type | Rule |
| --- | --- |
| **Full** | Every internal node has exactly 2 children (each node has 0 or 2) |
| **Perfect** | Full **and** all leaves on the same (last) level |
| **Complete** | Every level full except possibly the last, and the last level is filled **strictly left to right** (no gaps) |
| **Skewed** | Every node has only a left child (left-skewed) or only a right child (right-skewed); a path |

- Every perfect tree is full and complete. A full tree need not be perfect (leaves can be at different depths). A complete tree need not be full (the last internal node can have only a left child).
- The lecture calls perfect and complete trees **balanced**.
- Perfect = most nodes for its height, lowest height for its nodes. Skewed = fewest nodes for its height, highest height (n − 1).

```tree
compare
nest: A(B,C(D,E))
title: full (0 or 2 children)
---
array: A B C D E F G
title: perfect (full, leaves on one level)
---
array: A B C D E F
title: complete (last level filled from the left)
---
nest: A(-,B(-,C(-,D)))
title: right-skewed (a path)
```

### Formulas

| Quantity | Value |
| --- | --- |
| Max nodes on level (depth) d | 2^d |
| Perfect tree of height h: total nodes | **2^(h+1) − 1** |
| Perfect tree: leaves | **2^h** |
| Perfect tree: internal nodes | **2^h − 1** (one fewer than the leaves) |
| Perfect tree with n nodes: height | **log₂(n+1) − 1** |
| Any binary tree of height h: min nodes | h + 1 (skewed) |
| Any binary tree of height h: max nodes | 2^(h+1) − 1 (perfect) |
| Any binary tree with n nodes: min height | ⌈log₂(n+1)⌉ − 1 = ⌊log₂ n⌋ ≈ log n |
| Any binary tree with n nodes: max height | n − 1 (skewed) |

**Practice answers:** a perfect tree with 63 nodes has 2^(h+1) − 1 = 63 → h = **5**, and depth 5 holds 2^5 = **32** nodes. A perfect tree of height 3 has 15 nodes, 8 leaves, 7 internal nodes.

```tree
array: 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15
new: 8 9 10 11 12 13 14 15
title: perfect tree of height 3: 2⁴ − 1 = 15 nodes, 2³ = 8 leaves (green), 7 internal
```

### Representations

**Linked:** each node stores data, `left`, `right`.

```cpp
template <typename T>
class BinaryTree {
public:
    class Node {
    public:
        T data; Node* left; Node* right;
        Node(const T& v, Node* l = nullptr, Node* r = nullptr) : data(v), left(l), right(r) {}
    };
private:
    Node* root_ = nullptr;
    int   size_ = 0;
};
```

**Array (sequential):** number the positions level by level, left to right, starting at 0. For the node at index i:

|  | Formula |
| --- | --- |
| Root | A\[0\] |
| Left child | **2i + 1** |
| Right child | **2i + 2** |
| Parent | **(i − 1) / 2** (integer division) |

Example: \[99, 45, 85, 40, 25, 47, 53, 20, 15, 10\] → 99's children are 45 (index 1) and 85 (index 2); 40 (index 3) has children 20 (7) and 15 (8); 25 (index 4) has left child 10 (9).

```heap
array: 99 45 85 40 25 47 53 20 15 10
hl: 3
new: 7 8
title: index 3 (40): children at 2·3+1 = 7 and 2·3+2 = 8; parent at (3−1)/2 = 1
```

Array form is simple and ideal for **perfect or complete** trees (no gaps — this is why heaps use it). For sparse or skewed trees it **wastes space**: a right-skewed tree of height h needs 2^(h+1) − 1 slots for only h + 1 nodes.

```heap
array: A - B - - - C - - - - - - - D
title: right-skewed tree of height 3: 4 nodes need 15 array slots
```

### Depth-first traversals (recursive)

Every node is visited exactly once, so each traversal is **O(n)**.

| Traversal | Order | Code body |
| --- | --- | --- |
| **Preorder** | Root, Left, Right | visit; pre(left); pre(right) |
| **Inorder** | Left, Root, Right | in(left); visit; in(right) |
| **Postorder** | Left, Right, Root | post(left); post(right); visit |

```cpp
void inorder(const Node* node) {
    if (node == nullptr) return;     // base case: empty subtree
    inorder(node->left);
    visit(node->data);
    inorder(node->right);
}
```

**Example tree from the slides** — 1 is the root; 1's children are 2 (left) and 7 (right); 2's children are 3 and 6; 3's children are 4 and 5; 7's children are 8 and 9.

- Preorder: **1 2 3 4 5 6 7 8 9**
- Inorder: **4 3 5 2 6 1 8 7 9**
- Postorder: **4 5 3 6 2 8 9 7 1**

```tree
compare
nest: 1(2(3(4,5),6),7(8,9))
labels: 1=1 2=2 3=3 4=4 5=5 6=6 7=7 8=8 9=9
title: preorder: badge = visit order
---
nest: 1(2(3(4,5),6),7(8,9))
labels: 4=1 3=2 5=3 2=4 6=5 1=6 8=7 7=8 9=9
title: inorder
---
nest: 1(2(3(4,5),6),7(8,9))
labels: 4=1 5=2 3=3 6=4 2=5 8=6 9=7 7=8 1=9
title: postorder
```

**Second example** (A root; B, C children; D, E under B; H under E; F, G under C; I, J under G):

- Preorder: A B D E H C F G I J
- Inorder: D B H E A F C I G J
- Postorder: D H E B F I J G C A

```tree
nest: A(B(D,E(H,-)),C(F,G(I,J)))
title: second example (H is E’s left child)
```

Tricks: preorder always starts with the root, postorder always ends with it. In inorder, the root splits the list into the left subtree (before) and right subtree (after). On an expression tree, inorder gives infix, preorder gives prefix, postorder gives postfix.

**Final practice Q11:** if preorder and inorder are identical, "visit root, then left" must equal "left, then root" at every node, which only works when no node has a left child → the tree is **right-skewed** (or a single node).

```tree
nest: 1(-,2(-,3(-,4)))
title: right-skewed: preorder = inorder = 1 2 3 4
```

### Breadth-first (level-order) traversal

Visit level by level, left to right, using a **queue**.

```
breadthfirst(T):
    Q.enqueue(T.root)
    while Q not empty:
        p = Q.dequeue()
        visit(p)
        for each child c of p (left to right): Q.enqueue(c)
```

In a tree no visited set is needed (no cycles, one path to each node). Time **O(n)**.

**How to write the trace in the exam** (the format the instructor uses): show *Visited* and *Queue* after each dequeue.

| Step | Visited | Queue |
| --- | --- | --- |
| start | { } | {A} |
| dequeue A, enqueue B, G, C | {A} | {B, G, C} |
| dequeue B, enqueue D, F | {A, B} | {G, C, D, F} |
| dequeue G, enqueue N | {A, B, G} | {C, D, F, N} |
| … continue until the queue is empty |  |  |

### Recursive tree functions (Final practice Q10)

```cpp
int height(Node* v) {
    if (v == nullptr) return -1;                         // empty tree
    return 1 + max(height(v->left), height(v->right));
}                                                        // O(n): each node once

int count(Node* v) {
    if (v == nullptr) return 0;
    return 1 + count(v->left) + count(v->right);
}

int leaves(Node* v) {
    if (v == nullptr) return 0;
    if (v->left == nullptr && v->right == nullptr) return 1;
    return leaves(v->left) + leaves(v->right);
}
```

Returning −1 for an empty tree makes a leaf's height 1 + max(−1, −1) = 0, matching the definition. Destroying a tree must be **postorder** (delete both children before the parent).

```tree
nest: A(B(D,E),C(-,F(G,-)))
labels: A=3 B=1 C=2 D=0 E=0 F=1 G=0
new: D E G
title: height() of each node (badge); leaves() = 3 (green); count() = 7
```

### More from the tree lectures

**The lecture's example tree** (used for every definition): A is the root with children B and C. B has children D, E, F; E has children I, J. C has children G, H; G has child K.

```tree
nest: A(B(D,E(I,J),F),C(G(K),H))
hl: A
new: D I J F K H
title: root A (blue) · leaves D, I, J, F, K, H (green) · internal A, B, C, E, G
```

| Question | Answer |
| --- | --- |
| Leaves (external/terminal nodes) | D, I, J, F, K, H |
| Internal nodes | A, B, C, E, G — every node with a child, **including the root** |
| Siblings | B and C; D, E and F; I and J; G and H |
| Degree of A / B / G / H | 2 / 3 / 1 / 0 |
| Degree of the tree | 3 (node B), so it is a **ternary** tree |
| Path from A to J | A, B, E, J (length 3) |
| Height of B | 2 (B–E–I) |
| Height of C | 2 (C–G–K) |
| Height of A = height of tree = last level | 3 |
| Depth of E / F / H / K | 2 / 2 / 2 / 3 |
| Ancestors of K / E / B | G, C, A / B, A / A |
| Descendants of B / C / E / G / D | D, E, F, I, J / G, H, K / I, J / K / none |

**Extra facts the lecture stresses:**

- Adding **any** edge to a tree creates a cycle, so it stops being a tree. That is why a tree always has exactly n − 1 edges.
- A path through k nodes has length k − 1.
- A node can be parent only (the root), child only (a leaf), or both.
- “Degree” means something different in a tree (number of children) than in a graph (number of edges touching the node).
- **Height** takes the *longest* downward path, because a node can reach several leaves. **Depth** has no longest/shortest: the path up to the root is unique.
- Linear structures arrange elements in one row; trees are hierarchical and graphs have no fixed shape.

**Binary trees:** a binary tree is a tree of degree 2. A missing child is a nullptr (a leaf has both null). Expression tree: internal nodes are operators, leaves are operands (variables or constants). Decision tree: internal nodes are questions (“Are you nervous?”), leaves are decisions.

**Classifying the slides' sample trees:** “perfect” (every level full) is also complete and full. A tree with a gap only at the right end of the last level is complete but not perfect. A tree whose internal nodes all have 2 children but whose last level has a gap in the middle (e.g. C has a right child but no left) is full only — not complete, not perfect. A full node is a node with exactly 2 children.

**Using the formulas both ways:** perfect tree of height 3 → 2^4 − 1 = 15 nodes. Perfect tree with 15 nodes → h = log₂(15 + 1) − 1 = 4 − 1 = **3**.

**Small traversal example from the lecture** (1 root; 2 left, 3 right; 4 and 5 under 2):

```tree
nest: 1(2(4,5),3)
title: inorder 4 2 5 1 3 · preorder 1 2 4 5 3 · postorder 4 5 2 3 1
```

- Inorder: 4 2 5 1 3
- Postorder: 4 5 2 3 1
- Preorder: 1 2 4 5 3

Inorder, preorder and postorder only make sense for **binary** trees. Level order (BFS) works for any tree (binary, ternary, general).

**Slides' BFS example** (A has children B, G, C; B has D, F; G has N; C has H; D has J; F has K, L; H has O). Step by step:

```tree
nest: A(B(D(J),F(K,L)),G(N),C(H(O)))
labels: A=1 B=2 G=3 C=4 D=5 F=6 N=7 H=8 J=9 K=10 L=11 O=12
title: level order: badge = dequeue order
```

| Dequeue | Visited so far | Queue after enqueuing children |
| --- | --- | --- |
| – | { } | {A} |
| A | A | {B, G, C} |
| B | A B | {G, C, D, F} |
| G | A B G | {C, D, F, N} |
| C | A B G C | {D, F, N, H} |
| D | … D | {F, N, H, J} |
| F | … F | {N, H, J, K, L} |
| N | … N | {H, J, K, L} |
| H | … H | {J, K, L, O} |
| J, K, L, O | A B G C D F N H J K L O | { } |

**Array representation example from the lecture:** F is at index 4, so its left child G is at 2·4 + 1 = 9 and its right child H at 2·4 + 2 = 10. H's parent: (10 − 1)/2 = 4.5 → 4 (integer division). G's parent: (9 − 1)/2 = 4. A complete tree's empty slots are all together at the end, so it fits an array well. A skewed tree wastes space that grows **exponentially** with height.

**More binary tree functions shown in the lecture** (contains is a search through the whole tree, since a plain binary tree has no order):

```cpp
bool contains(const Node* node, const T& value) const {
    if (node == nullptr) return false;
    if (node->data == value) return true;
    return contains(node->left, value) || contains(node->right, value);
}

void levelOrder() const {                // BFS with the STL queue
    if (root_ == nullptr) return;
    std::queue<const Node*> q;
    q.push(root_);                       // STL push = enqueue (at the back)
    while (!q.empty()) {
        const Node* n = q.front(); q.pop();   // STL pop = dequeue (from the front)
        visit(n->data);
        if (n->left)  q.push(n->left);
        if (n->right) q.push(n->right);
    }
}
```

## 9. Binary Search Trees

A BST is a binary tree ordered so that every key in a node's left subtree is smaller and every key in its right subtree is larger. That ordering makes search, insert and delete follow one root-to-leaf path: **O(h)**.

### The BST property

- Each node has a key.
- All keys in the **left** subtree < the node's key; all keys in the **right** subtree > the node's key.
- Every subtree is itself a BST. (The course's code ignores duplicate keys.)
- **Inorder traversal of a BST lists the keys in ascending sorted order.** That is why it is called a *search* tree, and it is the fastest way to check your drawn BST.

```tree
compare
bst: 50 30 70 20 40 60 80
title: every key left of 50 is smaller, every key right is larger; inorder 20 30 40 50 60 70 80
```

### Predecessor and successor

- **In-order predecessor** of a node = the key just before it in inorder = the **maximum (rightmost) key of its left subtree**.
- **In-order successor** = the key just after it in inorder = the **minimum (leftmost) key of its right subtree**.
- **Min of the whole tree** = keep going left from the root. **Max** = keep going right. Only one path is searched.

```tree
compare
nest: 7(4(2(-,3),6(5,-)),12(9(8,11),19(15,20)))
hl: 7
new: 6 8
path: 7 4 6
title: predecessor of 7 = 6 (max of left subtree)
---
nest: 7(4(2(-,3),6(5,-)),12(9(8,11),19(15,20)))
hl: 7
new: 8
path: 7 12 9 8
title: successor of 7 = 8 (min of right subtree)
```

### Search

Start at the root. If key == node, found. If key < node go left; if key > node go right. Reaching nullptr means not found.

```tree
compare
nest: 7(4(2(-,3),6(5,-)),12(9(8,11),19(15,20)))
hl: 11
path: 7 12 9 11
title: find 11: 11 > 7 right · 11 < 12 left · 11 > 9 right → found
---
nest: 7(4(2(-,3),6(5,-)),12(9(8,11),19(15,20)))
del: 10
path: 7 12 9 11
title: find 10: 7 → 12 → 9 → 11, then 11’s left is null → not found
```

```cpp
bool find(const Node* n, const T& key) const {
    if (!n) return false;
    if (key < n->key) return find(n->left, key);
    if (n->key < key) return find(n->right, key);
    return true;
}
```

### Insert (and build = insert repeatedly)

Search for the key; where the search falls off the tree (a nullptr), attach the new node as a leaf. Nothing shifts. The **first** value inserted becomes the root, and insertion order decides the shape.

```tree
bst: 50 30 70 20 40 60 80
title: before
---
bst: 50 30 70 20 40 60 80 35
new: 35
path: 50 30 40 35
title: insert 35: 35 < 50 left · 35 > 30 right · 35 < 40 left → empty, attach
```

```cpp
Node* insert(Node* n, const T& key) {
    if (!n) return new Node(key);                 // empty spot: new leaf
    if (key < n->key)      n->left  = insert(n->left, key);
    else if (n->key < key) n->right = insert(n->right, key);
    return n;                                     // equal: ignore duplicate
}
```

### Delete: three cases

| Case | What the node has | What to do |
| --- | --- | --- |
| 1 | No children (leaf) | Set the parent's pointer to nullptr and delete it |
| 2 | One child | Replace the node by its child: the parent now points to the child |
| 3 | Two children | Copy the **in-order predecessor** (max of left subtree) into the node, then recursively delete that predecessor from the left subtree (it has at most one child, so it is case 1 or 2) |

```tree
bst: 50 30 70 20 40 60 35
del: 20
title: case 1: delete leaf 20
---
bst: 50 30 70 40 60 35
title: 30’s left pointer becomes null
```

```tree
bst: 50 30 70 20 40 60 35
del: 70
title: case 2: delete 70 (one child, 60)
---
bst: 50 30 60 20 40 35
new: 60
title: 50 now points straight to 60
```

```tree
bst: 50 30 70 20 40 60 35
del: 50
hl: 40
path: 50 30 40
title: case 3: delete 50; predecessor = max of left subtree = 40
---
bst: 40 30 70 20 35 60
new: 40
hl: 35
title: copy 40 into the root, then delete old 40 (case 2: its child 35 moves up)
```

**Which replacement?** The lecture slides and hand examples use the **predecessor** (largest key in the left subtree): e.g. delete 10 → copy 5 up, delete 5; delete 94 → copy 24 up, then 24 (one child) is replaced by 11; delete 88 → copy 82 up, then 82's one child 76 takes its place. The lecture video states this rule outright, so on the exam always use the predecessor. (One C++ code slide uses the successor instead, but the video never goes through it.)

```cpp
Node* remove(Node* n, const T& key) {             // predecessor rule (as taught)
    if (!n) return nullptr;                       // not found
    if (key < n->key)      n->left  = remove(n->left, key);
    else if (n->key < key) n->right = remove(n->right, key);
    else {
        if (!n->left)  { Node* r = n->right; delete n; return r; }   // case 1 or 2
        if (!n->right) { Node* l = n->left;  delete n; return l; }   // case 2
        Node* p = n->left;                        // case 3
        while (p->right) p = p->right;            // max of left subtree
        n->key = p->key;                          // copy predecessor up
        n->left = remove(n->left, p->key);        // delete it from the left
    }
    return n;
}
```

The destructor uses a **postorder** `destroy(n)`: destroy left, destroy right, then delete n.

### Complexity

| Operation | Time |
| --- | --- |
| search, insert, delete, min, max | **O(h)** |
| Balanced/perfect tree | h = O(log n) → O(log n) |
| Skewed tree (e.g. keys inserted already sorted) | h = n − 1 → **O(n)** worst case |
| Inorder traversal (sorted output) | O(n) |

Inserting 1, 2, 3, 4, 5 in order builds a right-skewed BST, which is just a linked list.

```tree
compare
bst: 4 2 6 1 3 5 7
title: insert 4 2 6 1 3 5 7 → height 2: O(log n)
---
bst: 1 2 3 4 5 6 7
title: insert 1 2 3 4 5 6 7 (sorted) → height 6: O(n)
```

### Worked answer: Final practice Q12

Insert 15, 10, 20, 8, 12, 17, 25, 6, 11, 13, 16; give the height and the depth of 13; delete 10, then 15 (predecessor rule); give the final preorder.

**Step 1: build the tree.** Each new key starts at the root, goes left if smaller and right if larger, and becomes a new leaf where it falls off the tree.

| Insert | Comparisons | Placed as |
| --- | --- | --- |
| 15 | tree is empty | root |
| 10 | 10 < 15 → left | left child of 15 |
| 20 | 20 > 15 → right | right child of 15 |
| 8 | 8 < 15 → left; 8 < 10 → left | left child of 10 |
| 12 | 12 < 15 → left; 12 > 10 → right | right child of 10 |
| 17 | 17 > 15 → right; 17 < 20 → left | left child of 20 |
| 25 | 25 > 15 → right; 25 > 20 → right | right child of 20 |
| 6 | 6 < 15 → left; 6 < 10 → left; 6 < 8 → left | left child of 8 |
| 11 | 11 < 15 → left; 11 > 10 → right; 11 < 12 → left | left child of 12 |
| 13 | 13 < 15 → left; 13 > 10 → right; 13 > 12 → right | right child of 12 |
| 16 | 16 > 15 → right; 16 < 20 → left; 16 < 17 → left | left child of 17 |

```bst
bst: 15
new: 15
title: insert 15
---
bst: 15 10
new: 10
path: 15 10
title: insert 10
---
bst: 15 10 20
new: 20
path: 15 20
title: insert 20
---
bst: 15 10 20 8
new: 8
path: 15 10 8
title: insert 8
```

```bst
bst: 15 10 20 8 12
new: 12
path: 15 10 12
title: insert 12
---
bst: 15 10 20 8 12 17
new: 17
path: 15 20 17
title: insert 17
---
bst: 15 10 20 8 12 17 25
new: 25
path: 15 20 25
title: insert 25
---
bst: 15 10 20 8 12 17 25 6
new: 6
path: 15 10 8 6
title: insert 6
```

```bst
bst: 15 10 20 8 12 17 25 6 11
new: 11
path: 15 10 12 11
title: insert 11
---
bst: 15 10 20 8 12 17 25 6 11 13
new: 13
path: 15 10 12 13
title: insert 13
---
bst: 15 10 20 8 12 17 25 6 11 13 16
new: 16
path: 15 20 17 16
title: insert 16
```

**Steps 2–4: the finished tree, its height and the depth of 13.**

```tree
compare
nest: 15(10(8(6,-),12(11,13)),20(17(16,-),25))
path: 15 10 8 6
labels: 15=0 10=1 20=1 8=2 12=2 17=2 25=2 6=3 11=3 13=3 16=3
title: height = 3: the longest root-to-leaf path has 3 edges (15 → 10 → 8 → 6); badge = depth
---
nest: 15(10(8(6,-),12(11,13)),20(17(16,-),25))
path: 15 10 12 13
hl: 13
title: depth of 13 = 3: three edges from the root (15 → 10 → 12 → 13)
```

Check: inorder = 6 8 10 11 12 13 15 16 17 20 25 (sorted ✔).

**Step 5: delete 10.** 10 has **two** children (8 and 12), so this is case 3. Use the course's rule: replace it with its **in-order predecessor**, the largest key in its **left** subtree. Go left once (to 8), then right as far as possible: 8 has no right child, so the predecessor is **8**.

```tree
nest: 15(10(8(6,-),12(11,13)),20(17(16,-),25))
del: 10
hl: 8
path: 10 8
title: ① find the predecessor: left of 10 is 8; 8 has no right child → 8
---
nest: 15(8(8'(6,-),12(11,13)),20(17(16,-),25))
new: 8
del: 8'
title: ② copy the key 8 into 10’s node (8' is the old 8 node, still there)
---
nest: 15(8(6,12(11,13)),20(17(16,-),25))
new: 8 6
title: ③ remove the old 8: it has one child (6), so 6 takes its place
```

After deleting 10: inorder 6 8 11 12 13 15 16 17 20 25 (still sorted ✔).

**Step 6: delete 15** (the root). It has two children, so case 3 again. Predecessor = largest key in the left subtree: start at 8, then keep going **right**: 8 → 12 → 13. 13 has no right child, so the predecessor is **13**.

```tree
nest: 15(8(6,12(11,13)),20(17(16,-),25))
del: 15
hl: 13
path: 15 8 12 13
title: ① predecessor of 15: left to 8, then right 12 → 13 → 13
---
nest: 13(8(6,12(11,13')),20(17(16,-),25))
new: 13
del: 13'
title: ② copy 13 into the root (13' is the old 13 node)
---
nest: 13(8(6,12(11,-)),20(17(16,-),25))
new: 13
title: ③ remove the old 13: it is a leaf, so 12’s right becomes null
```

**Step 7: preorder of the final tree** (root, left subtree, right subtree):

```tree
nest: 13(8(6,12(11,-)),20(17(16,-),25))
labels: 13=1 8=2 6=3 12=4 11=5 20=6 17=7 16=8 25=9
title: badge = preorder position
```

**Final preorder: 13 8 6 12 11 20 17 16 25**

Summary: height **3**, depth of 13 **3**. Only **keys** are copied in case 3: the node that physically disappears is always the predecessor's old node, which has at most one child (a leaf or a one-child node), so removing it is easy.

### More from the BST lecture

**BST is an ordering property, not a shape.** A BST can be full, complete, perfect or skewed. Contrast with a heap, which has both a shape property and an ordering property.

**Why “binary search”:** it works like the binary search algorithm on a sorted array. Every comparison throws away one whole side (left or right subtree).

**Careful with the recursive property:** every key in 7's left subtree must be < 7, and inside that, keys to the right of 4 must be > 4 **and** < 7. Checking only parent–child pairs is not enough.

**The slides' example BST:** 7 is the root. Left: 4, with children 2 (right child 3) and 6 (left child 5). Right: 12, with children 9 (children 8 and 11) and 19 (children 15 and 20). Inorder: 2 3 4 5 6 7 8 9 11 12 15 19 20.

```tree
nest: 7(4(2(-,3),6(5,-)),12(9(8,11),19(15,20)))
title: the slides’ example BST (inorder 2 3 4 5 6 7 8 9 11 12 15 19 20)
```

| Node | Predecessor (max of left subtree) | Successor (min of right subtree) |
| --- | --- | --- |
| 7 | 6 | 8 |
| 9 | 8 | 11 |
| 12 | 11 | 15 |

**Search examples from the lecture:** search 10 in a tree rooted at 12: 10 < 12 go left to 7; 10 > 7 go right to 9; 10 > 9 go right to 10 → found after 4 comparisons. Search 65 in a tree rooted at 44: right to 88, left to 65 → found. Search 68: 44 → 88 → 65 → 82 → 76, then 76's left is null → **not found**.

**Insert examples:** insert 64 into a tree rooted at 40: 64 > 40 right to 78; 64 < 78 left to 50; 64 > 50 right → null, so 64 goes there. Insert 95: 95 > 94 right to 97; 95 < 97 left to 96; 95 < 96 left → null, insert. Always search first; insert where you hit null.

**Construction example from the slides — 10, 12, 5, 4, 20, 8, 7, 15, 13:**

- 10 is the root. 12 goes right of 10; 5 left of 10; 4 left of 5.
- 20 right of 12; 8 right of 5; 7 left of 8.
- 15 left of 20; 13 left of 15.
- Height 4 (10 → 12 → 20 → 15 → 13). Inorder check: 4 5 7 8 10 12 13 15 20.

```tree
bst: 10 12 5 4 20 8 7 15 13
path: 10 12 20 15 13
title: insert 10, 12, 5, 4, 20, 8, 7, 15, 13 → height 4 (highlighted path)
```

Building from an array or a queue = take elements one by one (index 0 to n − 1, or dequeue) and call insert on each.

**Deletion examples from the slides (tree: 94 root; 10 and 97 its children; 5 and 24 under 10; 11 under 24; 17 under 11):**

| Delete | Case | Result |
| --- | --- | --- |
| 5 | 1 (leaf) | Set 10's left pointer to null |
| 24 | 2 (one child, 11) | 10's right now points to 11 |
| 32 (another tree) | 2 (one child, 28) | Parent points to 28 instead of 32 |
| 10 | 3 (two children) | Predecessor = max of left subtree = 5; copy 5 into 10's node, then delete the old 5 (a leaf) |
| 88 (another tree) | 3 | Predecessor 82 is copied up; old 82 has one child, 76, which takes its place under 65 |
| 94 | 3 | Predecessor = 24 (max of left subtree); copy up; old 24 had one child, so 10 now points directly to 11 |

```tree
bst: 94 10 97 5 24 11 17
title: the slides’ tree
---
bst: 94 10 97 5 24 11 17
del: 10
hl: 5
title: delete 10 → predecessor 5
---
bst: 94 5 97 24 11 17
new: 5
title: 5 copied up, old 5 (leaf) removed
```

```tree
bst: 94 10 97 5 24 11 17
del: 94
hl: 24
path: 94 10 24
title: delete 94 → predecessor 24
---
bst: 24 10 97 5 11 17
new: 24 11
title: 24 copied up; old 24’s child 11 takes its place
```

In case 3 nothing is physically moved: only the **key value** is copied into the node, then the predecessor's node is removed using case 1 or 2.

**min/max code from the slides:**

```cpp
T minValue(Node* node) {
    Node* current = node;
    while (current->left != nullptr)   // keep going left
        current = current->left;
    return current->key;               // only one path is searched
}
// maxValue: the same loop going right
```

BST class layout on the slides: a private `struct Node { T key; Node* left; Node* right; }`, a `root` pointer, public wrappers `insert(key)`, `remove(key)`, `find(key)` that call private recursive helpers with `root`, and `~BST() { destroy(root); }`.

## 10. Heaps and Priority Queues

A binary heap is a **complete binary tree stored in an array** where every parent beats its children (max-heap: parent ≥ child). The max sits at index 0, and insert/delete cost O(log n) because they only travel one root-to-leaf path.

### Priority queue

A priority queue serves the element with the **highest priority first**, not first-in-first-out. The binary heap is the classic way to implement it.

### Two heap properties

1. **Structure property:** the tree is **complete** — every level full except the last, and the last level filled left to right. This is what lets it sit in an array with no gaps.
2. **Ordering property:**
   - **Max-heap:** for every node x, parent(x) ≥ x → the root is the **maximum**.
   - **Min-heap:** for every node x, parent(x) ≤ x → the root is the **minimum**.

A heap is *not* sorted: there is no ordering between siblings or between left and right subtrees. To check "is this a heap?", first check it is complete, then check every parent against its children.

```tree
compare
array: 9 7 8 3 5 6
title: max-heap: complete, every parent ≥ its children
---
array: 9 7 8 3 - 6
hl: 7
title: not complete (gap under 7) → not a heap
---
array: 9 7 8 10 5 6
del: 10
title: complete, but 10 > parent 7 → not a max-heap
```

### Array layout (0-based)

|  | Formula |
| --- | --- |
| Root | a\[0\] |
| Left child of i | 2i + 1 |
| Right child of i | 2i + 2 |
| Parent of i | (i − 1) / 2 |
| Leaves | indices ⌊n/2⌋ … n − 1 |
| Internal nodes | indices 0 … ⌊n/2⌋ − 1 |
| Height | ⌊log₂ n⌋ |

Example max-heap: \[99, 45, 85, 40, 25, 47, 53, 20, 15\]. Example min-heap: \[3, 20, 50, 40, 25, 99, 53, 55, 48\].

```heap
compare
array: 99 45 85 40 25 47 53 20 15
hl: 0 1 2 3
new: 4 5 6 7 8
title: max-heap, n = 9: internal 0…3 (blue), leaves ⌊9/2⌋ = 4…8 (green)
---
array: 3 20 50 40 25 99 53 55 48
title: min-heap: every parent ≤ its children
```

### Shift-up (sift-up / bubble-up)

Used after **insert** or when a key **increases** (max-heap). Compare the node with its parent; if it is bigger, swap and move up. Stop at the root or when the parent is bigger.

```cpp
void shiftUp(int i) {
    while (i > 0 && a_[i] > a_[parent(i)]) {
        swap(a_[i], a_[parent(i)]);
        i = parent(i);
    }
}                                   // O(log n)
```

### Shift-down (sift-down / heapify)

Used after **deleteMax/remove** or when a key **decreases** (max-heap). Find the **larger** of the two children; if it beats the node, swap and move down. Stop at a leaf or when the node beats both children.

```cpp
void shiftDown(int i) {
    const int n = a_.size();
    while (true) {
        int l = left(i), r = right(i), largest = i;
        if (l < n && a_[l] > a_[largest]) largest = l;   // l < n: child exists
        if (r < n && a_[r] > a_[largest]) largest = r;
        if (largest == i) break;
        swap(a_[i], a_[largest]);
        i = largest;
    }
}                                   // O(log n)
```

**Why shift-up needs 1 comparison per level but shift-down needs 2 (Final practice Q2):** going up, the only possible violation is child vs parent — one comparison. Going down, you must first compare the two children to find the larger one, then compare that child with the node — two comparisons. (Always swap with the *larger* child, or the smaller one would end up above the larger.)

### Insert — O(log n)

```cpp
void insert(const T& key) {
    a_.push_back(key);          // 1. put it at the end (keeps the tree complete)
    shiftUp(a_.size() - 1);     // 2. bubble it up
}
```

Slide example: insert 15 into \[16, 14, 10, 8, 7, 9, 3, 2, 4, 1\] → placed at index 10 (parent index 4 = 7) → swap with 7 → now at index 4 (parent 14) → swap → index 1 (parent 16) stop. Result \[16, 15, 10, 8, 14, 9, 3, 2, 4, 1, 7\].

```heap
array: 16 14 10 8 7 9 3 2 4 1 15
new: 10
title: place 15 at the end (index 10)
---
array: 16 14 10 8 7 9 3 2 4 1 15
hl: 10
swap: 4 10
title: 15 > parent 7 → swap
---
array: 16 14 10 8 15 9 3 2 4 1 7
hl: 4
swap: 1 4
title: 15 > parent 14 → swap
---
array: 16 15 10 8 14 9 3 2 4 1 7
new: 1
title: 15 ≤ parent 16 → stop
```

### Delete / extractMax — O(log n)

```cpp
T remove(int i) {
    if (i >= a_.size()) throw out_of_range("invalid index");
    T removed = a_[i];
    T last = a_.back();
    a_.pop_back();               // shrink by one
    if (i < a_.size()) {
        a_[i] = last;            // fill the hole with the last element
        shiftUp(i);              // one of these two does the work,
        shiftDown(i);            // the other does nothing
    }
    return removed;
}
```

Removing at an arbitrary index needs **both** calls because the moved-in last element might be bigger than the new parent or smaller than the new children. For extractMax (i = 0) only shift-down can act.

Slide example: delete(0) from \[16, 14, 10, 8, 7, 9, 3, 2, 4, 1\] → 1 moves to the root → shift-down: swap with 14, then 8, then 4 → \[14, 8, 10, 4, 7, 9, 3, 2, 1\].

```heap
array: 1 14 10 8 7 9 3 2 4
hl: 0
title: remove 16; last element 1 fills index 0
---
array: 1 14 10 8 7 9 3 2 4
hl: 0
swap: 0 1
title: 1: children 14, 10 → swap with larger 14
---
array: 14 1 10 8 7 9 3 2 4
hl: 1
swap: 1 3
title: 1: children 8, 7 → swap with larger 8
---
array: 14 8 10 1 7 9 3 2 4
hl: 3
swap: 3 8
title: 1: children 2, 4 → swap with larger 4
---
array: 14 8 10 4 7 9 3 2 1
new: 8
title: leaf → stop
```

### Operation costs

| Operation | Time |
| --- | --- |
| getMax (peek at root) | O(1) |
| insert | O(log n) |
| extractMax / deleteMax / remove(i) | O(log n) |
| shiftUp / shiftDown | O(log n) — at most the height |
| Increase / decrease a key | O(log n) |

### Worked answer: Final practice Heap Q1

Insert 12, 7, 15, 3, 18, 9, 20 into an empty max-heap.

| Insert | Array after shift-up | What happened |
| --- | --- | --- |
| 12 | \[12\] |  |
| 7 | \[12, 7\] | 7 < 12, stays |
| 15 | \[15, 7, 12\] | 15 > parent 12 → swap |
| 3 | \[15, 7, 12, 3\] | 3 < 7, stays |
| 18 | \[18, 15, 12, 3, 7\] | 18 > 7 swap, 18 > 15 swap |
| 9 | \[18, 15, 12, 3, 7, 9\] | 9 < 12, stays |
| 20 | \[20, 15, 18, 3, 7, 9, 12\] | 20 > 12 swap, 20 > 18 swap |

```heap
array: 20 15 18 3 7 9 12
title: after inserting 12, 7, 15, 3, 18, 9, 20
```

| Operation | Returns | Array after |
| --- | --- | --- |
| deleteMax() | **20** | 12 moves to root → larger child 18 → swap → **\[18, 15, 12, 3, 7, 9\]** |
| deleteMax() | **18** | 9 moves to root → larger child 15 → swap; 9 > 3 and 7, stop → **\[15, 9, 12, 3, 7\]** |

```heap
array: 12 15 18 3 7 9
hl: 0
title: remove 20; last element 12 fills index 0
---
array: 12 15 18 3 7 9
hl: 0
swap: 0 2
title: 12: children 15, 18 → swap with larger 18
---
array: 18 15 12 3 7 9
new: 2
title: 12 beats its children → stop
```

```heap
array: 9 15 12 3 7
hl: 0
title: remove 18; last element 9 fills index 0
---
array: 9 15 12 3 7
hl: 0
swap: 0 1
title: 9: children 15, 12 → swap with larger 15
---
array: 15 9 12 3 7
new: 1
title: 9 beats its children → stop
```

### Worked answer: Final practice Heap Q3

Max-heap \[40, 25, 30, 15, 20, 9, 12\]. The question counts positions **from 1** (position 5 holds 20; position 1 holds 40).

- **(a) 20 → 45** (0-based index 4, an increase → shift-up): parent 25 → swap → \[40, 45, 30, 15, 25, 9, 12\]; parent 40 → swap → **\[45, 40, 30, 15, 25, 9, 12\]**.
- **(b) root 40 → 10** (a decrease → shift-down): children 25, 30 → swap with 30 → \[30, 25, 10, 15, 20, 9, 12\]; children 9, 12 → swap with 12 → **\[30, 25, 12, 15, 20, 9, 10\]**.

```heap
array: 10 25 30 15 20 9 12
hl: 0
swap: 0 2
title: 10: children 25, 30 → swap with larger 30
---
array: 30 25 10 15 20 9 12
hl: 2
swap: 2 6
title: 10: children 9, 12 → swap with larger 12
---
array: 30 25 12 15 20 9 10
new: 6
title: leaf → stop
```

```heap
array: 40 25 30 15 45 9 12
hl: 4
swap: 1 4
title: 45 > parent 25 → swap
---
array: 40 45 30 15 25 9 12
hl: 1
swap: 0 1
title: 45 > parent 40 → swap
---
array: 45 40 30 15 25 9 12
new: 0
title: reached the root
```

Rule of thumb for a max-heap: key **goes up → shift-up**, key **goes down → shift-down** (reverse both for a min-heap).

### Shift-down example from the slides

&#91;16, 4, 10, 14, 7, 9, 3, 2, 8, 1\] with shift-down(1): 4's children are 14 and 7 → swap with 14 → 4 now at index 3, children 2 and 8 → swap with 8 → \[16, 14, 10, 8, 7, 9, 3, 2, 4, 1\].

```heap
array: 16 4 10 14 7 9 3 2 8 1
hl: 1
swap: 1 3
title: 4: children 14, 7 → swap with larger 14
---
array: 16 14 10 4 7 9 3 2 8 1
hl: 3
swap: 3 8
title: 4: children 2, 8 → swap with larger 8
---
array: 16 14 10 8 7 9 3 2 4 1
new: 8
title: leaf → stop
```

### More from the heap lecture

**What the instructor said the exam question looks like** (a student asked in the recording): you get an **array**, told it is a max heap, then one value is changed (e.g. “H\[7\] = 30 instead of 3”). You restore the heap property. Her advice: **draw the tree first**, fix it on the drawing, then write the changed array positions back. Writing code is not the focus. Questions may also ask **how many shift operations** (swaps) were needed. One swap = one shift.

**Heap vs BST:**

|  | Heap | BST |
| --- | --- | --- |
| Shape rule | Must be **complete** (it lives in an array with no gaps) | Any binary tree |
| Order rule | Parent vs **both** children (≥ in a max-heap); left and right not distinguished | Left < node < right |
| Duplicates | Allowed (parent ≥ child, so an 8 under an 8 is fine) | Not allowed (ignored) |
| Fast operation | Get max/min O(1); insert/delete O(log n) | Search O(h) |

**Complete-tree facts used with heaps:** a complete tree of height h has between **2^h** (one node on the last level) and **2^(h+1) − 1** (last level full) nodes. Its height is **⌊log₂ n⌋**, e.g. 12 nodes → ⌊3.58⌋ = 3. If you only know the height is 3, reserve an array of 2^4 − 1 = 15 slots; heap size ≤ array length.

**Finding leaves from the array alone:** with n = 9 elements (indices 0–8), indices ⌊9/2⌋ = 4 through 8 are leaves and indices 3 down to 0 are internal. In the lecture's example, index 3 holds 17 and its children are at 7 and 8 (values 2 and 7); 17's parent is at (3 − 1)/2 = 1.

**Checking “is it a heap?”:** first check it is complete (not complete → not a heap, stop). Then check every parent against its children. The slides' tree with 6 at the root, 5 and 3 below, 2 and 4 under 5, and 1 under 3 is complete and a valid max-heap.

```tree
array: 6 5 3 2 4 1
title: the slides’ tree: complete, and every parent ≥ its children → valid max-heap
```

**Getting the max of a max-heap (or the min of a min-heap) is O(1):** return a\[0\]. A heap beats a plain array or vector, where insert and delete cost O(n) because of shifting.

**Max-heap vs min-heap code:** the same, with every > in the comparisons flipped to <.

**Worked shift examples from the lecture:**

| Start (max-heap) | Change | Fix | Result | Shifts |
| --- | --- | --- | --- | --- |
| \[20, 17, 9, 10, 11, 4, 5, 3, 7, 5\] | H\[9\] = 25 | Shift-up: swap with 11 (index 4), 17 (index 1), 20 (index 0) | \[25, 20, 9, 10, 17, 4, 5, 3, 7, 11\] | 3 |
| same heap | H\[9\] = 18 | Shift-up: swap with 11, then 17; stops below 20 | \[20, 18, 9, 10, 17, 4, 5, 3, 7, 11\] | 2 |
| same heap | H\[9\] = 8 | 8 < its parent 11 | unchanged | 0 |
| \[20, 17, 9, 10, 11, 4, 5, 3, 7, 5\] | H\[1\] = 3 | Shift-down: larger child 11 → swap; then only child 5 → swap | \[20, 11, 9, 10, 5, 4, 5, 3, 7, 3\] | 2 |
| \[16, 14, 10, 8, 7, 9, 3, 2, 4, 1\] | H\[8\] = 15 | Shift-up: swap with 8, then 14; 16 is bigger, stop | \[16, 15, 10, 14, 7, 9, 3, 2, 8, 1\] | 2 |
| \[4, 14, 7, 2, 8, 1\] (slide) | shift-down(0) | Larger child 14 → swap; 4's children 2 and 8 → swap with 8 | \[14, 8, 7, 2, 4, 1\] | 2 |

First row, drawn: H\[9\] = 25, then shift-up.

```heap
array: 20 17 9 10 11 4 5 3 7 25
hl: 9
swap: 4 9
title: 25 > parent 11 → swap
---
array: 20 17 9 10 25 4 5 3 7 11
hl: 4
swap: 1 4
title: 25 > parent 17 → swap
---
array: 20 25 9 10 17 4 5 3 7 11
hl: 1
swap: 0 1
title: 25 > parent 20 → swap
---
array: 25 20 9 10 17 4 5 3 7 11
new: 0
title: reached the root
```

The bounds check `l < n` / `r < n` in shift-down stops at a leaf: once 2i + 1 ≥ n the node has no children, so the loop breaks.

**Insert = 3 steps:** grow the size by 1, put x in the new last slot, shift-up. Only shift-up is needed because the new item starts at a leaf.

**Delete(i) = 3 steps:** copy the last element into slot i, shrink the size by 1, then call shift-up **and** shift-down at i. You can delete from any position, so you can't know in advance which direction is broken. If i was the last slot, there is nothing to fix.

The heap class stores its elements in a `vector<T> a_` (a dynamic array). `parent`, `left`, `right`, `shiftUp` and `shiftDown` are private helpers; `insert`, `remove(i)`, `ExtractMax`, `size` and `isEmpty` are public. The lecture also names other heap operations it does not cover: heapify, heap sort, make-heap.

## 11. Graphs

A graph G = (V, E) is a set of vertices V and a set of edges E, each edge a pair of vertices. Store it as an adjacency matrix (fast edge lookup, Θ(V²) space) or adjacency lists (Θ(V + E) space, best for sparse graphs), and traverse it with BFS using a queue in O(V + E).

n = |V| (vertices), m = |E| (edges). Applications: computer networks, flight routes, road maps, course prerequisites, social networks.

### Terminology

| Term | Meaning |
| --- | --- |
| Undirected | Edges are two-way: (u, v) = (v, u) |
| Directed (digraph) | Edges are arrows (arcs): (u, v) ≠ (v, u) |
| Adjacent | v is adjacent to u if (u, v) ∈ E |
| Path | Sequence w1 … wN where each consecutive pair is an edge; **length = number of edges = N − 1** |
| Simple path | No vertex repeated |
| Cycle | A path that starts and ends at the same vertex; a **simple cycle** repeats no other vertex (abeda is simple; abeceda is a cycle but not simple) |
| Cyclic / acyclic | Has / has no cycle |
| Self-loop | Edge (v, v) |
| Parallel edges | More than one edge between the same pair |
| **Simple graph** | No self-loops and no parallel edges |
| Weighted | Each edge carries a number (cost, distance) |
| Degree (undirected) | Number of edges touching the vertex |
| In-degree / out-degree (digraph) | Edges coming **in** / going **out**; total degree = in + out |
| Connected (undirected) | A path exists between every pair of vertices |
| Strongly connected (digraph) | A directed path exists from every vertex to every other |
| Weakly connected (digraph) | Connected if you ignore edge directions |
| Tree | A connected graph with no cycles (n vertices, n − 1 edges); rooted by picking a root and pointing edges away from it |
| **Complete graph Kₙ** | Every pair of vertices is adjacent |
| Sparse / dense | m = O(n) / m = O(n²) |

```graph
compare
edges: A-B A-C B-C C-D
pos: A 0 0, B 1.4 0, C 0.7 1, D 2.1 1
title: undirected
---
edges: A>B A>C C>B C>D
pos: A 0 0, B 1.4 0, C 0.7 1, D 2.1 1
title: directed (digraph)
---
edges: A-B:4 A-C:2 B-C:5 C-D:3
pos: A 0 0, B 1.4 0, C 0.7 1, D 2.1 1
title: weighted
---
edges: A-A A-B B-C
pos: A 0 0.5, B 1.2 0, C 1.2 1
title: self-loop A–A → not simple
```

### Edge-count facts

- Undirected complete graph: **m = n(n − 1)/2**. Directed complete: **m = n(n − 1)**. K₄: 6 undirected, 12 directed.
- Any simple undirected graph: 0 ≤ m ≤ n(n − 1)/2.
- Handshake rule: sum of all degrees = 2m (each edge is counted at both ends). In a digraph, sum of in-degrees = sum of out-degrees = m.
- A connected graph needs at least **n − 1** edges (exactly n − 1 with no cycle = a tree).
- For an O(n + m) algorithm: sparse (m ≈ n) → O(n); dense (m ≈ n²) → O(n²).

```graph
compare
edges: A-B A-C A-D B-C B-D C-D
pos: A 0 0, B 1.2 0, C 0 1.2, D 1.2 1.2
title: K₄ undirected: 4·3/2 = 6 edges
---
edges: A>B B>A A>C C>A A>D D>A B>C C>B B>D D>B C>D D>C
pos: A 0 0, B 1.4 0, C 0 1.4, D 1.4 1.4
title: K₄ directed: 4·3 = 12 edges
```

### Adjacency matrix

A |V| × |V| array: A\[i\]\[j\] = 1 if (i, j) ∈ E, else 0. For an undirected graph the matrix is **symmetric** (A = Aᵀ).

Slide digraph (edges a→b, a→c, a→d, b→c, c→d):

```graph
edges: a>b a>c a>d b>c c>d
pos: a 0 0, b 1.4 0, c 1.4 1.2, d 0 1.2
labels: a=0 b=1 c=2 d=2
title: out-degree a = 3 (row a); in-degree (badge) = column sums
```

|  | a | b | c | d |
| --- | --- | --- | --- | --- |
| a | 0 | 1 | 1 | 1 |
| b | 0 | 0 | 1 | 0 |
| c | 0 | 0 | 0 | 1 |
| d | 0 | 0 | 0 | 0 |

**Out-degree of v = sum of row v. In-degree of v = sum of column v.** (Final practice Q3 asks for exactly this.)

```cpp
int outDegree(int v) const {
    int count = 0;
    for (int j = 0; j < n; ++j) count += adj[v][j];   // scan ROW v
    return count;
}
int inDegree(int v) const {
    int count = 0;
    for (int i = 0; i < n; ++i) count += adj[i][v];   // scan COLUMN v
    return count;
}
```

Both are O(V). Other matrix code from the slides: undirected `addEdge` sets **both** `adj[u][v]` and `adj[v][u]`; a digraph sets only `adj[from][to]`. Undirected `numEdges` counts only the upper triangle (j > i) so each edge counts once; a digraph sums the whole matrix. `addVertex` adds a 0 column to every row plus a new row; `removeVertex` erases row v and column v. Using `vector<vector<int>>` means the compiler-generated copy constructor, assignment and destructor are correct.

### Adjacency list

An array of |V| lists; `Adj[u]` holds every vertex adjacent to u. Same digraph: Adj\[a\] = {b, c, d}, Adj\[b\] = {c}, Adj\[c\] = {d}, Adj\[d\] = {}.

- Digraph: |Adj\[v\]| = out-degree(v); total entries = **|E|**.
- Undirected: |Adj\[v\]| = degree(v); total entries = **2|E|** (each edge appears in both lists).
- Storage Θ(V + E).

```cpp
class Digraph {
    int n;
    vector<vector<int>> adj;                 // adj[u] = out-neighbours of u
    bool addEdge(int from, int to) { adj[from].push_back(to); return true; }
    bool hasEdge(int from, int to) const {
        return find(adj[from].begin(), adj[from].end(), to) != adj[from].end();
    }
    int outDegree(int v) const { return adj[v].size(); }
};
```

### Matrix vs list (Final practice Q1 and Q4)

|  | Adjacency matrix | Adjacency list |
| --- | --- | --- |
| Space | Θ(V²) | Θ(V + E) |
| Is (u, v) an edge? | **O(1)** | O(deg(u)), up to O(V) |
| List all neighbours of u | O(V) (scan the row) | O(deg(u)), up to O(V) |
| Insert edge (u, v) | **O(1)** | O(1) append; O(deg(u)) if the list is kept sorted or checked for duplicates |
| Out-degree | O(V) | O(1) (list size) |
| In-degree | O(V) (scan column) | O(V + E) (scan all lists) |
| Best for | **Dense** graphs, frequent edge lookups | **Sparse** graphs |

The instructor's answer key writes the list column simply as **N** for all three operations (worst case), and the matrix as 1, N, 1.

**Q4 (V = 100, E = 120, undirected):** matrix needs V² = **10,000** cells; list stores 2E = **240** entries plus 100 list heads. Choose the **list**: the graph is sparse and the matrix wastes memory.

### Breadth-first search (BFS)

Visit the start vertex, then all its neighbours, then their unvisited neighbours, level by level, using a **queue**.

```cpp
vector<int> bfs(const Graph& g, int start) {
    vector<int> order;
    vector<bool> visited(g.numVertices(), false);
    queue<int> q;
    visited[start] = true;            // mark when ENQUEUED
    q.push(start);
    while (!q.empty()) {
        int v = q.front(); q.pop();
        order.push_back(v);           // visit
        for (int w : g.neighbors(v))
            if (!visited[w]) { visited[w] = true; q.push(w); }
    }
    return order;
}
```

Final practice Q5 answers:

1. Data structure: a **queue**.
2. Time: **O(V + E)** with adjacency lists (O(V²) with a matrix, since finding neighbours scans a whole row).
3. Why mark visited on enqueue: so a vertex reachable from several others is **not enqueued twice**; each vertex is processed once.
4. BFS on a tree vs a graph:

|  | Tree | Graph |
| --- | --- | --- |
| Visited set | Not needed: no cycles, one path to each node | **Essential**: cycles and multiple paths would cause repeats or infinite loops |
| Start | The root | You choose a source vertex |
| Time | O(n) | O(V + E) |
| Output | Level-order traversal | A **BFS tree** rooted at the source; vertices unreachable from the source are never visited |

**Trace format** (as on the practice sheet): after each dequeue, write Visited { … } and Queue { … }, enqueuing neighbours in the order given (usually alphabetical or as drawn left to right). Example from the practice sheet: Visited {A}, Queue {B, G, C} → Visited {A, B}, Queue {G, C, D, F} → Visited {A, B, G}, Queue {C, D, F, N} → … → Visited {A, B, G, C, D, F, N, X, W, R}, Queue { }.

Depth-first search (DFS) was named in the course overview, but the lecture covered only BFS. If DFS appears: it goes as deep as possible first, using a **stack** (or recursion), also O(V + E).

### Practice Q2 — check this answer

"Smallest number of edges that guarantees a simple undirected graph on 8 vertices is connected." The answer key gives **7** (n − 1), which is the minimum a connected graph *can* have. It does not *guarantee* connectivity: 7 edges can form a triangle plus disconnected pieces. The number that guarantees it is **C(7, 2) + 1 = 22**, because a complete K₇ plus one isolated vertex has 21 edges and is still disconnected. Ask the instructor which reading the exam wants.

**What the lecture says:** in the graph video the instructor states that “the minimum number of edges that guarantees the graph will be connected is n − 1”, and that a connected graph has between n − 1 (a tree) and n(n − 1)/2 (complete) edges. So the answer she expects is almost certainly **7**. If you have room, add one line noting that n − 1 edges are needed for connectivity but don't guarantee it on their own.

### More from the graph lecture

**Defaults:** if a question doesn't say directed or undirected, assume a **simple undirected** graph. A graph is written as two sets, e.g. V = {a, b, c, d, e} and E = {(a,b), (a,c), (a,d), (b,e), (c,d), (c,e), (d,e)} — 5 vertices, 7 edges. In an undirected graph you list each edge once, and it counts both ways. In a digraph each listed edge is one direction only: E = {(X,Y), (Y,X), (Z,Y)} has Y adjacent to Z but not Z adjacent to Y.

```graph
edges: a-b a-c a-d b-e c-d c-e d-e
pos: a 0 0, b 1.5 0, c 0.75 0.8, d 0 1.6, e 1.5 1.6
hledges: a-b b-e e-d d-a
title: V = {a, b, c, d, e}, 7 edges; highlighted: simple cycle abeda
```

**Path examples from the slides** (graph above): abedc is a path; abedce is a path; cdeb is a path; acde is a path; cdec is a closed path (a cycle). bca is **not** a path (no b–c edge), and neither is abec. For cycles: abeda is a simple cycle; abeceda is a cycle but not simple; abedc is not a cycle.

**Connectivity examples:** in a connected graph, 1 can reach 4 through 1–2–3–4 even with no direct edge. If even one vertex can't be reached from another, the graph is disconnected.

**Degree examples from the slides** (undirected: A degree 2 with neighbours B and D; C degree 3; F degree 0 with an empty adjacency list). Directed: A has out-degree 2, in-degree 0; D has out-degree 1, in-degree 2; C has in-degree 1. Neighbours (adjacency) in a digraph follow **out**-edges: “D can see E”.

**Edge-count range:** a simple undirected graph has 0 edges (completely disconnected) up to n(n − 1)/2 (complete). A connected one has between n − 1 (a tree) and n(n − 1)/2. So m ranges from O(n) to O(n²). Sparse vs dense depends on the edges, not the vertices: m = 2n + 1, 3n or 5n is still sparse (O(n)).

**Reading an adjacency matrix:**

- All zeros on the diagonal → no self-loops.
- Undirected → symmetric (A\[i\]\[j\] = A\[j\]\[i\]); number of edges = (number of 1s) / 2. Directed → number of edges = number of 1s.
- Row i lists i's out-neighbours (out-degree = row sum); column i gives the in-degree.
- Space is always n², sparse or dense; sparse just means mostly zeros.
- **Weighted graphs:** store the weight instead of 1, and **∞ (infinity)** where there is no edge, because 0 would mean “cost 0”.

Weighted undirected example from the slides (edges A–B 6, A–C 7, A–D 5, B–C 4, C–D 3). The diagonal is 0 and a missing edge is ∞:

```graph
edges: A-B:6 A-C:7 A-D:5 B-C:4 C-D:3
pos: A 0 0, B 1.6 0, C 1.6 1.3, D 0 1.3
title: no B–D edge → ∞ in the matrix
```

| from \\ to | A | B | C | D |
| --- | --- | --- | --- | --- |
| A | 0 | 6 | 7 | 5 |
| B | 6 | 0 | 4 | ∞ |
| C | 7 | 4 | 0 | 3 |
| D | 5 | ∞ | 3 | 0 |

The directed version of the same picture is not symmetric (e.g. C → A costs 2 while A → C costs 7, and B → A is ∞).

**Adjacency list details:** an array or vector of size n, where entry i holds either the head of a linked list or a `vector<int>` of i's neighbours. Each inner vector's size is that vertex's (out-)degree and can range from 0 to n − 1. Checking edge (A, D) means jumping to A in O(1), then searching A's list: O(deg A), worst case O(n). Storage O(n + m): O(n) when sparse, O(n²) when dense.

**BFS example from the lecture** (source 2). Adjacency: 2: 8, 1, 4 · 8: 2, 0, 9 · 1: 3, 7, 9, 2 · 4: 2, 3 · 0: 8 · 9: 8, 1 · 3: 4, 5, 1 · 7: 1, 6 · 5: 3 · 6: 7.

```graph
edges: 2-8 2-1 2-4 8-0 8-9 1-3 1-7 1-9 4-3 3-5 7-6
pos: 2 2 0, 8 0.6 1, 1 2 1, 4 3.4 1, 0 0 2, 9 1.2 2, 7 2.2 2, 3 3.2 2, 6 2.2 3, 5 3.2 3
hl: 2
labels: 2=1 8=2 1=3 4=4 0=5 9=6 3=7 7=8 5=9 6=10
hledges: 2-8 2-1 2-4 8-0 8-9 1-3 1-7 3-5 7-6
title: BFS from 2: badge = visit order; highlighted edges = BFS tree
```

| Dequeue | Newly enqueued (marked visited) | Queue afterwards |
| --- | --- | --- |
| start | 2 | {2} |
| 2 | 8, 1, 4 | {8, 1, 4} |
| 8 | 0, 9 (2 already visited) | {1, 4, 0, 9} |
| 1 | 3, 7 (9 and 2 already visited) | {4, 0, 9, 3, 7} |
| 4 | none | {0, 9, 3, 7} |
| 0 | none | {9, 3, 7} |
| 9 | none | {3, 7} |
| 3 | 5 | {7, 5} |
| 7 | 6 | {5, 6} |
| 5, 6 | none | { } |

Visit order: **2, 8, 1, 4, 0, 9, 3, 7, 5, 6**. BFS tree: 2 → 8, 1, 4; 8 → 0, 9; 1 → 3, 7; 3 → 5; 7 → 6. The BFS tree gives the **shortest path (fewest edges)** from the source to every other vertex.

For more graph algorithms the lecture points to chapter 9 of the textbook (Weiss).

## Practice questions: answer key

Every practice question has an answer below, including the ones the instructor left unsolved (marked *new*). Full working is in the topic sections above.

### Final practice

| Q | Answer |
| --- | --- |
| Tree Q1 | Depth = edges from root down to the node; height = edges on the longest path from the node down to a leaf |
| Tree Q2 | Perfect tree of height h: nodes 2^(h+1) − 1, leaves 2^h, internal 2^h − 1 |
| Tree Q3 | 63 nodes → h = 5; depth 5 has 32 nodes |
| Tree Q4 | Every perfect tree is full; a full tree is not always perfect (leaves can sit at different depths) |
| Tree Q9 | Min height ≈ log₂ n (⌊log₂ n⌋, perfect/complete); max height n − 1 (skewed) |
| Tree Q10 | height(v) = −1 if null, else 1 + max(height(left), height(right)); O(n) |
| Tree Q11 | Preorder = inorder → no node has a left child → right-skewed |
| Tree Q12 *new* | Height 3; depth(13) = 3; after deleting 10 then 15 (predecessor rule), preorder **13 8 6 12 11 20 17 16 25** (see the BST section and its picture) |
| Tree Q6 (BFS) | Write Visited/Queue after every dequeue; final order A, B, G, C, D, F, N, X, W, R |
| Heap Q1 *new* | After inserts \[20, 15, 18, 3, 7, 9, 12\]; deleteMax → 20, \[18, 15, 12, 3, 7, 9\]; deleteMax → 18, \[15, 9, 12, 3, 7\] |
| Heap Q2 | Shift-up compares only child vs parent (1); shift-down compares the two children, then the larger with the node (2) |
| Heap Q3 *new* | (a) \[45, 40, 30, 15, 25, 9, 12\]; (b) \[30, 25, 12, 15, 20, 9, 10\] |
| Graph Q1 | Matrix: edge test O(1), neighbours O(V), insert O(1). List: O(deg) / O(deg) / O(1)–O(deg), all ≤ O(V) |
| Graph Q2 | 7 (n − 1) — the answer key and the lecture both say this; a strict "guarantee" reading would give 22 (see the Graphs section) |
| Graph Q3 | Out-degree = sum of row v; in-degree = sum of column v; O(V) each |
| Graph Q4 | Matrix 10,000 cells; list 240 entries + 100 heads; choose the list (sparse) |
| Graph Q5 | Queue; O(V + E); mark on enqueue to avoid duplicates; tree vs graph differences in the table above |

### Midterm 2 practice (older material, still fair game)

| Q | Answer |
| --- | --- |
| Vector Q1 | (size=5, capacity=8): 3 6 9 12 15 → (size=6, capacity=8): 6 7 9 12 15 21 |
| Vector Q2 | Remove-in-loop skips elements → (size=5, capacity=8): 5 5 8 8 1 |
| Stack/Queue Q2 | 20 50 30 / 40 4 1 / 30 10 5 |
| Stack/Queue Q3 | 3 0 5 / 40 1 1 |
| Circular list Q4 | 6 8 5 2 / 6 2 4 / 8 5 2 6 9 / 5 2 6 / 5 6 |
| Doubly list Q5 | 12 6 2 4 8 10 / 4 2 8 / 12 6 2 99 4 8 10 / 10 8 4 99 6 12 / 0 1 6 |
| Part 2 Q1 | insertBefore: special-case p == head, else walk to the predecessor |
| Part 2 Q2 | Union: copy L1, then append each L2 element not already contained |
| Part 3 Q1 | node->next = temp->next; node->prev = temp; temp->next->prev = node; temp->next = node |
| Part 3 Q2 | temp = head->next; delete head; head = temp (or the temp = head variant) |

### Extra self-test on topics the practice sheets skip

1. What does `Fact(4)` push onto the stack, and in what order do the returns happen? → Frames Fact(4), Fact(3), Fact(2), Fact(1); returns 1, 2, 6, 24.
2. Complexity of `for (i = 1; i < n; i *= 3) for (j = 0; j < n; j++) x++;` → O(n log n).
3. Complexity of `for (i = 0; i < n; i++) for (j = i; j < n; j++) x++;` → n + (n−1) + … + 1 = n(n+1)/2 → O(n²).
4. Is \[50, 30, 40, 35, 10, 45\] a max-heap? → No, twice over: 35 (index 3) beats its parent 30 (index 1), and 45 (index 5) beats its parent 40 (index 2).
5. Is a heap's array sorted? → No; only parent ≥ children holds.
6. Why is pop\_back O(n) on a singly linked list but O(1) on a doubly linked list? → Singly must walk from the head to find the node before the tail; doubly uses `tail->prev`.
7. Inorder of a BST built from 50, 30, 70, 20, 40, 60, 80? → 20 30 40 50 60 70 80 (always sorted).
8. Undirected graph with 6 vertices whose degrees are 3, 3, 2, 2, 1, 1. How many edges? → Sum = 12 = 2m → m = 6.

## One-page cheat sheet

The night-before summary: every structure's costs in one table, then the formulas and traps most likely to cost marks.

### Complexity of every structure

| Structure | Access / search | Insert | Delete | Notes |
| --- | --- | --- | --- | --- |
| Vector (array list) | \[i\] O(1); search O(n) | push\_back O(1) amortised; insert\_at O(n) | pop\_back O(1); remove\_at O(n) | Capacity doubles 0→1→2→4→8 |
| Singly linked list (head+tail) | at(i) O(n); search O(n) | front O(1), back O(1), middle O(n) | front O(1), **back O(n)** | Never move head to traverse |
| Doubly linked list | O(n) | ends O(1); insert\_between O(1) | ends O(1); remove(node) O(1) | Two pointers per node |
| Circular list (tail only) | O(n) | add\_First/add\_Last O(1) | remove\_First O(1), remove\_Last O(n) | head = tail->next; rotate: tail = tail->next |
| Stack (linked) | top O(1) | push O(1) | pop O(1) | LIFO; top = first node |
| Queue (linked) | front/back O(1) | enqueue at back O(1) | dequeue at front O(1) | FIFO |
| Binary tree traversal | — | — | — | Pre/in/post/level order all O(n) |
| BST | search O(h) | O(h) | O(h) | h = log n balanced, n − 1 skewed → worst O(n) |
| Max-heap | max O(1) | O(log n) | extractMax O(log n) | Complete tree in an array |
| Graph: adjacency matrix | edge test O(1) | add edge O(1) | remove edge O(1) | Θ(V²) space; neighbours O(V) |
| Graph: adjacency list | edge test O(deg) | add edge O(1) | remove edge O(deg) | Θ(V + E) space |
| BFS | — | — | — | Queue; O(V + E) list, O(V²) matrix |

### Formulas

| What | Formula |
| --- | --- |
| Tree edges | n − 1 |
| Nodes at level d (max) | 2^d |
| Perfect tree, height h | 2^(h+1) − 1 nodes; 2^h leaves; 2^h − 1 internal |
| Height from n nodes | min ⌊log₂ n⌋; max n − 1 |
| Array tree / heap (0-based) | left 2i+1, right 2i+2, parent (i−1)/2; leaves from ⌊n/2⌋ |
| Complete graph | n(n−1)/2 undirected; n(n−1) directed |
| Degree sum | 2E undirected; in-degrees and out-degrees each sum to E directed (E = number of edges) |
| Adjacency list entries | E directed; 2E undirected |
| 1 + 2 + … + n | n(n+1)/2 |

### Big-O ladder

O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(n³) < O(2^n) < O(n!)

Loop patterns: `i++` → n; `i *= 2` or `i /= 2` → log n; nested → multiply; consecutive → add, keep the biggest.

### Traps that cost marks

- **Depth** is measured from the root down; **height** from the node down to its deepest leaf. Leaves have height 0; the root has depth 0.
- **Full** = 0 or 2 children. **Perfect** = full + all leaves on one level. **Complete** = filled left to right with no gaps.
- BST delete with two children: use the **in-order predecessor** (max of left subtree), as the lecture does, and name the rule.
- Heap insert → shift-up; deleteMax → move the last element to the root, then shift-down with the **larger** child.
- Check whether a heap question numbers positions from 0 or from 1.
- Linked-list pointer surgery: set the **new node's** pointers first, then redirect the old nodes.
- Copy assignment needs the `this != &other` guard, `clear()`, then deep copy, then `return *this`.
- A vector's `clear()` keeps the capacity; `remove_at` inside a forward loop skips the next element.
- BFS marks vertices visited when they are **enqueued**, not when dequeued.
- Booleans print as 1 / 0 with `cout` unless `boolalpha` is set.
