/**
 * Complete hand-written DSA Course (Basic -> Intermediate -> Advanced)
 * 6 chapters with Big-O comparison tables, ASCII diagrams, verified Python code + output,
 * YouTube references, and original gate test questions.
 */

export const DSA_CURRICULUM = [
  {
    levelName: 'Basic',
    levelOrder: 1,
    levelDescription: 'Big-O complexity, arrays, two pointers, sliding windows, linked lists, stacks, and queues.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Big-O Complexity, Arrays & Two Pointers',
        topic: 'DSA Arrays & Complexity',
        summary: 'Analyze time/space complexity and solve subarray and sorted-array problems in O(n) using two pointers and sliding windows.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Big-O Notation in 10 Minutes',
            channel: 'NeetCode',
            url: 'https://www.youtube.com/watch?v=BgLTDT03QtU',
            duration: '12 min'
          }
        ],
        notesMarkdown: `# Big-O Complexity, Arrays & Two Pointers

## 1. Asymptotic Analysis & Two-Pointer Technique

### Definition
**Big-O notation** describes how an algorithm's runtime or memory grows as input size \`n\` grows, and the **two-pointer technique** uses two indices moving through an array to reduce O(n^2) nested loops to O(n).

### Detailed Theory: What, Why & How It Works
- **Why it matters:** An O(n^2) loop over \`n = 100,000\` elements performs 10 billion operations (~10+ seconds), whereas an O(n) two-pointer scan finishes in milliseconds.

| Big-O | Name | Typical Pattern | \`n = 10,000\` Ops |
| --- | --- | --- | --- |
| \`O(1)\` | Constant | Array index \`arr[i]\`, hash lookup | 1 |
| \`O(log n)\` | Logarithmic | Binary search | ~14 |
| \`O(n)\` | Linear | Single scan, two pointers, sliding window | 10,000 |
| \`O(n log n)\` | Linearithmic | Merge sort, Timsort | ~133,000 |
| \`O(n^2)\` | Quadratic | Nested pair loops | 100,000,000 |

- **How Two Pointers work on a sorted array (Pair Sum):**

\`\`\`diagram
Sorted: [ 2,   5,   8,  11,  15 ]   Target = 16
          ^                   ^
         left               right   -> 2 + 15 = 17 > 16  => move right--
          ^             ^
         left         right         -> 2 + 11 = 13 < 16  => move left++
               ^        ^
              left    right         -> 5 + 11 = 16 == 16 => FOUND!
\`\`\`

### Real-Life Example
Looking up a word in a paper dictionary by opening the middle and discarding half each time is **O(log n)** binary search, whereas flipping page 1, 2, 3... one by one is **O(n)** linear search.

### Syntax
\`\`\`python
left, right = 0, len(nums) - 1
while left < right:
    total = nums[left] + nums[right]
    if total == target:
        break
    elif total < target:
        left += 1
    else:
        right -= 1
\`\`\`

### Sample Program & Output
\`\`\`python
def two_sum_sorted(nums, target):
    left, right = 0, len(nums) - 1
    while left < right:
        current = nums[left] + nums[right]
        if current == target:
            return (left, right)
        if current < target:
            left += 1
        else:
            right -= 1
    return None

def max_window_sum(nums, k):
    window = sum(nums[:k])
    best = window
    for i in range(k, len(nums)):
        window += nums[i] - nums[i - k]
        if window > best:
            best = window
    return best

print("Pair indices:", two_sum_sorted([2, 5, 8, 11, 15], 16))
print("Max 3-window sum:", max_window_sum([4, 2, 7, 1, 9, 3], 3))
\`\`\`

**Output:**
\`\`\`output
Pair indices: (1, 3)
Max 3-window sum: 17
\`\`\`

### Line-by-Line Explanation
- **Lines 1–11:** Places \`left\` at start and \`right\` at end; shrinks the range by 1 each step, guaranteeing O(n) time and O(1) extra space.
- **Lines 13–20:** Sliding window adds the incoming element \`nums[i]\` and subtracts the outgoing \`nums[i - k]\`, avoiding recomputing the whole window sum.
- **Lines 22–23:** Finds indices \`(1, 3)\` (\`5 + 11 = 16\`) and max 3-element window \`[7, 1, 9]\` (\`17\`).

### Key Points to Remember
- Drop constant factors and lower-order terms in Big-O: \`3n + 50\` is \`O(n)\`.
- Two pointers require either **sorted order** (pair sum) or a **monotonic property** (sliding window with non-negative numbers).
- Always check empty/single-element edge cases (\`len(nums) < k\`).

### Common Mistakes
- **Using sliding window directly with negative numbers for variable-length target sum:** Shrinking the window does not monotonically reduce the sum; use prefix sums + hash map instead.
- **Forgetting \`left < right\` vs \`left <= right\`:** Using \`<=\` in pair sum can reuse the same element twice.

### Interview Questions & Answers
- **Q1: Why is array access \`arr[i]\` O(1) while inserting at index 0 is O(n)?**
  **Answer:** Contiguous memory lets the CPU compute \`base + i * element_size\` directly in O(1), whereas inserting at index 0 requires shifting all \`n\` existing elements one slot right.
- **Q2: When does Binary Search work?**
  **Answer:** Whenever the search space is sorted or satisfies a monotonic true/false predicate (e.g., "can we ship all packages within D days at capacity C?").

### Practice Problems

**Problem 1:** Check if \`"racecar"\` is a palindrome in O(n) time and O(1) extra space using two pointers.

<details>
<summary>Show Hint</summary>
Compare \`s[left]\` and \`s[right]\`, advancing \`left += 1\` and \`right -= 1\` while \`left < right\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
def is_palindrome(s):
    left, right = 0, len(s) - 1
    while left < right:
        if s[left] != s[right]:
            return False
        left += 1
        right -= 1
    return True

print("racecar:", is_palindrome("racecar"))
print("python:", is_palindrome("python"))
\`\`\`

**Output:**
\`\`\`output
racecar: True
python: False
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'What is the time complexity of finding a pair summing to target in a sorted array using two pointers?',
            options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
            correctOptionIndex: 2,
            explanation: 'Each step moves either left or right inward, visiting at most n elements.'
          },
          {
            prompt: 'Which complexity grows fastest as n becomes very large?',
            options: ['O(n log n)', 'O(n)', 'O(n^2)', 'O(log n)'],
            correctOptionIndex: 2,
            explanation: 'Quadratic O(n^2) dominates O(n log n), O(n), and O(log n) for large n.'
          },
          {
            prompt: 'What is the time complexity of inserting an element at the beginning of a dynamic array?',
            options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
            correctOptionIndex: 2,
            explanation: 'All n existing elements must shift one position right.'
          },
          {
            prompt: 'How does a fixed-size sliding window update its sum when shifting right by 1?',
            options: ['Re-sums all k elements', 'Adds new right element and subtracts outgoing left element in O(1)', 'Sorts the window', 'Uses recursion'],
            correctOptionIndex: 1,
            explanation: 'Subtracting nums[i - k] and adding nums[i] updates the sum in O(1).'
          },
          {
            prompt: 'What is the time complexity of Binary Search on a sorted array of n elements?',
            options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
            correctOptionIndex: 1,
            explanation: 'Binary search halves the remaining search interval on every comparison.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Linked Lists, Stacks & Queues',
        topic: 'Linked Lists, Stacks & Queues',
        summary: 'Master pointer manipulation, LIFO stacks, FIFO queues, monotonic stacks, and fast/slow pointers.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Stacks, Queues, and Linked Lists Visualized',
            channel: 'Abdul Bari',
            url: 'https://www.youtube.com/watch?v=wjI1WNcIntg',
            duration: '20 min'
          }
        ],
        notesMarkdown: `# Linked Lists, Stacks & Queues

