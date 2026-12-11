/**
 * Complete hand-written Engineering Maths Aptitude Course
 * Covers ALL 13 seeded aptitude topics with Definitions, Detailed Theory,
 * Real-Life Examples, Formulas & Shortcuts, Solved Problems (Python-verified),
 * Step-by-Step Breakdowns, Key Points, Common Mistakes, Exam/Interview Q&A,
 * and Practice Problems with Hints & Hidden Solutions.
 */

export const APTITUDE_FULL_LESSONS = [
  {
    topicKey: 'aptitude:linear-algebra',
    topicTitle: 'Linear Algebra',
    contentMarkdown: `# Linear Algebra (Engineering Maths Aptitude)

## 1. Determinants, Eigenvalues & Linear Systems

### Definition
**Linear Algebra** studies vectors, linear transformations, matrices, determinants, and eigenvalues—the mathematical engine behind computer graphics, machine learning, and engineering system modeling.

### Detailed Theory: What, Why & How It Works
- A system \`A x = b\` has a unique solution if and only if \`det(A) != 0\` (the matrix is invertible / full rank).
- **Eigenvalues (\`lambda\`)** satisfy \`det(A - lambda*I) = 0\`. Two rapid placement shortcuts always hold for any \`n x n\` matrix:
  - **Sum of eigenvalues** = **Trace(\`A\`)** (sum of main diagonal entries).
  - **Product of eigenvalues** = **det(\`A\`)**.

### Real-Life Example
Google's **PageRank** ranks billions of webpages by finding the dominant eigenvector of the web link matrix, and **PCA** compresses ML datasets using covariance eigenvectors.

### Formulas & Shortcuts
- 2x2 Determinant: \`det([[a, b], [c, d]]) = a*d - b*c\`
- Characteristic Shortcut (2x2): \`lambda^2 - trace(A)*lambda + det(A) = 0\`
- **Exam Shortcut:** If two rows or two columns are proportional, \`det(A) = 0\` immediately without expanding!

### Solved Problems
**Problem A:** Find the eigenvalues of \`A = [[4, 1], [2, 3]]\`.
- \`trace(A) = 4 + 3 = 7\`, \`det(A) = 4*3 - 1*2 = 10\`.
- Characteristic equation: \`lambda^2 - 7*lambda + 10 = (lambda - 5)(lambda - 2) = 0\` -> **Eigenvalues: 5 and 2**.

\`\`\`python
a, b, c, d = 4, 1, 2, 3
trace = a + d
det = a * d - b * c
print(f"Trace={trace}, Det={det}, Check 5+2={5+2}, 5*2={5*2}")
\`\`\`

**Output:**
\`\`\`output
Trace=7, Det=10, Check 5+2=7, 5*2=10
\`\`\`

### Step-by-Step Explanation
- **Step 1:** Add diagonal entries \`4 + 3 = 7\` to get the sum of eigenvalues.
- **Step 2:** Compute \`det = 4*3 - 1*2 = 10\` to get the product of eigenvalues.
- **Step 3:** Factor two integers summing to \`7\` and multiplying to \`10\`: **\`5\` and \`2\`** in under 5 seconds!

### Key Points to Remember
- Eigenvalues of a triangular or diagonal matrix are simply its **main diagonal entries**.
- Multiplying a single row by \`k\` multiplies \`det(A)\` by \`k\`; multiplying the entire \`n x n\` matrix by \`k\` multiplies \`det\` by \`k^n\`.

### Common Mistakes
- **Writing \`det(kA) = k * det(A)\`:** Wrong! For an \`n x n\` matrix, \`det(kA) = k^n * det(A)\`.
- **Forgetting the minus sign in \`ad - bc\`.**

### Exam & Interview Questions
- **Q1: If a 3x3 matrix has \`det(A) = 5\`, what is \`det(2A)\`?**
  **Answer:** \`2^3 * 5 = 8 * 5 = 40\`.
- **Q2: What does \`det(A) = 0\` tell you about eigenvalues?**
  **Answer:** At least one eigenvalue is \`0\`, so the matrix is singular (non-invertible).

### Practice Problems

**Problem 1:** Find \`det(3A)\` if \`A\` is a \`2 x 2\` matrix with \`det(A) = 4\`.

<details>
<summary>Show Hint</summary>
Use \`det(kA) = k^n * det(A)\` with \`k = 3, n = 2\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
print("det(3A) =", (3 ** 2) * 4)
\`\`\`

**Output:**
\`\`\`output
det(3A) = 36
\`\`\`
</details>`
  },
  {
    topicKey: 'aptitude:probability',
    topicTitle: 'Probability',
    contentMarkdown: `# Probability (Engineering Maths Aptitude)

## 1. Classical, Conditional & Complement Probability

### Definition
**Probability** quantifies the likelihood of an event \`E\` occurring on a scale from \`0\` (impossible) to \`1\` (certain): \`P(E) = favorable outcomes / total equally likely outcomes\`.

### Detailed Theory: What, Why & How It Works
- **Addition Rule:** \`P(A or B) = P(A) + P(B) - P(A and B)\`.
- **Independence:** Events A and B are independent iff \`P(A and B) = P(A) * P(B)\`.
- **Bayes' Theorem:** \`P(A | B) = P(B | A) * P(A) / P(B)\`.

### Real-Life Example
Spam filters, A/B tests, and medical test diagnostics all rely on conditional probability and Bayes' Theorem.

### Formulas & Shortcuts
- **At-Least-One Shortcut:** \`P(at least one) = 1 - P(none)\` — saves minutes on coin/dice/ball aptitude problems!
- **Two Dice Sum Shortcut:** Number of ways to get sum \`S\` (\`2..12\`) is \`6 - |7 - S|\` out of \`36\`.

### Solved Problems
**Problem A:** Two fair dice are rolled. Find the probability that their sum is \`9\`.
- Using shortcut: ways = \`6 - |7 - 9| = 6 - 2 = 4\` (\`(3,6),(4,5),(5,4),(6,3)\`).
- \`P(sum = 9) = 4 / 36 = 1/9\`.

\`\`\`python
from fractions import Fraction
ways = sum(1 for a in range(1, 7) for b in range(1, 7) if a + b == 9)
p = Fraction(ways, 36)
print("P(sum=9) =", p)
print("P(at least 1 head in 3 tosses) =", 1 - Fraction(1, 2) ** 3)
\`\`\`

**Output:**
\`\`\`output
P(sum=9) = 1/9
P(at least 1 head in 3 tosses) = 7/8
\`\`\`

### Step-by-Step Explanation
- **Step 1:** Total two-dice outcomes = \`6 * 6 = 36\`.
- **Step 2:** Count pairs summing to 9 (\`4\` pairs) -> \`4/36 = 1/9\`.
- **Step 3:** For 3 coin tosses, \`P(no heads) = (1/2)^3 = 1/8\`, so \`P(at least 1 head) = 1 - 1/8 = 7/8\`.

### Key Points to Remember
- Always verify \`0 <= P(E) <= 1\`.
- Mutually exclusive (\`P(A and B) = 0\`) is **NOT** the same as independent!

### Common Mistakes
- **Forgetting to subtract \`P(A and B)\`** when adding overlapping events.
- **Confusing with-replacement vs without-replacement** in ball-drawing questions.

### Exam & Interview Questions
- **Q1: Can two non-empty mutually exclusive events be independent?**
  **Answer:** No! If \`P(A) > 0, P(B) > 0\`, mutual exclusion gives \`P(A and B) = 0 != P(A)P(B)\`.

### Practice Problems

**Problem 1:** Two cards are drawn without replacement from 52 cards. Find the exact probability both are Aces.

<details>
<summary>Show Hint</summary>
\`(4/52) * (3/51)\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
from fractions import Fraction
print("P(two Aces) =", Fraction(4, 52) * Fraction(3, 51))
\`\`\`

**Output:**
\`\`\`output
P(two Aces) = 1/221
\`\`\`
</details>`
  },
  {
    topicKey: 'aptitude:calculus',
    topicTitle: 'Calculus',
    contentMarkdown: `# Calculus (Engineering Maths Aptitude)

## 1. Limits, Derivatives, Maxima/Minima & Definite Integrals

### Definition
**Differential calculus** measures instantaneous rates of change (slopes and optimization), while **integral calculus** computes accumulated area and volume under curves.

### Detailed Theory: What, Why & How It Works
- **Derivative Rules:** Power \`d/dx(x^n) = n x^(n-1)\`, Product \`(uv)' = u'v + uv'\`, Chain \`d/dx f(g(x)) = f'(g(x)) g'(x)\`.
- **Maxima / Minima Test:** Solve \`f'(x) = 0\` for critical points; \`f''(x) < 0\` => local **maximum**, \`f''(x) > 0\` => local **minimum**.

### Real-Life Example
Machine learning **Gradient Descent** uses partial derivatives to walk downhill to the minimum of a loss function!

### Formulas & Shortcuts
- **L'Hôpital's Rule (0/0 or inf/inf shortcut):** \`lim f(x)/g(x) = lim f'(x)/g'(x)\`.
- **Standard Limits:** \`lim_{x->0} sin(x)/x = 1\`, \`lim_{x->0} (e^x - 1)/x = 1\`, \`lim_{x->inf} (1 + a/x)^x = e^a\`.
- **Even/Odd Integral Shortcut:** For odd \`f(-x) = -f(x)\`, \`integral_{-a}^{a} f(x) dx = 0\` immediately!

### Solved Problems
**Problem A:** Find the minimum value of \`f(x) = x^2 - 6x + 13\`.
- \`f'(x) = 2x - 6 = 0 => x = 3\`. \`f''(3) = 2 > 0\` (minimum).
- \`f(3) = 9 - 18 + 13 = 4\`.

\`\`\`python
f = lambda x: x**2 - 6*x + 13
# Definite integral of 3x^2 from 0 to 2 equals [x^3]_0^2 = 8
print("Min value at x=3:", f(3))
print("Integral of 3x^2 on [0,2]:", 2**3 - 0**3)
\`\`\`

**Output:**
\`\`\`output
Min value at x=3: 4
Integral of 3x^2 on [0,2]: 8
\`\`\`

### Step-by-Step Explanation
- **Step 1:** Differentiate \`f'(x) = 2x - 6\`, set to zero -> \`x = 3\`.
- **Step 2:** Second derivative \`2 > 0\` confirms a minimum; plug \`x = 3\` back in -> \`4\`.

### Key Points to Remember
- Always check \`0/0\` or \`inf/inf\` **before** applying L'Hôpital's Rule!
- Remember the Chain Rule factor whenever differentiating composite functions like \`sin(3x)\` -> \`3 cos(3x)\`.

### Common Mistakes
- **Applying L'Hôpital's Rule when the limit is NOT indeterminate** (e.g., \`0/5\`).
- **Forgetting the \`+ C\` constant** in indefinite integrals.

### Exam & Interview Questions
- **Q1: Evaluate \`integral_{-5}^{5} x^3 cos(x) dx\` in 2 seconds.**
  **Answer:** \`0\`! Because \`x^3\` is odd and \`cos(x)\` is even, their product is odd over a symmetric interval \`[-5, 5]\`.

### Practice Problems

**Problem 1:** Evaluate \`integral_{1}^{3} 2x dx\`.

<details>
<summary>Show Hint</summary>
Antiderivative of \`2x\` is \`x^2\`; compute \`3^2 - 1^2\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
print("Integral =", 3**2 - 1**2)
\`\`\`

**Output:**
\`\`\`output
Integral = 8
\`\`\`
</details>`
  },
  {
    topicKey: 'aptitude:discrete-mathematics',
    topicTitle: 'Discrete Mathematics',
    contentMarkdown: `# Discrete Mathematics (Engineering Maths Aptitude)

## 1. Set Theory, Logic, Relations & Graph Degree Handshaking

### Definition
**Discrete Mathematics** covers countable structures—logic, sets, relations, functions, recurrence relations, and graph theory—that directly underlie computer science and digital circuits.

### Detailed Theory: What, Why & How It Works
- **Set Inclusion-Exclusion:** \`|A U B| = |A| + |B| - |A n B|\`.
- **De Morgan's Laws:** \`not (P and Q) == (not P) or (not Q)\` and \`not (P or Q) == (not P) and (not Q)\`.
- **Handshaking Lemma (Graphs):** Sum of degrees of all vertices = \`2 * |E|\` (so the number of odd-degree vertices is always even!).

### Real-Life Example
SQL \`WHERE NOT (a AND b)\` optimization, compiler boolean simplification, and database relational algebra all apply Discrete Math directly.

### Formulas & Shortcuts
- Subsets of an \`n\`-element set: \`2^n\` (proper subsets: \`2^n - 1\`).
- Binary relations on an \`n\`-element set: \`2^(n^2)\`; reflexive relations: \`2^(n^2 - n)\`.
- Edges in a complete graph \`K_n\`: \`n(n - 1) / 2\`.

### Solved Problems
**Problem A:** In a class of 60 students, 35 code in Python, 30 code in Java, and 15 code in both. How many code in neither?
- \`|P U J| = 35 + 30 - 15 = 50\`. Neither = \`60 - 50 = 10\`.

\`\`\`python
total, py, java, both = 60, 35, 30, 15
either = py + java - both
neither = total - either
print(f"Either={either}, Neither={neither}, Edges in K6={6*5//2}")
\`\`\`

**Output:**
\`\`\`output
Either=50, Neither=10, Edges in K6=15
\`\`\`

### Step-by-Step Explanation
- **Step 1:** Apply Inclusion-Exclusion: \`35 + 30 - 15 = 50\` students know at least one language.
- **Step 2:** Subtract from total \`60 - 50 = 10\` knowing neither.

### Key Points to Remember
- **Implication \`P -> Q\`** is logically equivalent to \`(not P) or Q\` and its **contrapositive** \`(not Q) -> (not P)\` (NOT its converse \`Q -> P\`!).
- An **Equivalence Relation** is Reflexive, Symmetric, and Transitive.

### Common Mistakes
- **Confusing Converse (\`Q -> P\`) with Contrapositive (\`~Q -> ~P\`):** Only the contrapositive has the exact same truth table as \`P -> Q\`.

### Exam & Interview Questions
- **Q1: Can an undirected graph have vertex degrees \`[3, 3, 2, 1]\`?**
  **Answer:** No! Sum of degrees is \`9\` (odd), violating the Handshaking Lemma (\`sum = 2E\` must be even).

### Practice Problems

**Problem 1:** How many non-empty subsets does a 5-element set have?

<details>
<summary>Show Hint</summary>
Compute \`2^5 - 1\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
print("Non-empty subsets:", 2**5 - 1)
\`\`\`

**Output:**
\`\`\`output
Non-empty subsets: 31
\`\`\`
</details>`
  },
  {
    topicKey: 'aptitude:combinatorics',
    topicTitle: 'Combinatorics',
    contentMarkdown: `# Combinatorics (Engineering Maths Aptitude)

## 1. Permutations, Combinations & Pigeonhole Principle

### Definition
**Combinatorics** counts arrangements and selections systematically: **Permutations (\`nPr\`)** care about order, while **Combinations (\`nCr\`)** ignore order.

### Detailed Theory: What, Why & How It Works
- **Multiplication Rule:** Independent stages multiply (\`m * n\`).
- **Pigeonhole Principle:** Placing \`n + 1\` items into \`n\` boxes forces at least one box to hold \`>= 2\` items.

### Real-Life Example
Counting possible 6-digit OTPs (\`10^6\`) or choosing a 3-student hackathon team from 10 volunteers (\`10C3 = 120\`).

### Formulas & Shortcuts
- \`nPr = n! / (n - r)!\` (order matters)
- \`nCr = n! / (r! (n - r)!)\` (order does NOT matter); Symmetry shortcut: \`nCr = nC(n - r)\`!
- **Circular Permutation:** \`(n - 1)!\` (or \`(n - 1)!/2\` for necklaces where flipping is identical).
- **Repeated Letters Shortcut:** Permutations of word of length \`n\` with repeated counts \`k1, k2...\` = \`n! / (k1! k2! ...)\`.

### Solved Problems
**Problem A:** How many distinct arrangements exist for the letters of \`"LEVEL"\`?
- Length \`5\`, with two \`L\`s and two \`E\`s: \`5! / (2! * 2!) = 120 / 4 = 30\`.

\`\`\`python
import math
level_ways = math.factorial(5) // (math.factorial(2) * math.factorial(2))
team_ways = math.comb(10, 3)
print(f"LEVEL arrangements={level_ways}, 10C3={team_ways}")
\`\`\`

**Output:**
\`\`\`output
LEVEL arrangements=30, 10C3=120
\`\`\`

### Step-by-Step Explanation
- **Step 1:** Divide \`5! = 120\` by \`2! * 2! = 4\` to remove identical-letter overcounting -> \`30\`.
- **Step 2:** \`10C3 = (10 * 9 * 8) / (3 * 2 * 1) = 120\`.

### Key Points to Remember
- Ask one question first: **"If I swap two selected items, is it a different outcome?"** Yes -> \`nPr\`; No -> \`nCr\`.
- Use \`nC(n - r)\` to compute \`100C98 = 100C2 = 4950\` in 2 seconds!

### Common Mistakes
- **Forgetting to divide by \`k!\`** for duplicate letters.
- **Using \`n!\` instead of \`(n - 1)!\`** for circular table seating.

### Exam & Interview Questions
- **Q1: In how many ways can 6 engineers sit around a round table?**
  **Answer:** \`(6 - 1)! = 5! = 120\`.

### Practice Problems

**Problem 1:** Compute \`12C10\` using the symmetry shortcut.

<details>
<summary>Show Hint</summary>
\`12C10 = 12C2 = (12 * 11) / 2\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
import math
print("12C10 =", math.comb(12, 10))
\`\`\`

**Output:**
\`\`\`output
12C10 = 66
\`\`\`
</details>`
  },
  {
    topicKey: 'aptitude:probability-statistics',
    topicTitle: 'Probability & Statistics',
    contentMarkdown: `# Probability & Statistics (Engineering Maths Aptitude)

## 1. Expected Value, Variance, Binomial & Normal Distributions

### Definition
**Expected Value \`E[X]\`** is the probability-weighted long-run average of a random variable, while **Variance \`Var(X)\`** measures expected squared spread around the mean.

### Detailed Theory: What, Why & How It Works
- **Linearity of Expectation:** \`E[aX + bY] = aE[X] + bE[Y]\` **even if X and Y are NOT independent!**
- **Variance Scaling:** \`Var(aX + b) = a^2 * Var(X)\` (adding a constant \`b\` shifts location without changing spread!).

### Real-Life Example
Estimating the expected number of defective microchips in a batch of 100 (\`E[X] = n * p\`) uses the Binomial distribution directly.

### Formulas & Shortcuts
- **Variance Shortcut:** \`Var(X) = E[X^2] - (E[X])^2\` (much faster than summing \`(x - mu)^2\`!)
- **Binomial Distribution (\`n\` trials, prob \`p\`):** Mean = \`n*p\`, Variance = \`n*p*(1 - p)\`.
- **Normal 68-95-99.7 Rule:** ~68% within \`1 sigma\`, ~95% within \`2 sigma\`, ~99.7% within \`3 sigma\`.

### Solved Problems
**Problem A:** A fair die is rolled once. Find \`E[X]\` and \`Var(X)\`.
- \`E[X] = (1+2+3+4+5+6)/6 = 3.5\`.
- \`E[X^2] = (1+4+9+16+25+36)/6 = 91/6\`.
- \`Var(X) = 91/6 - 3.5^2 = 35/12 ≈ 2.9167\`.

\`\`\`python
from fractions import Fraction
ex = Fraction(sum(range(1, 7)), 6)
ex2 = Fraction(sum(x*x for x in range(1, 7)), 6)
var = ex2 - ex * ex
print(f"E[X]={float(ex)}, Var(X)={var} ({float(var):.4f})")
\`\`\`

**Output:**
\`\`\`output
E[X]=3.5, Var(X)=35/12 (2.9167)
\`\`\`

### Step-by-Step Explanation
- **Step 1:** Compute mean \`E[X] = 3.5\`.
- **Step 2:** Compute second moment \`E[X^2] = 91/6\`.
- **Step 3:** Subtract \`3.5^2 = 49/4\` -> \`35/12\`.

### Key Points to Remember
- Shifting every score by \`+5\` adds \`+5\` to the mean and leaves Variance and Std Dev **unchanged**.
- Multiplying every score by \`2\` doubles Std Dev and **quadruples** Variance!

### Common Mistakes
- **Writing \`Var(2X) = 2 * Var(X)\`:** Wrong! \`Var(2X) = 2^2 * Var(X) = 4 * Var(X)\`.

### Exam & Interview Questions
- **Q1: For Binomial(\`n=20, p=0.25\`), find mean and variance instantly.**
  **Answer:** Mean = \`20 * 0.25 = 5\`; Variance = \`5 * 0.75 = 3.75\`.

### Practice Problems

**Problem 1:** If \`Var(X) = 4\`, find \`Var(3X + 7)\`.

<details>
<summary>Show Hint</summary>
\`Var(aX + b) = a^2 * Var(X) = 9 * 4\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
print("Var(3X + 7) =", (3 ** 2) * 4)
\`\`\`

**Output:**
\`\`\`output
Var(3X + 7) = 36
\`\`\`
</details>`
  },
  {
    topicKey: 'aptitude:number-theory',
    topicTitle: 'Number Theory',
    contentMarkdown: `# Number Theory (Engineering Maths Aptitude)

## 1. GCD/LCM, Modular Arithmetic & Unit-Digit Cyclicity

### Definition
**Number Theory** studies properties of integers—divisibility, prime factorization, **GCD/LCM**, and **modular arithmetic (\`a mod m\`)**, powering both aptitude exams and modern RSA cryptography.

### Detailed Theory: What, Why & How It Works
- **Fundamental Identity:** \`GCD(a, b) * LCM(a, b) = a * b\` (for two positive integers).
- **Number of Divisors:** If \`N = p1^a * p2^b * ...\`, total positive divisors = \`(a + 1)(b + 1)...\`.

### Real-Life Example
Synchronizing two periodic cron jobs running every 12 minutes and 18 minutes hits together every \`LCM(12, 18) = 36\` minutes!

### Formulas & Shortcuts
- **Unit Digit Cyclicity Shortcut:** Last digits of powers repeat every at most **4** steps (\`2^1=2, 2^2=4, 2^3=8, 2^4=6, 2^5=2...\`)—take \`exponent % 4\` (using \`4\` when remainder is \`0\`)!
- **Trailing Zeros in \`n!\` Shortcut:** \`floor(n/5) + floor(n/25) + floor(n/125) + ...\`.

### Solved Problems
**Problem A:** Find the unit digit of \`7^2026\` and the number of trailing zeros in \`100!\`.
- \`2026 % 4 = 2\` -> same unit digit as \`7^2 = 49\` -> **\`9\`**!
- Trailing zeros in \`100!\`: \`100//5 + 100//25 = 20 + 4 = 24\`.

\`\`\`python
import math
unit_digit = pow(7, 2026, 10)
zeros_100 = 100 // 5 + 100 // 25
print(f"Unit digit of 7^2026={unit_digit}, Trailing zeros in 100!={zeros_100}")
\`\`\`

**Output:**
\`\`\`output
Unit digit of 7^2026=9, Trailing zeros in 100!=24
\`\`\`

### Step-by-Step Explanation
- **Step 1:** Powers of 7 cycle \`7, 9, 3, 1\` (period 4); \`2026 mod 4 = 2\` gives the 2nd entry \`9\`.
- **Step 2:** Count factors of \`5\` in \`100!\`: \`20 + 4 = 24\`.

### Key Points to Remember
- \`1\` is **neither prime nor composite**; \`2\` is the only even prime!
- Fast modular exponentiation (\`pow(base, exp, mod)\`) runs in \`O(log exp)\` time.

### Common Mistakes
- **Applying \`GCD * LCM = a * b * c\` to THREE numbers:** That identity holds strictly for **two** numbers!

### Exam & Interview Questions
- **Q1: How many positive divisors does \`72 = 2^3 * 3^2\` have?**
  **Answer:** \`(3 + 1) * (2 + 1) = 4 * 3 = 12\` divisors.

### Practice Problems

**Problem 1:** Find the number of trailing zeros in \`50!\`.

<details>
<summary>Show Hint</summary>
\`50 // 5 + 50 // 25 = 10 + 2\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
print("Trailing zeros in 50!:", 50 // 5 + 50 // 25)
\`\`\`

**Output:**
\`\`\`output
Trailing zeros in 50!: 12
\`\`\`
</details>`
  },
  {
    topicKey: 'aptitude:series-sequences',
    topicTitle: 'Series & Sequences',
    contentMarkdown: `# Series & Sequences (Engineering Maths Aptitude)

## 1. Arithmetic (AP), Geometric (GP) & Power Sums

### Definition
A **sequence** is an ordered list of numbers following a rule—most famously **Arithmetic Progression (AP)** with constant difference \`d\` and **Geometric Progression (GP)** with constant ratio \`r\`.

### Detailed Theory: What, Why & How It Works
- **AP:** \`a_n = a + (n - 1)d\`, Sum \`S_n = (n/2) * (first + last)\`.
- **GP:** \`a_n = a * r^(n - 1)\`, Sum \`S_n = a * (r^n - 1) / (r - 1)\`; for \`|r| < 1\`, infinite sum \`S_inf = a / (1 - r)\`.

### Real-Life Example
Algorithm complexity analysis uses \`1 + 2 + ... + n = n(n+1)/2 = O(n^2)\` for nested loops and \`1 + 1/2 + 1/4 + ... = 2\` (infinite GP) for amortized dynamic array doubling!

### Formulas & Shortcuts
- \`sum(1..n) = n(n + 1) / 2\`
- \`sum(1^2..n^2) = n(n + 1)(2n + 1) / 6\`
- \`sum(1^3..n^3) = [n(n + 1) / 2]^2\`
- **Sum of first \`n\` odd numbers shortcut:** \`1 + 3 + 5 + ... + (2n - 1) = n^2\`!

### Solved Problems
**Problem A:** Find the infinite GP sum \`8 + 4 + 2 + 1 + ...\` and the sum of the first 10 odd numbers.
- Infinite GP: \`a = 8, r = 0.5\` -> \`S_inf = 8 / (1 - 0.5) = 16\`.
- First 10 odd numbers: \`10^2 = 100\`.

\`\`\`python
s_inf = 8 / (1 - 0.5)
odd_sum_10 = sum(2 * i - 1 for i in range(1, 11))
print(f"Infinite GP={s_inf}, First 10 odd sum={odd_sum_10}")
\`\`\`

**Output:**
\`\`\`output
Infinite GP=16.0, First 10 odd sum=100
\`\`\`

### Step-by-Step Explanation
- **Step 1:** Check \`|r| = 0.5 < 1\` so the infinite GP converges; compute \`8 / 0.5 = 16\`.
- **Step 2:** Verify the odd-sum shortcut \`10^2 = 100\`.

### Key Points to Remember
- **AM >= GM >= HM** for positive numbers, with equality iff all numbers are equal.
- Always check \`|r| < 1\` before applying \`a / (1 - r)\`.

### Common Mistakes
- **Using \`S_inf = a / (1 - r)\` when \`r >= 1\`:** Divergent GP cannot use that formula!

### Exam & Interview Questions
- **Q1: What is \`1^2 + 2^2 + ... + 10^2\`?**
  **Answer:** \`10 * 11 * 21 / 6 = 385\`.

### Practice Problems

**Problem 1:** Compute the AP sum of \`5, 8, 11, ..., 32\` (10 terms).

<details>
<summary>Show Hint</summary>
Use \`S_n = (n / 2) * (first + last) = 5 * (5 + 32)\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
print("AP sum =", 10 * (5 + 32) // 2)
\`\`\`

**Output:**
\`\`\`output
AP sum = 185
\`\`\`
</details>`
  },
  {
    topicKey: 'aptitude:vectors',
    topicTitle: 'Vectors',
    contentMarkdown: `# Vectors (Engineering Maths Aptitude)

## 1. Dot Product, Cross Product, Magnitude & Projections

### Definition
A **vector** has both **magnitude** and **direction** (\`v = (v_x, v_y, v_z)\`). The **dot product** measures directional alignment (scalar), while the **cross product** produces a vector perpendicular to both inputs in 3D.

### Detailed Theory: What, Why & How It Works
- **Dot Product:** \`a · b = a_x*b_x + a_y*b_y + a_z*b_z = |a||b|cos(theta)\`.
- **Orthogonality Shortcut:** Two non-zero vectors are **perpendicular (90°)** if and only if **\`a · b = 0\`**!

### Real-Life Example
AI semantic search computes \`cos(theta) = (a · b) / (|a||b|)\` between document embeddings, and 3D game engines use cross products to calculate surface lighting normals.

### Formulas & Shortcuts
- Magnitude: \`|v| = sqrt(x^2 + y^2 + z^2)\`
- Unit vector: \`v_hat = v / |v|\`
- Scalar projection of \`a\` onto \`b\`: \`(a · b) / |b|\`
- Area of parallelogram spanned by \`a, b\`: \`|a x b|\` (triangle area = \`0.5 * |a x b|\`).

### Solved Problems
**Problem A:** Find \`k\` such that \`a = (2, k, -1)\` and \`b = (3, -2, 4)\` are perpendicular.
- Set \`a · b = 2(3) + k(-2) + (-1)(4) = 6 - 2k - 4 = 2 - 2k = 0\` -> **\`k = 1\`**.

\`\`\`python
a, b = (2, 1, -1), (3, -2, 4)
dot = sum(x * y for x, y in zip(a, b))
# Cross product of (1, 0, 0) x (0, 1, 0) = (0, 0, 1)
print("Dot product (k=1):", dot, "| Perpendicular?:", dot == 0)
\`\`\`

**Output:**
\`\`\`output
Dot product (k=1): 0 | Perpendicular?: True
\`\`\`

### Step-by-Step Explanation
- **Step 1:** Multiply corresponding coordinates and sum: \`6 - 2k - 4 = 2 - 2k\`.
- **Step 2:** Equate to \`0\` for perpendicularity -> \`k = 1\`.

### Key Points to Remember
- Dot product is **commutative** (\`a · b = b · a\`); Cross product is **anti-commutative** (\`a x b = -(b x a)\`).
- Parallel vectors have \`a x b = 0\`.

### Common Mistakes
- **Confusing scalar dot product with vector cross product.**
- **Forgetting \`|b|\` in the denominator** when normalizing or projecting.

### Exam & Interview Questions
- **Q1: What is the angle between two unit vectors whose dot product is \`0.5\`?**
  **Answer:** \`cos(theta) = 0.5 => theta = 60°\` (\`pi / 3\` radians).

### Practice Problems

**Problem 1:** Find the magnitude of \`v = (3, 4, 12)\`.

<details>
<summary>Show Hint</summary>
\`sqrt(3^2 + 4^2 + 12^2) = sqrt(9 + 16 + 144) = sqrt(169) = 13\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
import math
print("|v| =", math.sqrt(3**2 + 4**2 + 12**2))
\`\`\`

**Output:**
\`\`\`output
|v| = 13.0
\`\`\`
</details>`
  },
  {
    topicKey: 'aptitude:logarithms',
    topicTitle: 'Logarithms',
    contentMarkdown: `# Logarithms (Engineering Maths Aptitude)

## 1. Log Laws, Change of Base & Algorithm Complexity

### Definition
\`log_b(x) = y\` asks **"to what power must we raise base \`b\` to obtain \`x\`?"** (\`b^y = x\`, with \`x > 0, b > 0, b != 1\`).

### Detailed Theory: What, Why & How It Works
- Logarithms convert multiplication into addition and exponentiation into multiplication—making them essential for binary search (\`log_2 n\`), decibels, entropy, and pH scales.

### Real-Life Example
Binary searching 1,048,576 (\`2^20\`) sorted student records takes at most **\`log_2(2^20) = 20\`** comparisons!

### Formulas & Shortcuts
- Product: \`log(ab) = log(a) + log(b)\`
- Quotient: \`log(a/b) = log(a) - log(b)\`
- Power: \`log(a^k) = k * log(a)\`
- **Change of Base Shortcut:** \`log_b(a) = log(a) / log(b)\` and \`log_b(a) * log_a(c) = log_b(c)\` (chain cancellation!)
- **Memorize:** \`log_10(2) ≈ 0.301\`, \`log_10(3) ≈ 0.477\`, \`log_2(1024) = 10\`.

### Solved Problems
**Problem A:** Evaluate \`log_2(8) + log_3(81) - log_5(25)\` and \`log_2(3) * log_3(16)\`.
- \`3 + 4 - 2 = 5\`.
- Chain rule shortcut: \`log_2(3) * log_3(16) = log_2(16) = 4\`!

\`\`\`python
import math
expr1 = round(math.log(8, 2) + math.log(81, 3) - math.log(25, 5))
expr2 = round(math.log(3, 2) * math.log(16, 3))
print(f"expr1={expr1}, expr2={expr2}")
\`\`\`

**Output:**
\`\`\`output
expr1=5, expr2=4
\`\`\`

### Step-by-Step Explanation
- **Step 1:** Rewrite \`8=2^3, 81=3^4, 25=5^2\` -> \`3 + 4 - 2 = 5\`.
- **Step 2:** Cancel the intermediate \`3\` via Change of Base -> \`log_2(16) = 4\`.

### Key Points to Remember
- \`log_b(1) = 0\` and \`log_b(b) = 1\` for any valid base \`b\`.
- Number of decimal digits in \`2^10\` is \`floor(10 * log_10(2)) + 1 = floor(3.01) + 1 = 4\` (\`1024\`)!

### Common Mistakes
- **Writing \`log(a + b) = log(a) + log(b)\`:** Completely false! Only \`log(a * b)\` splits into addition.

### Exam & Interview Questions
- **Q1: Why are \`O(log_2 n)\` and \`O(log_10 n)\` identical in Big-O notation?**
  **Answer:** By Change of Base, \`log_10(n) = log_2(n) / log_2(10)\`, which differs only by a constant factor \`~3.32\`.

### Practice Problems

**Problem 1:** How many decimal digits are in \`2^20\` using \`floor(20 * log10(2)) + 1\`?

<details>
<summary>Show Hint</summary>
\`20 * 0.30103 = 6.0206\` -> \`floor + 1 = 7\` digits (\`1,048,576\`).
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
import math
digits = math.floor(20 * math.log10(2)) + 1
print(f"2^20 = {2**20}, digits = {digits}")
\`\`\`

**Output:**
\`\`\`output
2^20 = 1048576, digits = 7
\`\`\`
</details>`
  },
  {
    topicKey: 'aptitude:matrices',
    topicTitle: 'Matrices',
    contentMarkdown: `# Matrices (Engineering Maths Aptitude)

## 1. Matrix Multiplication, Transpose, Inverse & Rank

### Definition
A **matrix** is a rectangular \`m x n\` array of numbers representing linear equations, graph adjacencies, or neural network layer weights.

### Detailed Theory: What, Why & How It Works
- **Dimension Compatibility:** \`A (m x p) * B (p x n)\` is valid iff inner dimensions match (\`p == p\`), producing an \`m x n\` matrix.
- **Non-Commutative:** In general, \`AB != BA\`!
- **Reversal Laws:** \`(AB)^T = B^T A^T\` and \`(AB)^(-1) = B^(-1) A^(-1)\` (order reverses!).

### Real-Life Example
Every forward layer in a Transformer LLM is a matrix multiply \`Y = X W + b\` accelerated on GPUs.

### Formulas & Shortcuts
- **2x2 Inverse Shortcut:** Swap diagonal \`a <-> d\`, negate off-diagonal \`-b, -c\`, and divide by \`det = ad - bc\`:
  \`A^(-1) = (1 / (ad - bc)) * [[d, -b], [-c, a]]\`.
- **Rank Shortcut:** Rank equals the number of non-zero rows in row-echelon form and satisfies \`rank(A) <= min(m, n)\`.

### Solved Problems
**Problem A:** Multiply \`A = [[1, 2], [3, 4]]\` by \`B = [[2, 0], [1, 2]]\`.

\`\`\`python
A = [[1, 2], [3, 4]]
B = [[2, 0], [1, 2]]
C = [[sum(A[i][k] * B[k][j] for k in range(2)) for j in range(2)] for i in range(2)]
print("A * B =", C)
\`\`\`

**Output:**
\`\`\`output
A * B = [[4, 4], [10, 8]]
\`\`\`

### Step-by-Step Explanation
- **Step 1:** Row 0 of A dotted with Col 0 of B: \`1*2 + 2*1 = 4\`; Row 0 · Col 1: \`1*0 + 2*2 = 4\`.
- **Step 2:** Row 1 · Col 0: \`3*2 + 4*1 = 10\`; Row 1 · Col 1: \`3*0 + 4*2 = 8\`.

### Key Points to Remember
- **Symmetric:** \`A^T = A\`; **Skew-Symmetric:** \`A^T = -A\` (all diagonal entries must be \`0\`!).
- **Orthogonal Matrix:** \`A^T A = I\` (so \`A^(-1) = A^T\` and \`det(A) = +/- 1\`).

### Common Mistakes
- **Writing \`(AB)^T = A^T B^T\`:** Wrong! Always reverse the order: \`B^T A^T\`.

### Exam & Interview Questions
- **Q1: What is the determinant of any odd-order skew-symmetric matrix (like 3x3)?**
  **Answer:** Always **\`0\`**, because \`det(A^T) = det(-A) = (-1)^3 det(A) = -det(A) => det(A) = 0\`.

### Practice Problems

**Problem 1:** Compute the trace of \`A * A\` for \`A = [[1, 2], [0, 3]]\`.

<details>
<summary>Show Hint</summary>
Diagonal of an upper-triangular matrix squares directly: \`1^2 + 3^2 = 10\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
A = [[1, 2], [0, 3]]
A2 = [[sum(A[i][k] * A[k][j] for k in range(2)) for j in range(2)] for i in range(2)]
print("Trace(A^2) =", A2[0][0] + A2[1][1])
\`\`\`

**Output:**
\`\`\`output
Trace(A^2) = 10
\`\`\`
</details>`
  },
  {
    topicKey: 'aptitude:permutations-probability',
    topicTitle: 'Permutations & Probability',
    contentMarkdown: `# Permutations & Probability (Engineering Maths Aptitude)

## 1. Counting-Based Probability & Hypergeometric Urn Problems

### Definition
**Permutations & Probability** combines combinatorial counting (\`nCr\`, \`nPr\`) with probability ratios (\`favorable ways / total ways\`) to solve urn/card/seating placement problems cleanly.

### Detailed Theory: What, Why & How It Works
- When choosing \`r\` items from a mixed pool of \`A\` good and \`B\` bad items without replacement:
  \`P(k good) = (C(A, k) * C(B, r - k)) / C(A + B, r)\` (**Hypergeometric formula**).
- **Adjacent-Seating Shortcut ("Tie Them Together"):** To seat \`2\` specific people together among \`n\` people in a row, treat them as 1 block: \`(n - 1)! * 2!\` out of \`n!\` -> Probability = **\`2 / n\`** instantly!

### Real-Life Example
Randomly drawing 3 test questions from a bank of 10 easy and 5 hard questions to find the probability of getting 2 easy + 1 hard uses the exact Hypergeometric formula.

### Formulas & Shortcuts
- **2 Specific People Together in Row of \`n\`:** \`P = 2 / n\`.
- **2 Specific People Together at Round Table of \`n\`:** \`P = 2 / (n - 1)\`.
- **Derangement Shortcut (none in own spot):** \`D_3 = 2, D_4 = 9, D_5 = 44\`.

### Solved Problems
**Problem A:** A bag has 4 red and 6 blue balls. Find the probability of drawing 2 red and 1 blue ball when 3 balls are picked at random.
- Favorable = \`4C2 * 6C1 = 6 * 6 = 36\`; Total = \`10C3 = 120\` -> \`36 / 120 = 3/10 = 0.3\`.

\`\`\`python
import math
from fractions import Fraction
p = Fraction(math.comb(4, 2) * math.comb(6, 1), math.comb(10, 3))
print("P(2R, 1B) =", p, f"({float(p):.2f})")
\`\`\`

**Output:**
\`\`\`output
P(2R, 1B) = 3/10 (0.30)
\`\`\`

### Step-by-Step Explanation
- **Step 1:** Choose 2 of 4 red balls (\`4C2 = 6\`) and 1 of 6 blue balls (\`6C1 = 6\`) -> \`36\`.
- **Step 2:** Divide by all 3-ball subsets \`10C3 = 120\` -> \`3/10\`.

### Key Points to Remember
- Keep numerator and denominator consistent: if denominator uses unordered \`nCr\`, numerator MUST also use unordered \`nCr\`!

### Common Mistakes
- **Mixing \`nPr\` in numerator with \`nCr\` in denominator:** Off by a factor of \`r!\`!

### Exam & Interview Questions
- **Q1: Five friends stand in a random line. What is the probability Aarav and Diya stand next to each other?**
  **Answer:** By the \`2 / n\` shortcut: \`2 / 5 = 0.40\`.

### Practice Problems

**Problem 1:** Three letters are placed randomly into 3 addressed envelopes. What is the probability NO letter goes into its right envelope (\`D_3 / 3!\`)?

<details>
<summary>Show Hint</summary>
\`D_3 = 2\` derangements out of \`3! = 6\` permutations -> \`1/3\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
from itertools import permutations
from fractions import Fraction
perms = list(permutations([0, 1, 2]))
derangements = sum(1 for p in perms if all(p[i] != i for i in range(3)))
print("P(derangement n=3) =", Fraction(derangements, len(perms)))
\`\`\`

**Output:**
\`\`\`output
P(derangement n=3) = 1/3
\`\`\`
</details>`
  },
  {
    topicKey: 'aptitude:differential-equations',
    topicTitle: 'Differential Equations',
    contentMarkdown: `# Differential Equations (Engineering Maths Aptitude)

## 1. Order/Degree, Separable ODEs & Linear First-Order ODEs

### Definition
A **Differential Equation (ODE)** relates an unknown function \`y(x)\` to its derivatives (\`dy/dx, d^2y/dx^2...\`), modeling dynamic physical systems like cooling, RC circuits, and exponential growth/decay.

### Detailed Theory: What, Why & How It Works
- **Order:** Highest derivative present (e.g., \`d^2y/dx^2\` -> order 2).
- **Degree:** Exponent of the highest-order derivative after clearing radicals/fractions in derivatives.
- **Integrating Factor (IF) Method** for \`dy/dx + P(x)y = Q(x)\`:
  \`IF = e^(integral P(x) dx)\`, and solution is \`y * IF = integral (Q(x) * IF) dx + C\`.

### Real-Life Example
Charging a capacitor in an RC circuit (\`R dq/dt + q/C = V\`) and Newton's Law of Cooling (\`dT/dt = -k(T - T_env)\`) are first-order linear ODEs solved by exponential functions.

### Formulas & Shortcuts
- **Exponential Growth/Decay:** \`dy/dt = k y\` => \`y(t) = y_0 * e^(k t)\`.
- **Half-Life Shortcut:** \`t_{1/2} = ln(2) / |k| ≈ 0.693 / |k|\`.
- **2nd-Order Constant-Coeff Shortcut (\`y'' + ay' + by = 0\`):** Solve auxiliary \`r^2 + ar + b = 0\`:
  - Distinct real roots \`r1, r2\`: \`y = C1 e^(r1 x) + C2 e^(r2 x)\`.
  - Equal root \`r\`: \`y = (C1 + C2 x) e^(r x)\`.

### Solved Problems
**Problem A:** Solve \`dy/dx = 2y\` with \`y(0) = 5\`, and find \`y(1)\` (rounded to 2 decimals).
- General solution: \`y(x) = C e^(2x)\`. Applying \`y(0) = 5 => C = 5\`, so \`y(1) = 5 e^2 ≈ 36.95\`.

\`\`\`python
import math
y = lambda x: 5 * math.exp(2 * x)
print(f"y(0)={y(0):.2f}, y(1)={y(1):.2f}")
\`\`\`

**Output:**
\`\`\`output
y(0)=5.00, y(1)=36.95
\`\`\`

### Step-by-Step Explanation
- **Step 1:** Separate variables: \`dy / y = 2 dx\` -> integrate -> \`ln|y| = 2x + C_0\`.
- **Step 2:** Exponentiate \`y = C e^(2x)\` and solve initial condition \`y(0) = 5 => C = 5\`.

### Key Points to Remember
- Always verify **Order** (highest derivative) separately from **Degree** (power of that highest derivative).
- An \`n\`-th order ODE general solution has exactly \`n\` independent arbitrary constants.

### Common Mistakes
- **Forgetting the \`x\` multiplier on repeated roots:** For \`(r - 3)^2 = 0\`, solution is \`(C1 + C2 x) e^(3x)\`, NOT \`C1 e^(3x) + C2 e^(3x)\`!

### Exam & Interview Questions
- **Q1: What is the order and degree of \`(d^2y/dx^2)^3 + (dy/dx)^5 = x\`?**
  **Answer:** **Order = 2** (highest derivative is second), **Degree = 3** (power of that highest derivative, ignoring the \`5\` on the lower derivative!).

### Practice Problems

**Problem 1:** For decay \`dy/dt = -0.1 y\` with \`y(0) = 100\`, compute the half-life \`ln(2) / 0.1\` rounded to 2 decimal places.

<details>
<summary>Show Hint</summary>
Compute \`math.log(2) / 0.1\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`python
import math
print(f"Half-life: {math.log(2) / 0.1:.2f}")
\`\`\`

**Output:**
\`\`\`output
Half-life: 6.93
\`\`\`
</details>`
  }
];
