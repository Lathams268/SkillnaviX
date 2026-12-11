/**
 * Upgraded full 10-section hand-written lessons for Python Chapters 2 through 6
 * (Chapter 1 "Python Fundamentals" lives in ../pythonFundamentalsLesson.js).
 * Every Python program + solution is verified against Python 3.
 */

export const PYTHON_UPGRADED_LESSONS = {
  'Functions & Collections': `# Functions, Modules & Built-in Data Structures

## 1. Lists, Tuples, Sets, Dictionaries & Python Functions

### Definition
Python's **built-in collections** (\`list\`, \`tuple\`, \`set\`, \`dict\`) store and organize groups of values, while **functions** package reusable logic with flexible parameters (\`*args\`, \`**kwargs\`) and clean return values.

### Detailed Theory: What, Why & How It Works
- **Why it matters:** Choosing the right container turns O(n) scans into O(1) hash lookups and prevents accidental mutation bugs.

| Collection | Literal | Ordered? | Mutable? | Lookup | Best For |
| --- | --- | --- | --- | --- | --- |
| \`list\` | \`[1, 2]\` | Yes | Yes | O(n) search, O(1) index | Ordered changeable sequences |
| \`tuple\` | \`(1, 2)\` | Yes | No | O(1) index | Fixed records, dict keys |
| \`set\` | \`{1, 2}\` / \`set()\` | No | Yes | O(1) avg | Unique items, set math (\`&\`, \`|\`) |
| \`dict\` | \`{'a': 1}\` | Insertion | Yes | O(1) avg | Key-value mappings |

- **Mutable default argument trap:** Default arguments are evaluated **once** when \`def\` runs, not on each function call. Always write \`items=None\` and assign \`items = []\` inside the body.
- **\`*args\` and \`**kwargs\`:** \`*args\` packs extra positional arguments into a \`tuple\`; \`**kwargs\` packs extra keyword arguments into a \`dict\`.

### Real-Life Example
Think of a \`dict\` like a **college roll-number directory** (roll number -> student name), a \`set\` like a **unique attendance badge scanner** (automatically ignores duplicate scans), and a \`tuple\` like **GPS coordinates** \`(lat, lng)\` that shouldn't be mutated.

### Syntax
\`\`\`python
def summarize(title, *scores, bonus=0, **meta):
    return {"title": title, "total": sum(scores) + bonus, "meta": meta}

squares = [x * x for x in range(1, 6) if x % 2 == 1]
\`\`\`

### Sample Program & Output
\`\`\`python
def add_skill(skill, bucket=None):
    if bucket is None:
        bucket = []
    bucket.append(skill)
    return bucket

def format_report(name, *marks, **extra):
    avg = sum(marks) / len(marks)
    return f"{name}: avg={avg:.1f}, track={extra.get('track', 'Core')}"

print("List 1:", add_skill("Python"))
print("List 2:", add_skill("SQL"))
print("Common skills:", sorted({"python", "sql", "git"} & {"sql", "docker", "python"}))
print("Odd squares:", [x * x for x in range(1, 6) if x % 2 == 1])
print(format_report("Diya", 80, 90, 85, track="Backend"))
\`\`\`

**Output:**
\`\`\`output
List 1: ['Python']
List 2: ['SQL']
Common skills: ['python', 'sql']
Odd squares: [1, 9, 25]
Diya: avg=85.0, track=Backend
\`\`\`

### Line-by-Line Explanation
- **Lines 1–5:** Uses the safe \`bucket=None\` idiom so each call gets a fresh list instead of sharing one list across calls.
- **Lines 7–9:** Accepts arbitrary positional \`*marks\` (as a tuple) and keyword \`**extra\` (as a dict), safely reading \`extra.get('track', 'Core')\`.
- **Lines 11–15:** Proves independent lists, computes set intersection with \`&\`, builds odd squares via list comprehension, and prints the report.

### Key Points to Remember
- \`{}\` creates an empty **dict**; use \`set()\` for an empty **set**.
- A 1-element tuple needs a trailing comma: \`(42,)\`.
- \`list.sort()\` mutates in place and returns \`None\`; \`sorted(seq)\` returns a new sorted list.
- Guard module script entry points with \`if __name__ == "__main__":\`.

### Common Mistakes
- **Writing \`def f(x, acc=[]):\`:** All calls share the exact same default list!
- **Calling \`d["missing"]\` without checking:** Raises \`KeyError\`; use \`d.get("missing", default)\`.

### Interview Questions & Answers
- **Q1: Why is \`x in my_set\` faster than \`x in my_list\`?**
  **Answer:** Sets use hash tables (O(1) average lookup), whereas lists perform a linear O(n) scan.
- **Q2: What is the difference between shallow copy (\`a[:]\`) and reference aliasing (\`b = a\`)?**
  **Answer:** \`b = a\` points both names to the same list object; \`a[:]\` creates a new outer list so appending to \`b\` does not change \`a\`.

### Practice Problems

**Problem 1:** Count word frequencies in \`["py", "sql", "py", "dsa", "py"]\` using a dictionary and print sorted items.

<details>
<summary>Show Hint</summary>
Use \`counts[w] = counts.get(w, 0) + 1\` in a loop.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
words = ["py", "sql", "py", "dsa", "py"]
counts = {}
for w in words:
    counts[w] = counts.get(w, 0) + 1
print(sorted(counts.items()))
\`\`\`

**Output:**
\`\`\`output
[('dsa', 1), ('py', 3), ('sql', 1)]
\`\`\`
</details>`,

  'Python OOP & Exceptions': `# Object-Oriented Programming & Error Handling

## 1. Classes, Inheritance, Properties & Resilient Exceptions

### Definition
**Classes** bundle data attributes and methods into reusable blueprints (\`__init__\`, \`self\`), and **exception handling** (\`try / except / else / finally\`) catches and recovers from runtime errors cleanly.

### Detailed Theory: What, Why & How It Works
- **Instance vs Class attributes:** Attributes set on \`self\` belong to each individual object; attributes set directly on the class body are shared by every instance.
- **Method types:**

| Method Type | Decorator | First Parameter | Typical Purpose |
| --- | --- | --- | --- |
| Instance method | None | \`self\` | Reads/updates object state |
| Class method | \`@classmethod\` | \`cls\` | Alternative constructors |
| Static method | \`@staticmethod\` | None | Utility helper namespaced on class |
| Property | \`@property\` | \`self\` | Computed read-only attribute |

- **Exception lifecycle:** \`try\` runs risky code -> matching \`except\` handles specific errors -> \`else\` runs **only if no exception occurred** -> \`finally\` **always** runs for cleanup.

### Real-Life Example
A \`BankAccount\` class encapsulates a balance (\`_balance\`), exposes a safe \`withdraw()\` method that raises \`ValueError\` on overdraft, and ensures every transaction logs cleanup in \`finally\`.

### Syntax
\`\`\`python
class CustomError(Exception):
    pass

try:
    risky_operation()
except ValueError as err:
    handle(err)
else:
    on_success()
finally:
    cleanup()
\`\`\`

### Sample Program & Output
\`\`\`python
class ScoreOutOfRangeError(Exception):
    pass

class Student:
    def __init__(self, name, score):
        self.name = name
        if not (0 <= score <= 100):
            raise ScoreOutOfRangeError(f"Invalid score: {score}")
        self._score = score

    @property
    def passed(self):
        return self._score >= 70

    def __repr__(self):
        return f"Student(name={self.name!r}, score={self._score})"

for name, val in [("Aarav", 82), ("Rohan", 140)]:
    try:
        s = Student(name, val)
    except ScoreOutOfRangeError as e:
        print("Error:", e)
    else:
        print(s, "passed=", s.passed)
\`\`\`

**Output:**
\`\`\`output
Student(name='Aarav', score=82) passed= True
Error: Invalid score: 140
\`\`\`

### Line-by-Line Explanation
- **Lines 1–2:** Defines a custom domain exception inheriting from \`Exception\`.
- **Lines 4–16:** Validates \`score\` inside \`__init__\`, exposes \`@property passed\`, and implements unambiguous \`__repr__\`.
- **Lines 18–24:** Uses \`try / except / else\` so valid students print in \`else\` while invalid scores are caught cleanly without crashing.

### Key Points to Remember
- Always inherit custom exceptions from \`Exception\` (never \`BaseException\`).
- Use \`super().__init__(...)\` in subclasses to follow Python's C3 Method Resolution Order (\`ClassName.mro()\`).
- Catch specific exceptions (\`except ValueError:\`), never bare \`except:\`.

### Common Mistakes
- **Defining a mutable list as a class attribute (\`tags = []\`):** Mutating \`self.tags.append()\` leaks across every instance! Initialize \`self.tags = []\` inside \`__init__\`.
- **Using \`type(x) is Base\` instead of \`isinstance(x, Base)\`:** \`type()\` misses subclasses.

### Interview Questions & Answers
- **Q1: What is the difference between \`__str__\` and \`__repr__\`?**
  **Answer:** \`__repr__\` is an unambiguous developer/debug representation (ideally valid Python); \`__str__\` is human-friendly display text.
- **Q2: When does the \`else\` block of a \`try/except\` run?**
  **Answer:** Only when the \`try\` block finishes without raising any exception.

### Practice Problems

**Problem 1:** Create a \`@dataclass\` \`Book(title, pages)\` with a \`@property is_long\` returning \`True\` when \`pages > 300\`.

<details>
<summary>Show Hint</summary>
Import \`dataclass\` from \`dataclasses\` and add \`@property def is_long(self): return self.pages > 300\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
from dataclasses import dataclass

@dataclass
class Book:
    title: str
    pages: int

    @property
    def is_long(self):
        return self.pages > 300

b = Book("Clean Python", 360)
print(b, "is_long:", b.is_long)
\`\`\`

**Output:**
\`\`\`output
Book(title='Clean Python', pages=360) is_long: True
\`\`\`
</details>`,

  'Files, Iterators & Decorators': `# File I/O, Iterators, Generators & Decorators

## 1. Context Managers, Lazy Generators & Function Decorators

### Definition
**Context managers** (\`with\`) guarantee deterministic resource cleanup, **generators** (\`yield\`) produce values lazily in O(1) memory, and **decorators** (\`@wrap\`) augment functions without altering their core code.

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
List comprehension: [x*x for x in range(10^6)]  --> allocates 1,000,000 ints in RAM immediately
Generator:          (x*x for x in range(10^6))  --> computes 1 item at a time on next() -> O(1) RAM!
\`\`\`

- **Context Manager Protocol:** Implements \`__enter__()\` and \`__exit__()\`. Even if an exception occurs inside \`with open(...) as f:\`, \`__exit__\` closes the file handle safely.
- **Decorators:** A decorator is a higher-order function that wraps another function. Always attach \`@functools.wraps(fn)\` so the wrapped function keeps its \`__name__\` and docstring.

### Real-Life Example
A generator is like **streaming a movie** chunk by chunk instead of downloading the entire 4 GB file into RAM before playing second #1.

### Syntax
\`\`\`python
from functools import wraps

def trace(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        return fn(*args, **kwargs)
    return wrapper
\`\`\`

### Sample Program & Output
\`\`\`python
from functools import wraps

def double_result(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        return fn(*args, **kwargs) * 2
    return wrapper

@double_result
def add(a, b):
    return a + b

def fibonacci(limit):
    a, b = 0, 1
    while a <= limit:
        yield a
        a, b = b, a + b

print("Decorated add(3, 4):", add(3, 4), "| name:", add.__name__)
print("Fibonacci <= 21:", list(fibonacci(21)))
\`\`\`

**Output:**
\`\`\`output
Decorated add(3, 4): 14 | name: add
Fibonacci <= 21: [0, 1, 1, 2, 3, 5, 8, 13, 21]
\`\`\`

### Line-by-Line Explanation
- **Lines 3–7:** Defines decorator \`double_result\` with \`@wraps(fn)\` so \`add.__name__\` stays \`"add"\`.
- **Lines 13–17:** Generator \`fibonacci\` pauses after each \`yield a\`, holding only two integers in memory.
- **Lines 19–20:** Calls the decorated function (\`(3 + 4) * 2 = 14\`) and consumes the generator into a list.

### Key Points to Remember
- Always use \`with open(path, encoding="utf-8") as f:\` for file I/O.
- Generators are **single-pass iterators**; once exhausted, iterating again yields nothing.
- \`itertools\` (\`islice\`, \`chain\`, \`groupby\`) composes lazy pipelines efficiently.

### Common Mistakes
- **Omitting \`@wraps(fn)\`:** Overwrites the wrapped function's \`__name__\` with \`"wrapper"\`, breaking docs and debugging.
- **Iterating a generator twice expecting the same items:** Convert to a list only if multiple passes are needed.

### Interview Questions & Answers
- **Q1: What is the difference between \`return\` and \`yield\`?**
  **Answer:** \`return\` terminates a function and discards local state; \`yield\` pauses the function, returns one value, and preserves its execution frame until the next \`next()\` call.
- **Q2: Why use \`with\` instead of manual \`f.close()\`?**
  **Answer:** \`with\` guarantees \`f.close()\` runs even if an exception interrupts the block, preventing file descriptor leaks.

### Practice Problems

**Problem 1:** Write a generator \`evens(n)\` that yields even numbers from \`0\` up to \`n\` inclusive.

<details>
<summary>Show Hint</summary>
Loop \`for x in range(0, n + 1, 2): yield x\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
def evens(n):
    for x in range(0, n + 1, 2):
        yield x

print(list(evens(10)))
\`\`\`

**Output:**
\`\`\`output
[0, 2, 4, 6, 8, 10]
\`\`\`
</details>`,

  'Asyncio & Memory Management': `# Concurrency, Asyncio & Memory Management

## 1. GIL, Asyncio Event Loop & Reference Counting

### Definition
**\`asyncio\`** enables cooperative single-threaded concurrency for I/O-bound workloads using \`async\`/\`await\`, while CPython's **memory manager** reclaims objects via **reference counting** plus a **cyclic garbage collector**.

### Detailed Theory: What, Why & How It Works

| Workload Type | Bottleneck | Best Python Tool | Why |
| --- | --- | --- | --- |
| **I/O-bound (high concurrency)** | Network/API/DB waits | \`asyncio\` | Thousands of coroutines on 1 thread with tiny memory |
| **I/O-bound (blocking libs)** | Blocking socket/file calls | \`threading\` / \`ThreadPoolExecutor\` | GIL is released during OS I/O |
| **CPU-bound** | Heavy math/parsing | \`multiprocessing\` / \`ProcessPoolExecutor\` | Separate processes bypass the GIL across CPU cores |

- **Global Interpreter Lock (GIL):** In standard CPython, only one thread executes Python bytecode at a time inside a single process—so threads speed up I/O waits, while \`multiprocessing\` achieves true multi-core CPU parallelism.

### Real-Life Example
An \`asyncio\` event loop is like **one chef cooking 5 dishes**: while pasta boils (I/O \`await\`), the chef immediately chops vegetables for dish #2 instead of staring at the boiling pot.

### Syntax
\`\`\`python
import asyncio

async def fetch_item(x):
    await asyncio.sleep(0.01)
    return x * 10

results = asyncio.run(asyncio.gather(fetch_item(1), fetch_item(2)))
\`\`\`

### Sample Program & Output
\`\`\`python
import asyncio
import sys

async def fetch_score(subject, value):
    await asyncio.sleep(0.01)
    return (subject, value)

async def main():
    results = await asyncio.gather(
        fetch_score("Python", 92),
        fetch_score("SQL", 86),
        fetch_score("DSA", 88),
    )
    print("Concurrent results:", results)

asyncio.run(main())
obj = [1, 2, 3]
print("Refcount > 1:", sys.getrefcount(obj) > 1)
\`\`\`

**Output:**
\`\`\`output
Concurrent results: [('Python', 92), ('SQL', 86), ('DSA', 88)]
Refcount > 1: True
\`\`\`

### Line-by-Line Explanation
- **Lines 4–6:** Defines an asynchronous coroutine that yields control to the event loop at \`await asyncio.sleep(0.01)\`.
- **Lines 8–14:** Runs all three coroutines concurrently via \`asyncio.gather()\` and preserves input result order.
- **Lines 16–18:** Starts the event loop with \`asyncio.run(main())\` and checks reference counting via \`sys.getrefcount\`.

### Key Points to Remember
- Never call blocking \`time.sleep()\` inside an \`async def\` coroutine—it freezes the entire event loop! Use \`await asyncio.sleep()\`.
- Reference counting frees most objects immediately when count hits 0; cyclic GC collects reference cycles (e.g., \`a.other = b; b.other = a\`).

### Common Mistakes
- **Forgetting \`await\` before a coroutine call:** Returns an unexecuted coroutine object and emits a \`RuntimeWarning\`.
- **Using threads to speed up pure Python CPU loops:** Contention on the GIL can make CPU-bound threads *slower* than single-threaded code.

### Interview Questions & Answers
- **Q1: How do you bypass the GIL for CPU-intensive Python code?**
  **Answer:** Use \`multiprocessing\` / \`ProcessPoolExecutor\` (multiple OS processes) or offload computation to C/NumPy extensions that release the GIL.
- **Q2: Why does CPython need a cyclic garbage collector in addition to reference counting?**
  **Answer:** Two objects referencing each other keep refcount >= 1 even when unreachable from the rest of the program; cyclic GC detects and frees those unreachable islands.

### Practice Problems

**Problem 1:** Run three async tasks concurrently that square \`3, 4, 5\` and print their sum.

<details>
<summary>Show Hint</summary>
Await \`asyncio.gather(*(square(n) for n in [3, 4, 5]))\` and pass the returned list to \`sum()\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
import asyncio

async def square(n):
    await asyncio.sleep(0)
    return n * n

async def run():
    vals = await asyncio.gather(square(3), square(4), square(5))
    print("Sum of squares:", sum(vals))

asyncio.run(run())
\`\`\`

**Output:**
\`\`\`output
Sum of squares: 50
\`\`\`
</details>`,

  'Testing & Production Tooling': `# Testing, Packaging & Production Python Tooling

## 1. Automated Tests, Virtual Environments, Typing & Logging

### Definition
**Production Python tooling** combines isolated virtual environments (\`venv\`), static type hints (\`typing\`), structured \`logging\`, and automated unit tests (\`unittest\` / \`pytest\`) so code behaves reliably on every machine.

### Detailed Theory: What, Why & How It Works
- **Why virtual environments matter:** Different projects need different library versions. \`python -m venv .venv\` isolates dependencies per project and \`pyproject.toml\` / \`requirements.txt\` pins versions reproducibly.
- **Logging vs \`print()\`:** \`logging\` supports severity levels (\`DEBUG\`, \`INFO\`, \`WARNING\`, \`ERROR\`), timestamps, and pluggable handlers without polluting stdout.

| Tool / Standard | Purpose |
| --- | --- |
| \`venv\` + \`pip\` / \`pyproject.toml\` | Isolated reproducible environments & packaging |
| \`unittest\` / \`pytest\` | Automated regression tests & fixtures |
| \`typing\` + \`mypy\` | Static type verification before runtime |
| \`logging\` | Structured production observability |

### Real-Life Example
Shipping Python code without automated tests and a pinned \`venv\` is like delivering a car without a pre-drive brake inspection—it might work in your garage and fail on the highway.

### Syntax
\`\`\`python
import unittest

class TestMath(unittest.TestCase):
    def test_add(self):
        self.assertEqual(2 + 3, 5)
\`\`\`

### Sample Program & Output
\`\`\`python
import unittest

def compute_grade(score: int) -> str:
    if not (0 <= score <= 100):
        raise ValueError("Score must be 0..100")
    return "PASS" if score >= 70 else "FAIL"

class TestGrading(unittest.TestCase):
    def test_pass_boundary(self):
        self.assertEqual(compute_grade(70), "PASS")
        self.assertEqual(compute_grade(69), "FAIL")

    def test_invalid_score_raises(self):
        with self.assertRaises(ValueError):
            compute_grade(105)

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestGrading)
result = unittest.TextTestRunner(verbosity=0).run(suite)
print("Tests run:", result.testsRun, "| All passed:", result.wasSuccessful())
\`\`\`

**Output:**
\`\`\`output
Tests run: 2 | All passed: True
\`\`\`

### Line-by-Line Explanation
- **Lines 3–6:** Adds Python type annotations (\`score: int -> str\`) and boundary validation.
- **Lines 8–15:** Tests exact threshold boundaries (\`70\` vs \`69\`) and verifies \`ValueError\` is raised on \`105\`.
- **Lines 17–19:** Executes the suite programmatically and prints pass status cleanly.

### Key Points to Remember
- Test **edge cases and boundaries** (\`0\`, \`69\`, \`70\`, \`100\`, negative values, empty inputs).
- Never commit \`.env\` secrets or \`.venv/\` folders to Git; list them in \`.gitignore\`.
- Type hints are not enforced at runtime by CPython—pair them with \`mypy\` or \`pydantic\`.

### Common Mistakes
- **Installing project packages into global system Python:** Causes conflicting dependency hell across projects.
- **Using \`assert\` for production input validation:** \`python -O\` strips \`assert\` statements; raise explicit \`ValueError\` instead.

### Interview Questions & Answers
- **Q1: Why shouldn't you use \`assert\` for validating user inputs in production?**
  **Answer:** Running Python with optimization flag \`-O\` removes all \`assert\` statements completely, silently disabling your validation!
- **Q2: What is the role of \`pyproject.toml\` (PEP 518/621)?**
  **Answer:** It is the unified standard configuration file declaring build backends, package metadata, dependencies, and tool settings (ruff, pytest, mypy).

### Practice Problems

**Problem 1:** Write a \`unittest.TestCase\` testing a function \`is_even(n: int) -> bool\` for \`0\`, \`4\`, and \`7\`.

<details>
<summary>Show Hint</summary>
Use \`self.assertTrue(is_even(0))\`, \`self.assertTrue(is_even(4))\`, and \`self.assertFalse(is_even(7))\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
import unittest

def is_even(n: int) -> bool:
    return n % 2 == 0

class TestEven(unittest.TestCase):
    def test_cases(self):
        self.assertTrue(is_even(0))
        self.assertTrue(is_even(4))
        self.assertFalse(is_even(7))

res = unittest.TextTestRunner(verbosity=0).run(
    unittest.defaultTestLoader.loadTestsFromTestCase(TestEven)
)
print("Passed:", res.wasSuccessful())
\`\`\`

**Output:**
\`\`\`output
Passed: True
\`\`\`
</details>`
};