## 1. Linear Pointer & Order-Restricted Structures

### Definition
A **Linked List** chains nodes via \`next\` pointers, a **Stack** enforces **LIFO** (Last-In, First-Out) access, and a **Queue** enforces **FIFO** (First-In, First-Out) access.

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
Linked List:   [10 | *] ---> [20 | *] ---> [30 | None]
Stack (LIFO):  push/pop at TOP only  -->  [Bottom: A, B, C :Top]
Queue (FIFO):  enqueue at REAR, dequeue at FRONT  -->  Front [A, B, C] Rear
\`\`\`

| Structure | Insert Head / Push | Remove Head / Pop | Random Index | Classic Use Case |
| --- | --- | --- | --- | --- |
| **Singly Linked List** | O(1) | O(1) | O(n) | LRU cache (doubly), pointer surgery |
| **Stack** | O(1) | O(1) | N/A | Parentheses matching, undo, call stack |
| **Queue (\`deque\`)** | O(1) | O(1) | N/A | BFS traversal, task scheduling |

### Real-Life Example
- **Stack:** A stack of cafeteria trays—you pick up the **top** tray placed last.
- **Queue:** A ticket counter line—the person who arrived **first** is served first.

### Syntax
\`\`\`python
from collections import deque

stack = []
stack.append(x)
top = stack.pop()

queue = deque()
queue.append(x)
front = queue.popleft()
\`\`\`

### Sample Program & Output
\`\`\`python
class Node:
    def __init__(self, val, nxt=None):
        self.val = val
        self.next = nxt

def reverse_list(head):
    prev, curr = None, head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev

def is_balanced(expr):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in expr:
        if ch in '([{':
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return len(stack) == 0

head = Node(1, Node(2, Node(3)))
rev = reverse_list(head)
vals = []
while rev:
    vals.append(rev.val)
    rev = rev.next

print("Reversed list:", vals)
print("Balanced ([{}]):", is_balanced("([{}])"))
print("Balanced ([)]:", is_balanced("([)]"))
\`\`\`

**Output:**
\`\`\`output
Reversed list: [3, 2, 1]
Balanced ([{}]): True
Balanced ([)]: False
\`\`\`

### Line-by-Line Explanation
- **Lines 6–13:** Reverses a singly linked list in-place in O(n) time and O(1) space using three pointers (\`prev\`, \`curr\`, \`nxt\`).
- **Lines 15–24:** Uses a stack to match every closing bracket against the most recent opening bracket.
- **Lines 26–35:** Reverses \`1 -> 2 -> 3\` into \`[3, 2, 1]\` and tests valid vs invalid bracket strings.

### Key Points to Remember
- In Python, use \`collections.deque\` for queues (\`popleft()\` is O(1)); \`list.pop(0)\` is O(n)!
- A **dummy head node** simplifies linked-list insertions and deletions at the head.
- Floyd's **fast & slow pointers** detect cycles in O(n) time and O(1) space.

### Common Mistakes
- **Losing the rest of the list during reversal:** Always save \`nxt = curr.next\` *before* overwriting \`curr.next = prev\`.
- **Popping from an empty stack:** Always verify \`if not stack:\` before calling \`stack.pop()\`.

### Interview Questions & Answers
- **Q1: How do you detect a cycle in a linked list using O(1) space?**
  **Answer:** Move \`slow\` by 1 step and \`fast\` by 2 steps. If a cycle exists, \`fast\` will eventually lap and meet \`slow\`; otherwise \`fast\` reaches \`None\`.
- **Q2: How can you implement a Queue using two Stacks?**
  **Answer:** Push incoming items to \`in_stack\`. On dequeue, if \`out_stack\` is empty, pop everything from \`in_stack\` into \`out_stack\`, then pop from \`out_stack\`—giving amortized O(1) per operation.

### Practice Problems

**Problem 1:** Evaluate Reverse Polish Notation \`["2", "3", "+", "4", "*"]\` using a stack.

<details>
<summary>Show Hint</summary>
Push numbers onto a stack; when you see \`+\` or \`*\`, pop two operands, compute, and push the result back.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
def eval_rpn(tokens):
    stack = []
    for tok in tokens:
        if tok == '+':
            b, a = stack.pop(), stack.pop()
            stack.append(a + b)
        elif tok == '*':
            b, a = stack.pop(), stack.pop()
            stack.append(a * b)
        else:
            stack.append(int(tok))
    return stack[0]

print("RPN result:", eval_rpn(["2", "3", "+", "4", "*"]))
\`\`\`

**Output:**
\`\`\`output
RPN result: 20
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which ordering policy does a Stack follow?',
            options: ['FIFO', 'LIFO', 'Random', 'Priority-only'],
            correctOptionIndex: 1,
            explanation: 'A stack removes the most recently inserted element first (Last-In, First-Out).'
          },
          {
            prompt: 'What is the time complexity of list.pop(0) vs collections.deque.popleft() in Python?',
            options: ['Both O(1)', 'O(n) vs O(1)', 'O(1) vs O(n)', 'Both O(log n)'],
            correctOptionIndex: 1,
            explanation: 'list.pop(0) shifts all remaining items in O(n); deque.popleft() is O(1).'
          },
          {
            prompt: 'What is the extra space complexity of Floyd fast/slow cycle detection in a linked list?',
            options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
            correctOptionIndex: 0,
            explanation: 'Only two pointer variables (slow and fast) are stored: O(1) space.'
          },
          {
            prompt: 'Which data structure is ideal for checking balanced parentheses like "({[]})"?',
            options: ['Queue', 'Stack', 'Min-Heap', 'Binary Search Tree'],
            correctOptionIndex: 1,
            explanation: 'The innermost opening bracket must close first (LIFO -> Stack).'
          },
          {
            prompt: 'What is the time complexity to reverse a singly linked list of n nodes in place?',
            options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
            correctOptionIndex: 2,
            explanation: 'Each node pointer is visited and flipped once in O(n) time.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Intermediate',
    levelOrder: 2,
    levelDescription: 'Binary trees, BSTs, DFS/BFS traversals, hashing, heaps, and priority queues.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Trees, Traversals & Binary Search Trees',
        topic: 'Trees & BST',
        summary: 'Master Preorder, Inorder, Postorder, Level-Order BFS, tree height, and Binary Search Tree invariants.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Binary Trees & BST Traversals Explained',
            channel: 'Striver (take U forward)',
            url: 'https://www.youtube.com/watch?v=_ANrF3FJm7I',
            duration: '24 min'
          }
        ],
        notesMarkdown: `# Trees, Traversals & Binary Search Trees

