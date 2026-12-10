/**
 * Hand-written, original full lesson for Chapter 1:
 * "Python Syntax, Variables & Control Flow" (Topic: Python Fundamentals)
 *
 * Every Python code sample and practice solution in this file is executed
 * against Python 3 to verify its exact output.
 */
export const PYTHON_FUNDAMENTALS_LESSON = `# Python Fundamentals: Syntax, Variables & Control Flow

Welcome to the complete **Python Fundamentals** lesson. This chapter builds the core foundation you need for every later Python topic—covering how Python code is structured, how variables and types behave in memory, how expressions and truthiness work, and how programs make decisions and repeat work using conditionals and loops.

---

## 1. Python Syntax, Variables & Data Types

### Definition
A **variable** in Python is a name attached to a value stored in memory, and **syntax** is the set of grammar rules (such as 4-space indentation) that tells Python how statements are grouped and executed.

### Detailed Theory: What, Why & How It Works
- **What it is:** Python is a **dynamically typed**, high-level, interpreted language. You do not declare a variable's type before assigning a value. Writing \`score = 92\` creates an integer object \`92\` in memory and binds the name \`score\` to it.
- **Why it matters:** Because Python uses indentation instead of curly braces \`{}\` and skips verbose type declarations, programs stay short, readable, and easy to maintain.
- **How Python runs your code:**

\`\`\`diagram
Source Code (.py)  --->  CPython Compiler  --->  Bytecode (.pyc)  --->  Python Virtual Machine (PVM)  --->  Output
\`\`\`

1. **Indentation defines blocks:** Every indented block after a colon (\`:\`) belongs together. PEP 8 recommends **4 spaces** per level.
2. **Dynamic typing:** A name can be rebound to a different type at runtime (for example, from \`int\` to \`str\`), because the *type lives on the object*, not on the variable name.
3. **Immutable vs. Mutable values:** Core built-in primitives—\`int\`, \`float\`, \`str\`, \`bool\`, and \`None\`—are **immutable**. You cannot change a character inside an existing string; you create a new string instead.
4. **String indexing & f-strings:** Characters in a string can be read from the front (\`0, 1, 2...\`) or from the end using negative indices (\`-1\` is the last character, \`-2\` is second-to-last). Prefixing a string with \`f"..."\` inserts evaluated expressions directly inside \`{}\`.

| Data Type | Example | Mutable? | Common Use Case |
| --- | --- | --- | --- |
| \`int\` | \`42\`, \`-7\` | No | Whole counts, indices, years |
| \`float\` | \`3.14\`, \`5.0\` | No | Measurements, averages, division results |
| \`str\` | \`"Python"\`, \`f"Hi {name}"\` | No | Names, messages, text processing |
| \`bool\` | \`True\`, \`False\` | No | Flags, conditions, comparisons |
| \`NoneType\` | \`None\` | No | Representing the absence of a value |

### Real-Life Example
Think of a variable like a **sticky note label** placed on a storage box—not the box itself. If you put the label \`current_price\` on a box holding \`199\`, and later move that same sticky note onto a box holding \`149.50\`, the label simply points to the new box. That is exactly how Python name binding works.

### Syntax
\`\`\`python
# Variable assignment (no type keyword needed)
variable_name = value

# Multiple assignment
a, b = 10, 20

# Inspecting type and formatting strings
type(variable_name)
f"Formatted text with {variable_name}"

# Placeholder for an empty block
pass
\`\`\`

### Sample Program & Output
\`\`\`python
student_name = "Ananya"
semester = 4
cgpa = 8.75
is_eligible = True
mentor_note = None

language = "Python"
second_last_char = language[-2]

print(f"Student: {student_name} (Sem {semester})")
print("CGPA type:", type(cgpa))
print("Second last char:", second_last_char)
print("Mentor note missing:", mentor_note is None)
\`\`\`

**Output:**
\`\`\`output
Student: Ananya (Sem 4)
CGPA type: <class 'float'>
Second last char: o
Mentor note missing: True
\`\`\`

### Line-by-Line Explanation
- **Line 1:** Binds the string object \`"Ananya"\` to \`student_name\`.
- **Line 2–4:** Binds an \`int\` (\`4\`), a \`float\` (\`8.75\`), and a \`bool\` (\`True\`).
- **Line 5:** Binds the singleton \`None\` to indicate no mentor note exists yet.
- **Line 7–8:** Stores \`"Python"\` and reads index \`-2\` (counting backwards: \`-1\` is \`"n"\`, \`-2\` is \`"o"\`).
- **Line 10:** Uses an **f-string** (\`f"..."\`) to embed \`student_name\` and \`semester\` cleanly into text.
- **Line 11:** Calls \`type(cgpa)\`, printing \`<class 'float'>\`.
- **Line 12–13:** Prints the extracted character and checks \`mentor_note is None\` following PEP 8.

### Key Points to Remember
- Use \`snake_case\` for variable names (\`total_marks\`, \`student_id\`). Names cannot start with a digit or use reserved keywords like \`for\` or \`class\`.
- Strings are **immutable**: \`language[0] = "J"\` raises a \`TypeError\`.
- Use \`f"..."\` (f-strings, Python 3.6+) for clean, fast string interpolation.
- \`pass\` is a no-op placeholder when Python syntax expects an indented block you plan to write later.

### Common Mistakes
- **Trying to mutate a string in place:** Writing \`s[0] = "A"\` crashes with \`TypeError\`. Build a new string instead: \`s = "A" + s[1:]\`.
- **Mixing tabs and spaces:** Causes \`TabError\` or \`IndentationError\`. Always configure your editor to insert 4 spaces.
- **Forgetting \`input()\` returns \`str\`:** \`age = input()\` gives text; convert it with \`int(age)\` before arithmetic.
- **Using \`== None\` instead of \`is None\`:** PEP 8 recommends \`x is None\` because \`None\` is a single unique object in memory.

### Interview Questions & Answers
- **Q1: Is Python statically typed or dynamically typed?**
  **Answer:** Python is **dynamically typed** (and strongly typed). Types are checked at runtime rather than declared on variables, and Python does not silently coerce unrelated types like \`"5" + 3\` (which raises \`TypeError\`).
- **Q2: Why does \`s[0] = "A"\` raise a \`TypeError\` in Python?**
  **Answer:** Because \`str\` objects are immutable. Once created in memory, a string's characters cannot be modified in place; you must create a new string.
- **Q3: What is the purpose of the \`pass\` statement?**
  **Answer:** \`pass\` is a null operation that does nothing. It satisfies Python's indentation grammar when a block (such as an empty \`if\` branch or stub function) is syntactically required.

### Practice Problems

**Problem 1:** Store your branch name (e.g., \`"CSE"\`) and target score (\`85\`) in variables, then print \`Target for CSE: 85%\` using an f-string, plus the last two characters of \`"SkillnaviX"\`.

<details>
<summary>Show Hint</summary>
Use \`f"Target for {branch}: {score}%"\` and negative slice \`word[-2:]\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
branch = "CSE"
target_score = 85
platform = "SkillnaviX"

print(f"Target for {branch}: {target_score}%")
print("Last two chars:", platform[-2:])
\`\`\`

**Output:**
\`\`\`output
Target for CSE: 85%
Last two chars: iX
\`\`\`
</details>

**Problem 2:** Given \`word = "python"\`, create a new string with an uppercase \`"P"\` without mutating \`word\` directly, and verify both strings.

<details>
<summary>Show Hint</summary>
Strings are immutable, so slice from index \`1\` onward and prepend \`"P"\`: \`"P" + word[1:]\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
word = "python"
fixed = "P" + word[1:]

print("Original:", word)
print("Fixed:", fixed)
\`\`\`

**Output:**
\`\`\`output
Original: python
Fixed: Python
\`\`\`
</details>

---

## 2. Operators, Expressions & Truthiness

### Definition
**Operators** are symbols (such as \`+\`, \`/\`, \`//\`, \`**\`, \`==\`, \`is\`, \`and\`) that combine values into **expressions**, while **truthiness** is the rule Python uses to decide whether any value behaves like \`True\` or \`False\` inside a condition.

### Detailed Theory: What, Why & How It Works
- **What it is:** Every expression in Python evaluates to a value. Understanding operator return types, precedence, equality vs. identity, and truthiness prevents subtle bugs in calculations and conditions.
- **Why it matters:** Python 3 has several rules that surprise beginners coming from C/Java:
  1. **True division (\`/\`) always returns a \`float\`:** Even \`10 / 2\` produces \`5.0\` (\`<class 'float'>\`), not \`5\`.
  2. **Floor division (\`//\`)** rounds down toward negative infinity (\`17 // 5 == 3\`, \`-7 // 2 == -4\`).
  3. **Exponentiation (\`**\`) is right-associative:** \`2 ** 3 ** 2\` is grouped as \`2 ** (3 ** 2)\` = \`2 ** 9\` = \`512\`, NOT \`(2 ** 3) ** 2\` = \`64\`.
  4. **Equality (\`==\`) vs. Identity (\`is\`):** \`==\` checks whether two objects have the **same value**; \`is\` checks whether two variables point to the **exact same object in memory** (\`id(a) == id(b)\`).
  5. **Truthiness:** In boolean contexts (\`if x:\`, \`bool(x)\`), empty containers and zero are **falsy**; almost everything else—including non-empty strings like \`"0"\` or \`"False"\`—is **truthy**.

| Operator / Concept | Meaning | Example | Result |
| --- | --- | --- | --- |
| \`/\` | True division (always \`float\`) | \`10 / 2\` | \`5.0\` |
| \`//\` | Floor division (quotient) | \`17 // 5\` | \`3\` |
| \`%\` | Modulo (remainder) | \`17 % 5\` | \`2\` |
| \`**\` | Power (right-associative) | \`2 ** 3 ** 2\` | \`512\` |
| \`==\` | Value equality | \`[1, 2] == [1, 2]\` | \`True\` |
| \`is\` | Object identity in memory | \`[1, 2] is [1, 2]\` | \`False\` |

| Category | Values in Python | \`bool(value)\` |
| --- | --- | --- |
| **Falsy** | \`False\`, \`None\`, \`0\`, \`0.0\`, \`""\`, \`[]\`, \`()\`, \`{}\`, \`set()\` | \`False\` |
| **Truthy** | Any non-zero number (\`-1\`, \`5\`), any non-empty string (\`"0"\`, \`"False"\`), non-empty collections (\`[0]\`) | \`True\` |

### Real-Life Example
Think of \`==\` vs. \`is\` like **two identical printed exam papers**. If Aarav and Diya both hold a copy of Set A, their papers are **equal** (\`==\` is \`True\` because the content matches), yet they are **two separate physical sheets** (\`is\` is \`False\`). Only when two people point to the *exact same sheet* is \`is\` \`True\`.

### Syntax
\`\`\`python
# Arithmetic
quotient_float = a / b
quotient_floor = a // b
remainder = a % b
power = base ** exponent

# Comparisons & identity
a == b       # value equality
a is None    # object identity

# Truthiness & boolean logic
bool(value)
cond1 and cond2
cond1 or cond2
not cond1
\`\`\`

### Sample Program & Output
\`\`\`python
print("10 / 2 =", 10 / 2, type(10 / 2))
print("17 // 5 =", 17 // 5, "and 17 % 5 =", 17 % 5)
print("2 ** 3 ** 2 =", 2 ** 3 ** 2)

list_a = [1, 2, 3]
list_b = [1, 2, 3]
list_c = list_a
print("list_a == list_b:", list_a == list_b)
print("list_a is list_b:", list_a is list_b)
print("list_a is list_c:", list_a is list_c)

print('bool(""):', bool(""), '| bool("0"):', bool("0"), '| bool("False"):', bool("False"))
\`\`\`

**Output:**
\`\`\`output
10 / 2 = 5.0 <class 'float'>
17 // 5 = 3 and 17 % 5 = 2
2 ** 3 ** 2 = 512
list_a == list_b: True
list_a is list_b: False
list_a is list_c: True
bool(""): False | bool("0"): True | bool("False"): True
\`\`\`

### Line-by-Line Explanation
- **Line 1:** Shows that \`10 / 2\` produces \`5.0\` of type \`float\`.
- **Line 2:** Computes the integer quotient (\`3\`) with \`//\` and the remainder (\`2\`) with \`%\`.
- **Line 3:** Demonstrates right-associativity of \`**\`: \`3 ** 2\` evaluates first (\`9\`), then \`2 ** 9 = 512\`.
- **Line 5–7:** Creates two separate lists with identical values (\`list_a\`, \`list_b\`) and one alias (\`list_c\`) pointing to \`list_a\`.
- **Line 8–10:** Proves \`==\` compares contents (\`True\`), while \`is\` compares memory identity (\`False\` for \`list_b\`, \`True\` for \`list_c\`).
- **Line 12:** Shows that \`""\` is falsy, whereas \`"0"\` and \`"False"\` are non-empty strings and therefore truthy.

### Key Points to Remember
- In Python 3, \`/\` **always** returns a \`float\`; use \`//\` when you need integer division.
- \`**\` binds right-to-left; use parentheses whenever precedence might confuse a reader.
- Use \`==\` for comparing numbers, strings, and lists. Reserve \`is\` / \`is not\` for \`None\` (and singletons).
- Check emptiness Pythonically with \`if not items:\` instead of \`if len(items) == 0:\`.

### Common Mistakes
- **Assuming \`bool("False")\` is \`False\`:** Any non-empty string is truthy, even if its text spells \`"False"\` or \`"0"\`.
- **Using \`is\` to compare strings or big integers:** CPython caches small integers (\`-5\` to \`256\`), which can make \`is\` appear to work by coincidence and fail later on larger values. Always use \`==\` for values.
- **Confusing \`=\` and \`==\`:** \`=\` assigns a value; \`==\` tests equality.

### Interview Questions & Answers
- **Q1: What is the difference between \`/\` and \`//\` in Python 3?**
  **Answer:** \`/\` performs true division and always returns a \`float\` (e.g., \`10 / 2 -> 5.0\`). \`//\` performs floor division, returning the largest integer less than or equal to the quotient (e.g., \`17 // 5 -> 3\`, \`-7 // 2 -> -4\`).
- **Q2: When should you use \`is\` instead of \`==\`?**
  **Answer:** Use \`is\` only to test object identity—most commonly \`if value is None:\` or \`if value is not None:\`. Use \`==\` for all value comparisons.
- **Q3: What does \`2 ** 3 ** 2\` evaluate to, and why?**
  **Answer:** \`512\`. Unlike most arithmetic operators, exponentiation (\`**\`) is right-associative, so Python evaluates \`3 ** 2 = 9\` first and then \`2 ** 9 = 512\`.

### Practice Problems

**Problem 1:** Given \`total_seconds = 135\`, compute the whole minutes and remaining seconds using \`//\` and \`%\`.

<details>
<summary>Show Hint</summary>
Divide by \`60\`: \`minutes = total_seconds // 60\` and \`seconds = total_seconds % 60\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
total_seconds = 135
minutes = total_seconds // 60
seconds = total_seconds % 60
print(f"{minutes}m {seconds}s")
\`\`\`

**Output:**
\`\`\`output
2m 15s
\`\`\`
</details>

**Problem 2:** Check the truthiness of \`[0, "", "0", [], [0], None]\` in a loop and print each item with its \`bool()\` result.

<details>
<summary>Show Hint</summary>
Iterate over the list and call \`bool(item)\` for each value. Remember \`"0"\` and \`[0]\` are non-empty!
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
samples = [0, "", "0", [], [0], None]
for item in samples:
    print(repr(item), "->", bool(item))
\`\`\`

**Output:**
\`\`\`output
0 -> False
'' -> False
'0' -> True
[] -> False
[0] -> True
None -> False
\`\`\`
</details>

---

## 3. Conditional Statements (\`if\`, \`elif\`, \`else\`)

### Definition
**Conditional statements** let a Python program choose which block of code to run based on whether one or more boolean conditions evaluate to \`True\`.

### Detailed Theory: What, Why & How It Works
- **What it is:** An \`if / elif / else\` chain evaluates conditions from **top to bottom** and executes **only the first matching branch**.
- **Why it matters:** Real software must react to inputs—checking whether a student passed the 70% chapter test gate, validating a password, or choosing a discount tier.
- **How execution flows:**

\`\`\`diagram
                 [ Evaluate if condition ]
                    /                \\
                 True                False
                 /                      \\
     [ Run if block ]        [ Evaluate elif condition ]
                                /                \\
                             True                False
                             /                      \\
                 [ Run elif block ]          [ Run else block ]
\`\`\`

- **Chained comparisons:** Python allows readable math-style bounds like \`70 <= score <= 100\` instead of \`score >= 70 and score <= 100\`.
- **Short-circuit evaluation:** In \`A and B\`, if \`A\` is falsy, \`B\` is never evaluated. In \`A or B\`, if \`A\` is truthy, \`B\` is never evaluated. This makes guards like \`if divisor != 0 and total / divisor > 5:\` safe against \`ZeroDivisionError\`.
- **Conditional (ternary) expression:** For a short two-way choice, write \`status = "Pass" if score >= 70 else "Retry"\`.

### Real-Life Example
Think of a **campus placement gate**: first check if the student cleared the aptitude test (\`if\`); otherwise check if they qualify for a retake (\`elif\`); otherwise direct them to the revision study plan (\`else\`). Exactly one path runs for each student.

### Syntax
\`\`\`python
if condition_1:
    # runs if condition_1 is truthy
    ...
elif condition_2:
    # runs if condition_1 was falsy and condition_2 is truthy
    ...
else:
    # runs if all above conditions were falsy
    ...

# Inline ternary expression
result = value_if_true if condition else value_if_false
\`\`\`

### Sample Program & Output
\`\`\`python
score = 78
attempts_left = 2

if score >= 90:
    grade = "Distinction"
elif 70 <= score < 90:
    grade = "Pass - Unlocked Next Chapter"
elif attempts_left > 0:
    grade = "Retry Recommended"
else:
    grade = "Review Notes First"

badge = "Ready" if score >= 70 else "Practice More"
print("Grade:", grade)
print("Badge:", badge)
\`\`\`

**Output:**
\`\`\`output
Grade: Pass - Unlocked Next Chapter
Badge: Ready
\`\`\`

### Line-by-Line Explanation
- **Line 1–2:** Sets sample \`score = 78\` and \`attempts_left = 2\`.
- **Line 4:** Checks \`score >= 90\`, which is \`False\` (\`78 < 90\`), so Python moves to the first \`elif\`.
- **Line 6–7:** Evaluates the chained comparison \`70 <= 78 < 90\` (\`True\`), assigns \`grade\`, and skips all remaining \`elif\`/\`else\` branches.
- **Line 13:** Uses a one-line conditional expression to set \`badge\` to \`"Ready"\`.
- **Line 14–15:** Prints both results.

### Key Points to Remember
- Order conditions from **most specific to least specific**; once one branch matches, later \`elif\` branches are skipped.
- Every \`if\`, \`elif\`, and \`else\` header must end with a colon (\`:\`), and its body must be indented consistently.
- Leverage **short-circuiting** to place safety checks (like \`x is not None\`) on the left of \`and\`.
- Avoid deep nesting (4+ levels of \`if\` inside \`if\`); use \`elif\` or early guard checks to stay readable.

### Common Mistakes
- **Writing \`else if\` instead of \`elif\`:** Python uses \`elif\`; \`else if\` raises a \`SyntaxError\`.
- **Using independent \`if\` statements when branches are mutually exclusive:** Multiple \`if\` statements can match at once and overwrite your result instead of stopping after the first match.
- **Wrong condition order:** Checking \`if score >= 50:\` before \`elif score >= 90:\` makes the \`90\` branch unreachable.

### Interview Questions & Answers
- **Q1: How does short-circuit evaluation work with \`and\` and \`or\` in Python?**
  **Answer:** Python stops evaluating as soon as the outcome is guaranteed. For \`A and B\`, if \`A\` is falsy, \`B\` is skipped and \`A\` is returned. For \`A or B\`, if \`A\` is truthy, \`B\` is skipped and \`A\` is returned.
- **Q2: Why is \`if 0 <= x <= 100:\` preferred over \`if x >= 0 and x <= 100:\`?**
  **Answer:** Chained comparisons are cleaner to read and evaluate the middle expression (\`x\`) only once.

### Practice Problems

**Problem 1:** Write a snippet that classifies \`n = -4\` as \`"Positive"\`, \`"Negative"\`, or \`"Zero"\`.

<details>
<summary>Show Hint</summary>
Use \`if n > 0:\`, \`elif n < 0:\`, and \`else:\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
n = -4
if n > 0:
    label = "Positive"
elif n < 0:
    label = "Negative"
else:
    label = "Zero"

print(n, "is", label)
\`\`\`

**Output:**
\`\`\`output
-4 is Negative
\`\`\`
</details>

**Problem 2:** Safely check whether \`total / count >= 70\` when \`count = 0\` without raising \`ZeroDivisionError\`, printing \`"No attempts yet"\` if \`count\` is \`0\`.

<details>
<summary>Show Hint</summary>
Put \`count > 0\` on the left of \`and\` so Python short-circuits before dividing by zero.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
total = 140
count = 0

if count > 0 and (total / count) >= 70:
    print("Average meets target")
elif count == 0:
    print("No attempts yet")
else:
    print("Keep practicing")
\`\`\`

**Output:**
\`\`\`output
No attempts yet
\`\`\`
</details>

---

## 4. Loops & Loop Control (\`for\`, \`while\`, \`range\`, \`enumerate\`, \`break\`, \`continue\`, \`for-else\`)

### Definition
**Loops** repeat a block of code automatically—either for every item in a sequence (\`for\`) or for as long as a condition stays true (\`while\`)—while **loop control keywords** (\`break\`, \`continue\`, \`else\`) steer how and when iteration finishes.

### Detailed Theory: What, Why & How It Works
- **What it is:** Instead of copying the same lines ten times, loops let you process collections of any size cleanly.
- **Why it matters:** Searching records, summing scores, retrying user input, and scanning files all rely on loops.
- **How Python's loop tools work:**
  1. **\`for item in iterable:\`** pulls items one by one directly from strings, lists, tuples, or \`range()\`.
  2. **\`range(start, stop, step)\`** generates numbers lazily starting at \`start\`, stepping by \`step\`, and stopping **before** \`stop\` (so \`list(range(2, 10, 3))\` is \`[2, 5, 8]\`).
  3. **\`enumerate(iterable, start=0)\`** yields \`(index, value)\` pairs so you never need manual index counters like \`i += 1\`.
  4. **\`while condition:\`** repeats while \`condition\` stays truthy—always ensure something inside the loop moves it toward termination.
  5. **\`break\` vs. \`continue\` vs. \`pass\`:**
     - \`break\` exits the innermost loop immediately.
     - \`continue\` skips the rest of the current iteration and jumps to the next iteration.
     - \`pass\` does nothing (syntactic placeholder).
  6. **Loop \`else:\` clause:** Unique to Python—an \`else:\` block attached to \`for\` or \`while\` runs **only if the loop finished normally without hitting \`break\`**. It is ideal for search loops ("if not found").

| Construct | Best Used When | Key Behavior |
| --- | --- | --- |
| \`for ... in ...\` | You have a sequence or known count | Iterates directly over items; no manual counter needed |
| \`while ...\` | Repetition depends on a dynamic condition | Runs until condition becomes falsy (watch for infinite loops!) |
| \`break\` | Target found or stop condition reached | Exits the loop immediately and skips loop \`else:\` |
| \`continue\` | Invalid/skippable item encountered | Skips remaining body for this item and moves to next |
| \`for ... else:\` | Searching for a match in a loop | \`else:\` runs **only** when \`break\` was never executed |

### Real-Life Example
Imagine checking roll numbers on an attendance sheet to see if student **104** is present:
- You scan each name (\`for\`).
- If a line is blank, you skip it (\`continue\`).
- The moment you spot **104**, you stop scanning (\`break\`).
- Only if you reach the bottom of the page without ever stopping (\`else:\`) do you mark **104** absent.

### Syntax
\`\`\`python
# For loop with range
for num in range(start, stop, step):
    ...

# For loop with index + value
for idx, value in enumerate(items, start=1):
    ...

# Search loop with break + else
for item in items:
    if item == target:
        break
else:
    # runs ONLY if break never ran
    ...

# While loop
while condition:
    ...
\`\`\`

### Sample Program & Output
\`\`\`python
print("Step sequence:", list(range(2, 10, 3)))

scores = [65, -1, 82, 91]
for idx, score in enumerate(scores, start=1):
    if score < 0:
        continue
    print(f"Attempt {idx}: {score}%")

target = 88
for score in scores:
    if score == target:
        print("Found exact target!")
        break
else:
    print(f"Target {target} not found in attempts.")
\`\`\`

**Output:**
\`\`\`output
Step sequence: [2, 5, 8]
Attempt 1: 65%
Attempt 3: 82%
Attempt 4: 91%
Target 88 not found in attempts.
\`\`\`

### Line-by-Line Explanation
- **Line 1:** Converts \`range(2, 10, 3)\` into a list: starts at \`2\`, adds \`3\` each step, stops before \`10\` -> \`[2, 5, 8]\`.
- **Line 3–4:** Iterates over \`scores\` using \`enumerate(..., start=1)\` to get 1-based attempt numbers alongside each value.
- **Line 5–6:** When \`score\` is \`-1\` (Attempt 2), \`continue\` skips the \`print\` and advances immediately to Attempt 3.
- **Line 7:** Prints valid scores for Attempts 1, 3, and 4.
- **Line 9–15:** Searches for \`88\`. Because \`break\` never runs, the loop finishes normally and Python executes the \`else:\` block on Line 15.

### Key Points to Remember
- \`range(stop)\` runs from \`0\` up to \`stop - 1\`—the \`stop\` boundary is always **exclusive**.
- Prefer \`for idx, val in enumerate(seq):\` over \`for i in range(len(seq)):\`.
- A loop \`else:\` means **"no break occurred"**—not "the loop ran zero times".
- In \`while\` loops, double-check that the loop variable updates on every path (including before any \`continue\`) so it cannot hang forever.

### Common Mistakes
- **Off-by-one errors with \`range()\`:** Writing \`range(1, 5)\` gives \`1, 2, 3, 4\` (not \`5\`). Use \`range(1, 6)\` to include \`5\`.
- **Misunderstanding \`for ... else\`:** Thinking \`else\` runs when the loop finishes after a \`break\`. In fact, \`break\` **skips** \`else\`.
- **Infinite \`while\` loops:** Forgetting \`count += 1\` or placing \`continue\` before the increment causes the condition to stay \`True\` forever.
- **Modifying a list while iterating over it:** Removing elements from a list inside \`for x in my_list:\` skips items; iterate over a copy (\`my_list[:]\`) or build a new list instead.

### Interview Questions & Answers
- **Q1: When does the \`else\` block of a \`for\` or \`while\` loop execute?**
  **Answer:** It executes only when the loop terminates normally by exhausting the iterable (or when the \`while\` condition becomes \`False\`), **without** encountering a \`break\` statement.
- **Q2: What is the difference between \`break\`, \`continue\`, and \`pass\`?**
  **Answer:** \`break\` exits the entire enclosing loop immediately; \`continue\` skips only the rest of the current iteration and moves to the next one; \`pass\` does nothing and simply serves as a syntactic placeholder.
- **Q3: Why is \`enumerate()\` preferred over \`range(len(items))\`?**
  **Answer:** \`enumerate()\` unpacks both index and element directly in one step, works on any iterable (even generators that have no \`len()\`), and avoids noisy \`items[i]\` indexing.

### Practice Problems

**Problem 1:** Print all numbers from \`1\` to \`15\` that are divisible by \`3\`, using \`range()\`, and also print their sum.

<details>
<summary>Show Hint</summary>
Start \`range\` at \`3\`, stop at \`16\` (exclusive), and use step \`3\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
multiples = list(range(3, 16, 3))
total = 0
for n in multiples:
    total += n

print("Multiples of 3:", multiples)
print("Sum:", total)
\`\`\`

**Output:**
\`\`\`output
Multiples of 3: [3, 6, 9, 12, 15]
Sum: 45
\`\`\`
</details>

**Problem 2:** Check whether \`num = 29\` is a prime number using a \`for ... else\` loop.

<details>
<summary>Show Hint</summary>
Test divisors from \`2\` up to \`int(num ** 0.5) + 1\`. If any divisor divides \`num\` evenly (\`num % d == 0\`), print not prime and \`break\`; otherwise let the \`else:\` branch declare it prime.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
num = 29
if num < 2:
    print(f"{num} is not prime")
else:
    for d in range(2, int(num ** 0.5) + 1):
        if num % d == 0:
            print(f"{num} is divisible by {d} (not prime)")
            break
    else:
        print(f"{num} is prime")
\`\`\`

**Output:**
\`\`\`output
29 is prime
\`\`\`
</details>
`;