## 1. Tree Traversals & BST Property

### Definition
A **Binary Tree** is a hierarchical structure where each node has at most two children (\`left\` and \`right\`), and a **Binary Search Tree (BST)** enforces the ordering invariant \`left subtree < node < right subtree\` for every node.

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
          8
        /   \\
       3     10
      / \\      \\
     1   6      14
\`\`\`

| Traversal | Order | Key Property |
| --- | --- | --- |
| **Inorder** | Left -> Root -> Right | Produces **sorted** output on a BST (\`1, 3, 6, 8, 10, 14\`) |
| **Preorder** | Root -> Left -> Right | Useful for serializing/cloning tree structure |
| **Postorder** | Left -> Right -> Root | Useful for bottom-up height, deleting nodes |
| **Level-Order (BFS)** | Level by level via Queue | Finds shortest path in unweighted trees |

- **Balanced vs Skewed BST:** A balanced BST (height \`O(log n)\`) supports search/insert in \`O(log n)\`; inserting already-sorted keys into an unbalanced BST creates a chain of height \`O(n)\`.

### Real-Life Example
Your computer's **folder hierarchy** (\`/home -> /projects -> /skillnavix\`) is a tree, and database **B-Trees** generalize BSTs so millions of records can be searched in a handful of disk reads.

### Syntax
\`\`\`python
def inorder(root, out):
    if not root:
        return
    inorder(root.left, out)
    out.append(root.val)
    inorder(root.right, out)
\`\`\`

### Sample Program & Output
\`\`\`python
from collections import deque

class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def bst_insert(root, val):
    if not root:
        return TreeNode(val)
    if val < root.val:
        root.left = bst_insert(root.left, val)
    elif val > root.val:
        root.right = bst_insert(root.right, val)
    return root

def inorder(root):
    return inorder(root.left) + [root.val] + inorder(root.right) if root else []

def level_order(root):
    q, levels = deque([root]), []
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left: q.append(node.left)
            if node.right: q.append(node.right)
        levels.append(level)
    return levels

root = None
for v in [8, 3, 10, 1, 6, 14]:
    root = bst_insert(root, v)

print("Inorder (sorted):", inorder(root))
print("Level order:", level_order(root))
\`\`\`

**Output:**
\`\`\`output
Inorder (sorted): [1, 3, 6, 8, 10, 14]
Level order: [[8], [3, 10], [1, 6, 14]]
\`\`\`

### Line-by-Line Explanation
- **Lines 9–16:** Recursively inserts each key into its BST position in O(h) time.
- **Lines 18–19:** Inorder DFS returns all BST values in strictly ascending sorted order.
- **Lines 21–31:** Level-order BFS uses a \`deque\` and captures each depth level by looping \`len(q)\` times.

### Key Points to Remember
- Validate a BST using \`(low, high)\` bounds passed down—checking only \`left.val < root.val < right.val\` is **not** enough!
- Height of a single-node tree is \`1\` (by node count) or \`0\` (by edge count)—clarify the convention in interviews.

### Common Mistakes
- **Validating BST only against immediate children:** Fails when a deep node in the left subtree exceeds the root!
- **Forgetting the \`if not root:\` base case:** Causes \`AttributeError: 'NoneType' object has no attribute 'left'\`.

### Interview Questions & Answers
- **Q1: Why does Inorder traversal of a BST yield sorted values?**
  **Answer:** By the BST invariant, every key in the left subtree is smaller than the root and every key in the right subtree is larger; visiting Left -> Root -> Right naturally visits keys in ascending order.
- **Q2: What is the worst-case search complexity of an unbalanced BST?**
  **Answer:** \`O(n)\` when the tree degenerates into a linked list; self-balancing trees (AVL, Red-Black) guarantee \`O(log n)\`.

### Practice Problems

**Problem 1:** Compute the maximum depth (node count) of the BST built from \`[8, 3, 10, 1, 6, 14]\`.

<details>
<summary>Show Hint</summary>
Use postorder recursion: \`1 + max(depth(node.left), depth(node.right))\`, returning \`0\` for \`None\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def max_depth(node):
    if not node:
        return 0
    return 1 + max(max_depth(node.left), max_depth(node.right))

tree = TreeNode(8, TreeNode(3, TreeNode(1), TreeNode(6)), TreeNode(10, None, TreeNode(14)))
print("Max depth:", max_depth(tree))
\`\`\`

**Output:**
\`\`\`output
Max depth: 3
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which traversal of a Binary Search Tree outputs keys in ascending sorted order?',
            options: ['Preorder', 'Inorder', 'Postorder', 'Level-order'],
            correctOptionIndex: 1,
            explanation: 'Inorder (Left -> Root -> Right) visits BST keys in ascending order.'
          },
          {
            prompt: 'Which auxiliary structure is used for iterative Level-Order (BFS) tree traversal?',
            options: ['Stack', 'Queue', 'Hash Table', 'Max-Heap'],
            correctOptionIndex: 1,
            explanation: 'A FIFO queue visits nodes level by level.'
          },
          {
            prompt: 'What is the worst-case search time complexity in an unbalanced BST of n nodes?',
            options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
            correctOptionIndex: 2,
            explanation: 'A skewed BST has height n, degrading search to O(n).'
          },
          {
            prompt: 'To correctly validate a BST, what must be checked at each node?',
            options: ['Only immediate left/right children', 'Value lies strictly within inherited (min, max) bounds', 'Tree has even number of nodes', 'Root is the median'],
            correctOptionIndex: 1,
            explanation: 'Every node in a subtree must satisfy the ancestor bounds, not just its direct parent.'
          },
          {
            prompt: 'In which traversal is the root visited LAST?',
            options: ['Preorder', 'Inorder', 'Postorder', 'BFS'],
            correctOptionIndex: 2,
            explanation: 'Postorder visits Left -> Right -> Root.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Hashing, Heaps & Priority Queues',
        topic: 'Hashing & Heaps',
        summary: 'Solve frequency/anagram/Two-Sum problems in O(n) with hash maps and Top-K problems in O(n log k) with heaps.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Heaps & Priority Queues Complete Guide',
            channel: 'NeetCode',
            url: 'https://www.youtube.com/watch?v=t0Cq6tVNRBA',
            duration: '15 min'
          }
        ],
        notesMarkdown: `# Hashing, Heaps & Priority Queues

## 1. Hash Tables & Binary Heaps (Top-K Pattern)

### Definition
A **Hash Table** maps keys to bucket indices via a hash function for O(1) average lookup, while a **Binary Heap** is a complete binary tree stored in an array that exposes the minimum (or maximum) element in O(1) and updates in O(log n).

### Detailed Theory: What, Why & How It Works

| Operation | Hash Map | Binary Min-Heap | Sorted Array |
| --- | --- | --- | --- |
| Insert | O(1) avg | O(log n) | O(n) |
| Find / Lookup key | O(1) avg | O(n) | O(log n) |
| Extract Min | O(n) | O(log n) | O(1) or O(n) |
| Peek Min | O(n) | O(1) | O(1) |

- **Heap Array Indexing (0-based):** For index \`i\`, parent is \`(i - 1) // 2\`, left child is \`2*i + 1\`, right child is \`2*i + 2\`.
- **Top-K Largest Elements in O(n log k):** Maintain a **min-heap of size \`k\`**. Whenever a new element exceeds the heap's smallest element (\`heap[0]\`), replace it!

### Real-Life Example
An **hospital ER triage desk** is a Priority Queue (Heap): patients aren't always treated strictly first-come-first-served; the most critical patient (highest priority) is pulled first in O(log n).

### Syntax
\`\`\`python
import heapq

heap = []
heapq.heappush(heap, value)
smallest = heapq.heappop(heap)
\`\`\`

### Sample Program & Output
\`\`\`python
import heapq

def two_sum(nums, target):
    seen = {}
    for idx, val in enumerate(nums):
        need = target - val
        if need in seen:
            return (seen[need], idx)
        seen[val] = idx
    return None

def top_k_largest(nums, k):
    min_heap = []
    for n in nums:
        heapq.heappush(min_heap, n)
        if len(min_heap) > k:
            heapq.heappop(min_heap)
    return sorted(min_heap, reverse=True)

print("Two-Sum:", two_sum([7, 11, 2, 15], 9))
print("Top 3:", top_k_largest([12, 5, 88, 34, 91, 47], 3))
\`\`\`

**Output:**
\`\`\`output
Two-Sum: (0, 2)
Top 3: [91, 88, 47]
\`\`\`

### Line-by-Line Explanation
- **Lines 3–10:** Single-pass Hash Map Two-Sum stores \`value -> index\` so looking up \`target - val\` takes O(1) average time.
- **Lines 12–18:** Keeps a min-heap bounded to size \`k = 3\`; smaller elements are evicted automatically, leaving the 3 largest values in O(n log k) time.

### Key Points to Remember
- Python's \`heapq\` is a **min-heap**; negate numbers (\`-x\`) to simulate a max-heap.
- \`heapq.heapify(arr)\` builds a heap in **O(n)** time (faster than \`n\` pushes which take O(n log n)).
- Load factor (\`items / buckets\`) triggers hash table resizing to preserve O(1) lookups.

### Common Mistakes
- **Sorting the entire array for Top-K when \`k << n\`:** Sorting takes O(n log n) while a size-\`k\` heap takes O(n log k) and O(k) memory.
- **Using mutable lists as dictionary keys:** Lists are unhashable (\`TypeError\`); convert to \`tuple\` first.

### Interview Questions & Answers
- **Q1: Why is \`heapify()\` O(n) instead of O(n log n)?**
  **Answer:** Bottom-up sift-down does zero work on the \`n/2\` leaves, at most 1 swap on the next \`n/4\` nodes, etc. The geometric series \`sum(h / 2^(h+1))\` converges to O(n).
- **Q2: How do hash tables resolve collisions?**
  **Answer:** Either **Separate Chaining** (buckets hold linked lists/trees) or **Open Addressing** (linear/quadratic probing or double hashing inside the table array).

### Practice Problems

**Problem 1:** Group anagrams from \`["eat", "tea", "tan", "ate", "nat", "bat"]\` using a hash map keyed by sorted characters.

<details>
<summary>Show Hint</summary>
Use \`"".join(sorted(word))\` as the dictionary key and append each word to that bucket.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
from collections import defaultdict

words = ["eat", "tea", "tan", "ate", "nat", "bat"]
groups = defaultdict(list)
for w in words:
    groups["".join(sorted(w))].append(w)

print(sorted([sorted(g) for g in groups.values()]))
\`\`\`

**Output:**
\`\`\`output
[['ate', 'eat', 'tea'], ['bat'], ['nat', 'tan']]
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'What is the time complexity of building a binary heap from an unsorted array using heapify()?',
            options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
            correctOptionIndex: 2,
            explanation: 'Floyd bottom-up heapify runs in linear O(n) time.'
          },
          {
            prompt: 'In a 0-indexed array heap, what is the left child index of node i?',
            options: ['i + 1', '2 * i', '2 * i + 1', '(i - 1) // 2'],
            correctOptionIndex: 2,
            explanation: 'For 0-based heaps, children of i are at 2*i + 1 and 2*i + 2.'
          },
          {
            prompt: 'Which heap type keeps the Top-K LARGEST elements efficiently in O(n log k) time?',
            options: ['Min-heap of size k', 'Max-heap of size n', 'Queue of size k', 'Stack of size k'],
            correctOptionIndex: 0,
            explanation: 'A size-k min-heap evicts the smallest candidate in O(log k), retaining the k largest.'
          },
          {
            prompt: 'What is the average time complexity of Hash Map Two-Sum?',
            options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
            correctOptionIndex: 2,
            explanation: 'Each of the n elements does one O(1) average lookup/insert -> O(n).'
          },
          {
            prompt: 'How do you simulate a max-heap using Python heapq?',
            options: ['Pass reverse=True', 'Store negated values (-x)', 'Use set()', 'Sort after every push'],
            correctOptionIndex: 1,
            explanation: 'Negating keys turns Python min-heap into a max-heap.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Advanced',
    levelOrder: 3,
    levelDescription: 'Graph BFS/DFS, Dijkstra shortest paths, Topological Sort, Greedy, and Dynamic Programming.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Graphs, BFS/DFS & Shortest Paths (Dijkstra)',
        topic: 'Graphs & Shortest Paths',
        summary: 'Represent graphs with adjacency lists, traverse with BFS/DFS, detect cycles, and compute shortest paths with Dijkstra.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Graph Algorithms for Technical Interviews',
            channel: 'freeCodeCamp.org',
            url: 'https://www.youtube.com/watch?v=tWVWeAqZ0WU',
            duration: '35 min segment'
          }
        ],
        notesMarkdown: `# Graphs, BFS/DFS & Shortest Paths (Dijkstra)

## 1. Graph Representations, Traversals & Dijkstra's Algorithm

### Definition
A **Graph** \`G = (V, E)\` models entities (**vertices**) and connections (**edges**). **BFS** finds shortest paths in unweighted graphs, while **Dijkstra's algorithm** finds shortest paths in graphs with **non-negative** edge weights.

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
   (A) --2--> (B) --3--> (D)
    |          ^          ^
    5          1          2
    v          |          |
   (C) --------+----4-----+
\`\`\`

| Algorithm | Edge Weights | Data Structure | Time Complexity |
| --- | --- | --- | --- |
| **BFS** | Unweighted (all 1) | Queue (\`deque\`) | \`O(V + E)\` |
| **DFS** | Unweighted / structure | Recursion / Stack | \`O(V + E)\` |
| **Dijkstra** | Non-negative (\`w >= 0\`) | Min-Heap (\`heapq\`) | \`O((V + E) log V)\` |
| **Bellman-Ford** | Allows negative edges | Edge relaxation loop | \`O(V * E)\` |

### Real-Life Example
Google Maps routing intersections (vertices) connected by road travel times (non-negative weights) is powered by Dijkstra's algorithm and A* heuristics.

### Syntax
\`\`\`python
graph = {
    'A': [('B', 2), ('C', 5)],
    'B': [('D', 3)],
}
\`\`\`

### Sample Program & Output
\`\`\`python
import heapq

def dijkstra(graph, start):
    dist = {node: float('inf') for node in graph}
    dist[start] = 0
    pq = [(0, start)]

    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in graph[u]:
            nd = d + w
            if nd < dist[v]:
                dist[v] = nd
                heapq.heappush(pq, (nd, v))
    return dist

g = {
    'A': [('B', 2), ('C', 5)],
    'B': [('D', 3)],
    'C': [('B', 1), ('D', 4)],
    'D': []
}
print("Shortest distances from A:", dijkstra(g, 'A'))
\`\`\`

**Output:**
\`\`\`output
Shortest distances from A: {'A': 0, 'B': 2, 'C': 5, 'D': 5}
\`\`\`

### Line-by-Line Explanation
- **Lines 4–6:** Initializes all distances to \`inf\`, sets \`dist[start] = 0\`, and seeds the min-heap with \`(0, 'A')\`.
- **Lines 9–11:** Pops the closest unsettled node; skips stale heap entries where \`d > dist[u]\`.
- **Lines 12–16:** Relaxes every outgoing edge \`u -> v\`, updating \`dist[v]\` and pushing improved distances.

### Key Points to Remember
- Always track a \`visited\` set in BFS/DFS on cyclic graphs to prevent infinite loops.
- Adjacency lists use \`O(V + E)\` space (best for sparse graphs); adjacency matrices use \`O(V^2)\`.
- **Topological Sort** (Kahn's BFS with in-degrees) orders tasks in a **DAG** (Directed Acyclic Graph).

### Common Mistakes
- **Running Dijkstra on negative edge weights:** Greedy relaxation can finalize a suboptimal distance; use Bellman-Ford when edges can be negative.
- **Forgetting \`if d > dist[u]: continue\`:** Causes redundant relaxations and degrades performance.

### Interview Questions & Answers
- **Q1: Why does BFS guarantee the shortest path in an unweighted graph?**
  **Answer:** BFS explores vertices in strictly increasing order of hop count (distance 0, 1, 2, ...), so the first time a vertex is reached is guaranteed to have minimum hops.
- **Q2: When does a directed graph have a valid Topological Sort?**
  **Answer:** If and only if it is a **DAG** (contains zero directed cycles).

### Practice Problems

**Problem 1:** Count connected components in an undirected graph \`0-1, 2-3, 4\` using DFS.

<details>
<summary>Show Hint</summary>
Loop over every vertex; if unvisited, run DFS to mark its entire component and increment \`components += 1\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
adj = {0: [1], 1: [0], 2: [3], 3: [2], 4: []}
visited = set()
components = 0

def dfs(u):
    visited.add(u)
    for nxt in adj[u]:
        if nxt not in visited:
            dfs(nxt)

for node in adj:
    if node not in visited:
        dfs(node)
        components += 1

print("Connected components:", components)
\`\`\`

**Output:**
\`\`\`output
Connected components: 3
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'What is the time complexity of BFS on a graph represented by an adjacency list?',
            options: ['O(V)', 'O(E)', 'O(V + E)', 'O(V^2)'],
            correctOptionIndex: 2,
            explanation: 'BFS visits each vertex once and inspects each adjacency edge once: O(V + E).'
          },
          {
            prompt: 'Which constraint must edge weights satisfy for Dijkstra algorithm to be guaranteed correct?',
            options: ['All weights equal', 'Non-negative weights (w >= 0)', 'Strictly negative weights', 'Prime weights only'],
            correctOptionIndex: 1,
            explanation: 'Dijkstra greedy choice relies on edge weights never decreasing path cost.'
          },
          {
            prompt: 'A Topological Sort exists for a directed graph if and only if it is a:',
            options: ['Complete graph', 'Directed Acyclic Graph (DAG)', 'Bipartite graph', 'Weighted tree'],
            correctOptionIndex: 1,
            explanation: 'Cycles make linear dependency ordering impossible; only DAGs have topological orderings.'
          },
          {
            prompt: 'Which data structure gives O((V + E) log V) complexity in Dijkstra algorithm?',
            options: ['Stack', 'Min-Heap (Priority Queue)', 'Linked List', 'Hash Set'],
            correctOptionIndex: 1,
            explanation: 'A binary min-heap extracts the minimum-distance vertex in O(log V).'
          },
          {
            prompt: 'Which graph algorithm handles negative edge weights and detects negative cycles?',
            options: ['BFS', 'Dijkstra', 'Bellman-Ford', 'Prim'],
            correctOptionIndex: 2,
            explanation: 'Bellman-Ford relaxes all edges V - 1 times and detects negative cycles on pass V.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Dynamic Programming & Greedy Algorithms',
        topic: 'Dynamic Programming & Greedy',
        summary: 'Identify overlapping subproblems, write memoization and bottom-up DP tables, and contrast DP with Greedy.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Dynamic Programming Patterns Explained',
            channel: 'NeetCode',
            url: 'https://www.youtube.com/watch?v=oBt53YbR9Kk',
            duration: '30 min segment'
          }
        ],
        notesMarkdown: `# Dynamic Programming & Greedy Algorithms

## 1. Memoization, Tabulation & Greedy vs DP

### Definition
**Dynamic Programming (DP)** optimizes recursive problems that have **overlapping subproblems** and **optimal substructure** by caching subproblem answers instead of recomputing them exponentially.

### Detailed Theory: What, Why & How It Works
- **Two ways to write DP:**
  1. **Top-Down (Memoization):** Start from the main problem, recurse, and cache results in a dict/array.
  2. **Bottom-Up (Tabulation):** Fill a \`dp[]\` table iteratively from smallest base cases upward (avoids recursion limit & often allows O(1) space optimization).

| Approach | Strategy | Works For | Example |
| --- | --- | --- | --- |
| **Greedy** | Make the locally optimal choice now | Interval scheduling, fractional knapsack, Huffman | Activity Selection |
| **Dynamic Programming** | Consider all choices & reuse cached subproblems | 0/1 Knapsack, Coin Change, LCS, Climbing Stairs | Coin Change (arbitrary coins) |

- **0/1 Knapsack recurrence:**
  \`dp[w] = max(dp[w], dp[w - weight] + value)\` iterating \`w\` **backwards** so each item is used at most once!

### Real-Life Example
Writing down the shortest travel cost from your city to every intermediate junction on a whiteboard so you never recalculate the same route twice is **Dynamic Programming**.

### Syntax
\`\`\`python
dp = [0] * (n + 1)
dp[0], dp[1] = 1, 1
for i in range(2, n + 1):
    dp[i] = dp[i - 1] + dp[i - 2]
\`\`\`

### Sample Program & Output
\`\`\`python
def min_coins(coins, amount):
    INF = amount + 1
    dp = [INF] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] <= amount else -1

def knapsack_01(weights, values, capacity):
    dp = [0] * (capacity + 1)
    for w, v in zip(weights, values):
        for cap in range(capacity, w - 1, -1):
            dp[cap] = max(dp[cap], dp[cap - w] + v)
    return dp[capacity]

print("Min coins for 11 using [1,3,4]:", min_coins([1, 3, 4], 11))
print("0/1 Knapsack max value:", knapsack_01([2, 3, 4], [4, 5, 8], 5))
\`\`\`

**Output:**
\`\`\`output
Min coins for 11 using [1,3,4]: 3
0/1 Knapsack max value: 9
\`\`\`

### Line-by-Line Explanation
- **Lines 1–9:** Bottom-up Coin Change computes the minimum coins for every amount \`1..11\`. Notice Greedy on \`[1, 3, 4]\` for \`6\` picks \`4+1+1\` (3 coins), whereas DP finds \`3+3\` (2 coins) and for \`11\` finds \`4+4+3\` (3 coins)!
- **Lines 11–16:** 1D space-optimized 0/1 Knapsack iterates \`cap\` **downward** so each item is chosen at most once, yielding \`weight 2 (val 4) + weight 3 (val 5) = 9\`.

### Key Points to Remember
- Follow the 4-step DP recipe: **1. State definition -> 2. Recurrence -> 3. Base cases -> 4. Iteration order**.
- Always verify if Greedy fails on a small counterexample (like coins \`[1, 3, 4]\` for amount \`6\`) before trusting Greedy!

### Common Mistakes
- **Iterating capacity forward in 1D 0/1 Knapsack:** Forward iteration turns 0/1 Knapsack into Unbounded Knapsack (reuses the same item multiple times!).
- **Missing base case \`dp[0] = 0\`:** Leaves every state stuck at \`INF\`.

### Interview Questions & Answers
- **Q1: What two properties indicate a problem can be solved with Dynamic Programming?**
  **Answer:** **Optimal substructure** (an optimal solution builds from optimal subproblem solutions) and **overlapping subproblems** (the same subproblems recur repeatedly).
- **Q2: Why does Greedy fail for Coin Change on coins \`[1, 3, 4]\` and target \`6\`?**
  **Answer:** Greedy picks the largest coin \`4\` leaving \`2\` (\`4 + 1 + 1\` = 3 coins), whereas the true optimum is \`3 + 3\` = 2 coins.

### Practice Problems

**Problem 1:** Compute how many distinct ways you can climb \`6\` stairs taking \`1\` or \`2\` steps at a time in O(1) space.

<details>
<summary>Show Hint</summary>
Keep only two rolling variables \`prev2, prev1 = 1, 1\` and advance \`n - 1\` times.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
def climb_stairs(n):
    if n <= 1:
        return 1
    a, b = 1, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b

print("Ways to climb 6 stairs:", climb_stairs(6))
\`\`\`

**Output:**
\`\`\`output
Ways to climb 6 stairs: 13
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which two properties define a Dynamic Programming problem?',
            options: ['Sorting and hashing', 'Optimal substructure and overlapping subproblems', 'Graph cycles and recursion', 'Greedy choice and binary search'],
            correctOptionIndex: 1,
            explanation: 'DP requires optimal substructure and overlapping subproblems that benefit from caching.'
          },
          {
            prompt: 'Why does the 1D space-optimized 0/1 Knapsack loop iterate capacity BACKWARDS?',
            options: ['Faster CPU cache', 'To ensure each item is used at most once instead of multiple times', 'To handle negative weights', 'To sort values'],
            correctOptionIndex: 1,
            explanation: 'Iterating backwards reads values from the previous item row rather than the updated current row.'
          },
          {
            prompt: 'On coins [1, 3, 4] and target 6, what is the minimum number of coins?',
            options: ['1', '2 (3 + 3)', '3 (4 + 1 + 1)', '4'],
            correctOptionIndex: 1,
            explanation: '3 + 3 uses 2 coins, demonstrating why DP beats Greedy on arbitrary coin sets.'
          },
          {
            prompt: 'What is the difference between Memoization and Tabulation?',
            options: ['Memoization is top-down recursion with caching; Tabulation is bottom-up iterative table filling', 'Tabulation is always slower', 'Memoization cannot use arrays', 'They are identical'],
            correctOptionIndex: 0,
            explanation: 'Memoization caches recursive calls top-down; tabulation builds solutions bottom-up.'
          },
          {
            prompt: 'Which classic problem IS correctly solved by a Greedy algorithm?',
            options: ['Activity / Interval Selection (sort by earliest finish time)', '0/1 Knapsack', 'Longest Increasing Subsequence', 'Edit Distance'],
            correctOptionIndex: 0,
            explanation: 'Always picking the compatible interval that finishes earliest is provably optimal.'
          }
        ]
      }
    ]
  }
];
