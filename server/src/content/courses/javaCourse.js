/**
 * Complete hand-written Java Course (Basic -> Intermediate -> Advanced)
 * 6 chapters, each with full 10-section lesson, verified Java code + output,
 * YouTube references, and original gate test questions.
 */

export const JAVA_CURRICULUM = [
  {
    levelName: 'Basic',
    levelOrder: 1,
    levelDescription: 'JVM architecture, Java syntax, primitive types, conditionals, loops, arrays, and methods.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Java Syntax, JVM & Control Flow',
        topic: 'Java Fundamentals',
        summary: 'Learn how Java compiles to bytecode, static typing, primitives vs references, conditionals, and loops.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Java Tutorial for Beginners (Full Course)',
            channel: 'Bro Code',
            url: 'https://www.youtube.com/watch?v=xk4_1vDrzzo',
            duration: '40 min segment'
          },
          {
            title: 'How the JVM Works Under the Hood',
            channel: 'Telusko',
            url: 'https://www.youtube.com/watch?v=G1ubVOl9IBw',
            duration: '14 min'
          }
        ],
        notesMarkdown: `# Java Syntax, JVM & Control Flow

## 1. JVM Execution, Static Types & Control Flow

### Definition
**Java** is a statically typed, object-oriented programming language whose source code compiles into platform-independent **bytecode** executed by the **Java Virtual Machine (JVM)**.

### Detailed Theory: What, Why & How It Works
- **What it is:** Every Java program lives inside a \`class\` and starts executing in \`public static void main(String[] args)\`. Every variable must declare its data type before use.
- **Why it matters:** Static typing catches type mismatches at compile time before code reaches production, and bytecode lets the same \`.class\` file run on Windows, Linux, or macOS without recompiling.
- **How Java runs your program:**

\`\`\`diagram
Source (.java) ---> javac Compiler ---> Bytecode (.class) ---> JVM (JIT + GC) ---> Native Execution
\`\`\`

| Primitive Type | Size | Example | Default (Field) |
| --- | --- | --- | --- |
| \`int\` | 32-bit | \`42\` | \`0\` |
| \`long\` | 64-bit | \`9000000000L\` | \`0L\` |
| \`double\` | 64-bit IEEE | \`8.75\` | \`0.0\` |
| \`boolean\` | 1-bit logical | \`true\` | \`false\` |
| \`char\` | 16-bit Unicode | \`'A'\` | \`'\\u0000'\` |

- **Primitive vs Reference:** Primitives store raw values directly; reference types (\`String\`, arrays, objects) store references to heap objects. Compare \`String\` content with \`.equals()\`, never \`==\`.
- **Control Flow:** \`if / else if / else\`, \`switch\`, \`for\`, enhanced \`for-each\`, and \`while\` govern branching and repetition.

### Real-Life Example
Think of Java bytecode like **sheet music**: the composer writes it once (\`.java\` -> \`.class\`), and any musician with the right instrument (Windows JVM, Linux JVM, macOS JVM) can play the exact same piece accurately.

### Syntax
\`\`\`java
public class ClassName {
    public static void main(String[] args) {
        int score = 80;
        if (score >= 70) {
            // runs when condition is true
        }
        for (int i = 0; i < 5; i++) {
            // repeats 5 times
        }
    }
}
\`\`\`

### Sample Program & Output
\`\`\`java
public class JavaFundamentalsDemo {
    public static void main(String[] args) {
        String student = "Karthik";
        int marks = 84;
        double avg = marks / 2.0;
        String grade = (marks >= 85) ? "Distinction" : (marks >= 70 ? "Pass" : "Retry");

        System.out.println("Student: " + student);
        System.out.println("Half score: " + avg);
        System.out.println("Status: " + grade);

        int sum = 0;
        for (int i = 1; i <= 5; i++) {
            sum += i;
        }
        System.out.println("Sum 1..5: " + sum);
    }
}
\`\`\`

**Output:**
\`\`\`output
Student: Karthik
Half score: 42.0
Status: Pass
Sum 1..5: 15
\`\`\`

### Line-by-Line Explanation
- **Line 1–2:** Declares the public class \`JavaFundamentalsDemo\` and entry method \`main\`.
- **Line 3–5:** Declares a \`String\`, an \`int\`, and divides by \`2.0\` (a \`double\`) so decimal precision is preserved (\`42.0\`).
- **Line 6:** Uses a nested ternary expression to classify \`marks = 84\` as \`"Pass"\`.
- **Line 8–10:** Prints formatted lines via \`System.out.println\`.
- **Line 12–16:** Accumulates \`1 + 2 + 3 + 4 + 5 = 15\` with a standard \`for\` loop and prints the result.

### Key Points to Remember
- Integer division truncates: \`5 / 2\` is \`2\`, whereas \`5 / 2.0\` is \`2.5\`.
- Always compare \`String\` values with \`a.equals(b)\` because \`==\` checks reference equality.
- \`final\` marks a variable as constant so it cannot be reassigned.
- Local variables inside methods do **not** receive default values—initialize them before reading.

### Common Mistakes
- **Comparing strings with \`==\`:** \`new String("hi") == "hi"\` is \`false\` even though both hold \`"hi"\`.
- **Forgetting \`L\` on large \`long\` literals:** \`long x = 3000000000;\` fails to compile without the trailing \`L\`.
- **Missing \`break\` in classic \`switch\`:** Causes unintended fall-through into the next \`case\`.

### Interview Questions & Answers
- **Q1: What is the difference between JDK, JRE, and JVM?**
  **Answer:** **JVM** executes bytecode; **JRE** = JVM + standard runtime libraries; **JDK** = JRE + developer tools like \`javac\`, debugger, and \`javadoc\`.
- **Q2: Why is \`String\` immutable in Java?**
  **Answer:** Immutability enables the String Constant Pool (memory savings), makes strings thread-safe, and guarantees consistent hash codes when strings are used as \`HashMap\` keys.

### Practice Problems

**Problem 1:** Print whether \`n = 24\` is divisible by both \`3\` and \`4\`.

<details>
<summary>Show Hint</summary>
Combine two modulo checks with \`&&\`: \`n % 3 == 0 && n % 4 == 0\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`java
public class DivisibleCheck {
    public static void main(String[] args) {
        int n = 24;
        if (n % 3 == 0 && n % 4 == 0) {
            System.out.println(n + " is divisible by both 3 and 4");
        } else {
            System.out.println(n + " is not divisible by both");
        }
    }
}
\`\`\`

**Output:**
\`\`\`output
24 is divisible by both 3 and 4
\`\`\`
</details>

**Problem 2:** Compute the factorial of \`5\` using a \`for\` loop.

<details>
<summary>Show Hint</summary>
Start \`long fact = 1;\` and multiply by \`i\` from \`2\` to \`5\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`java
public class FactorialDemo {
    public static void main(String[] args) {
        long fact = 1;
        for (int i = 2; i <= 5; i++) {
            fact *= i;
        }
        System.out.println("5! = " + fact);
    }
}
\`\`\`

**Output:**
\`\`\`output
5! = 120
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which tool compiles Java source (.java) files into JVM bytecode (.class)?',
            options: ['java', 'javac', 'javadoc', 'jdb'],
            correctOptionIndex: 1,
            explanation: 'javac is the Java compiler that translates .java source into .class bytecode.'
          },
          {
            prompt: 'What does 7 / 2 evaluate to in Java?',
            options: ['3.5', '3', '4', 'Compilation error'],
            correctOptionIndex: 1,
            explanation: 'Dividing two int values performs integer division and truncates toward zero (3).'
          },
          {
            prompt: 'Which expression safely compares two String objects by their text content?',
            options: ['a == b', 'a.equals(b)', 'a === b', 'String.same(a, b)'],
            correctOptionIndex: 1,
            explanation: '.equals() compares character sequences; == compares object memory references.'
          },
          {
            prompt: 'Which keyword prevents a Java variable from being reassigned?',
            options: ['const', 'static', 'final', 'sealed'],
            correctOptionIndex: 2,
            explanation: 'final makes a variable assignable only once.'
          },
          {
            prompt: 'What is the size of a Java int primitive?',
            options: ['16 bits', '32 bits', '64 bits', 'Platform dependent'],
            correctOptionIndex: 1,
            explanation: 'Java int is always a signed 32-bit two-complement integer on every platform.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Methods, Arrays & Strings in Java',
        topic: 'Java Arrays & Methods',
        summary: 'Write reusable methods, manipulate fixed-size arrays, and use StringBuilder efficiently.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Java Methods and Arrays Explained',
            channel: 'Coding with John',
            url: 'https://www.youtube.com/watch?v=r0SewFmbCUI',
            duration: '18 min'
          }
        ],
        notesMarkdown: `# Methods, Arrays & Strings in Java

## 1. Methods, Pass-by-Value, Arrays & StringBuilder

### Definition
A **method** is a named block of code that performs a focused task, an **array** is a fixed-length indexed container of same-type elements, and **\`StringBuilder\`** is a mutable sequence used to build text without creating wasted intermediate \`String\` objects.

### Detailed Theory: What, Why & How It Works
- **What it is:** Methods support **overloading** (same method name, different parameter lists). Arrays store elements in contiguous memory with O(1) index access (\`arr[i]\`).
- **Why it matters:** Concatenating strings with \`+\` inside a loop creates O(n^2) temporary objects; \`StringBuilder\` appends in amortized O(1) time.
- **How Java passes arguments:** Java is **strictly pass-by-value**. For primitives, a copy of the value is passed. For arrays/objects, a copy of the **reference** is passed—so mutating elements inside an array affects the caller's array, while reassigning the parameter variable does not.

| Class | Mutable? | Thread-Safe? | Best For |
| --- | --- | --- | --- |
| \`String\` | No | Yes | Fixed text, constants, map keys |
| \`StringBuilder\` | Yes | No | Single-threaded loops & text building |
| \`StringBuffer\` | Yes | Yes (synchronized) | Legacy multi-threaded string building |

### Real-Life Example
An array is like a **numbered row of hostel lockers**: once built with 10 lockers, you can jump straight to locker #4 instantly, but you cannot magically bolt on locker #11 without building a new row.

### Syntax
\`\`\`java
static int maxOf(int[] nums) {
    int best = nums[0];
    for (int n : nums) {
        if (n > best) best = n;
    }
    return best;
}
\`\`\`

### Sample Program & Output
\`\`\`java
public class ArrayStringDemo {
    static int sumArray(int[] nums) {
        int total = 0;
        for (int n : nums) {
            total += n;
        }
        return total;
    }

    public static void main(String[] args) {
        int[] scores = {72, 85, 90, 68};
        System.out.println("Count: " + scores.length);
        System.out.println("Total: " + sumArray(scores));

        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < scores.length; i++) {
            if (i > 0) sb.append(", ");
            sb.append(scores[i]);
        }
        System.out.println("Scores: " + sb.toString());
    }
}
\`\`\`

**Output:**
\`\`\`output
Count: 4
Total: 315
Scores: 72, 85, 90, 68
\`\`\`

### Line-by-Line Explanation
- **Line 2–8:** Defines a static helper method \`sumArray\` using an enhanced \`for-each\` loop.
- **Line 11:** Initializes a 4-element \`int[]\` array literal.
- **Line 12–13:** Reads \`scores.length\` (a property, not a method) and calls \`sumArray(scores)\`.
- **Line 15–20:** Joins all scores with commas using \`StringBuilder\` in linear time and prints the final string.

### Key Points to Remember
- Array length is \`arr.length\` (no parentheses); String length is \`str.length()\` (method call).
- Accessing \`arr[arr.length]\` throws \`ArrayIndexOutOfBoundsException\`.
- Method overloading resolves at **compile time** based on parameter count/types, never return type alone.

### Common Mistakes
- **Building strings with \`s += item\` in a large loop:** Allocates a brand-new \`String\` on every iteration; use \`StringBuilder\`.
- **Using \`==\` on arrays:** \`a == b\` compares references; use \`Arrays.equals(a, b)\` for contents.

### Interview Questions & Answers
- **Q1: Is Java pass-by-value or pass-by-reference?**
  **Answer:** Always **pass-by-value**. Object variables hold references, and Java passes a copy of that reference value.
- **Q2: Why is \`StringBuilder\` faster than \`StringBuffer\`?**
  **Answer:** \`StringBuilder\` omits synchronization locks, making it faster in single-threaded code (the common case).

### Practice Problems

**Problem 1:** Reverse the string \`"SkillnaviX"\` using \`StringBuilder\`.

<details>
<summary>Show Hint</summary>
Call \`new StringBuilder("SkillnaviX").reverse().toString()\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`java
public class ReverseWord {
    public static void main(String[] args) {
        String reversed = new StringBuilder("SkillnaviX").reverse().toString();
        System.out.println(reversed);
    }
}
\`\`\`

**Output:**
\`\`\`output
XivanllikS
\`\`\`
</details>

**Problem 2:** Find the maximum element in \`{14, 52, 7, 89, 31}\`.

<details>
<summary>Show Hint</summary>
Initialize \`max = arr[0]\` and update whenever \`n > max\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`java
public class MaxFinder {
    public static void main(String[] args) {
        int[] arr = {14, 52, 7, 89, 31};
        int max = arr[0];
        for (int n : arr) {
            if (n > max) max = n;
        }
        System.out.println("Max: " + max);
    }
}
\`\`\`

**Output:**
\`\`\`output
Max: 89
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'How do you get the number of elements in a Java array named nums?',
            options: ['nums.length()', 'nums.size()', 'nums.length', 'len(nums)'],
            correctOptionIndex: 2,
            explanation: 'Arrays expose a final public field .length without parentheses.'
          },
          {
            prompt: 'Which class is best for building strings inside a single-threaded loop?',
            options: ['String', 'StringBuilder', 'StringTokenizer', 'CharSequence'],
            correctOptionIndex: 1,
            explanation: 'StringBuilder is mutable and unsynchronized, avoiding O(n^2) allocations.'
          },
          {
            prompt: 'How are object arguments passed to methods in Java?',
            options: ['Pass-by-reference', 'Pass-by-value of the object reference', 'Pass-by-name', 'Deep copy by default'],
            correctOptionIndex: 1,
            explanation: 'Java is strictly pass-by-value; for objects, the reference value is copied.'
          },
          {
            prompt: 'Which exception is thrown if you access index 5 of a 5-element array?',
            options: ['NullPointerException', 'IndexError', 'ArrayIndexOutOfBoundsException', 'IllegalArgumentException'],
            correctOptionIndex: 2,
            explanation: 'Valid indices for length 5 are 0..4; index 5 throws ArrayIndexOutOfBoundsException.'
          },
          {
            prompt: 'Can two overloaded methods differ ONLY by their return type in Java?',
            options: ['Yes', 'No, parameter lists must differ', 'Only for static methods', 'Only in interfaces'],
            correctOptionIndex: 1,
            explanation: 'Method overloading requires different parameter count, types, or order.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Intermediate',
    levelOrder: 2,
    levelDescription: 'Object-oriented design, interfaces, exceptions, generics, and the Java Collections Framework.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'OOP, Inheritance, Interfaces & Exceptions',
        topic: 'Java OOP & Exceptions',
        summary: 'Design encapsulated classes, polymorphic interfaces, abstract classes, and clean try-catch-finally handling.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Java OOP Concepts in 30 Minutes',
            channel: 'Kunal Kushwaha',
            url: 'https://www.youtube.com/watch?v=BSVKUk58K6U',
            duration: '30 min'
          }
        ],
        notesMarkdown: `# OOP, Inheritance, Interfaces & Exceptions

## 1. Encapsulation, Polymorphism & Exception Hierarchy

### Definition
**Object-Oriented Programming (OOP)** structures software into classes combining private state with public behavior, while **exceptions** provide a structured mechanism to signal and recover from runtime errors.

### Detailed Theory: What, Why & How It Works
- **Four Pillars:**
  1. **Encapsulation:** Keep fields \`private\` and expose validated getters/setters.
  2. **Inheritance (\`extends\`):** Reuse shared behavior from a superclass (Java supports single class inheritance).
  3. **Polymorphism:** A parent/interface reference invokes the subclass's overridden method at runtime (dynamic dispatch).
  4. **Abstraction:** Hide implementation details via \`interface\` or \`abstract class\`.

| Feature | \`interface\` | \`abstract class\` |
| --- | --- | --- |
| Multiple inheritance | Yes (\`implements A, B\`) | No (single \`extends\`) |
| Instance fields | No (only \`public static final\` constants) | Yes (any access modifier) |
| Constructors | No | Yes |
| Default methods | Yes (Java 8+) | Yes (regular methods) |

- **Checked vs Unchecked Exceptions:**
  - **Checked** (\`IOException\`, \`SQLException\`): compiler forces \`try/catch\` or \`throws\`.
  - **Unchecked** (\`NullPointerException\`, \`IllegalArgumentException\`): extend \`RuntimeException\`.

### Real-Life Example
An \`interface PaymentGateway\` is like a **UPI QR standard**: PhonePe, GPay, and Paytm each implement \`pay(amount)\` differently inside, yet any shop checkout screen talks to all of them through the exact same contract.

### Syntax
\`\`\`java
interface Scorable {
    int score();
}

class StudentProfile implements Scorable {
    private final int points;
    StudentProfile(int points) { this.points = points; }
    @Override public int score() { return points; }
}
\`\`\`

### Sample Program & Output
\`\`\`java
interface Notifier {
    String send(String msg);
}

class AppNotifier implements Notifier {
    @Override
    public String send(String msg) {
        return "[In-App] " + msg;
    }
}

public class OopExceptionDemo {
    static int parseScore(String raw) {
        int val = Integer.parseInt(raw);
        if (val < 0 || val > 100) {
            throw new IllegalArgumentException("Score out of range: " + val);
        }
        return val;
    }

    public static void main(String[] args) {
        Notifier notifier = new AppNotifier();
        System.out.println(notifier.send("Chapter unlocked"));
        try {
            System.out.println("Valid: " + parseScore("88"));
            parseScore("120");
        } catch (IllegalArgumentException ex) {
            System.out.println("Caught: " + ex.getMessage());
        }
    }
}
\`\`\`

**Output:**
\`\`\`output
[In-App] Chapter unlocked
Valid: 88
Caught: Score out of range: 120
\`\`\`

### Line-by-Line Explanation
- **Line 1–10:** Defines the \`Notifier\` interface and concrete \`AppNotifier\` implementing \`send()\`.
- **Line 13–19:** Validates parsed integers and throws \`IllegalArgumentException\` if outside \`0..100\`.
- **Line 22–23:** Demonstrates interface polymorphism: a \`Notifier\` variable invokes \`AppNotifier.send()\`.
- **Line 24–29:** Parses \`"88"\` cleanly, then catches the expected validation error for \`"120"\`.

### Key Points to Remember
- Always annotate overridden methods with \`@Override\` so the compiler catches signature typos.
- Prefer composition and interfaces over deep inheritance chains.
- Use **try-with-resources** (\`try (var br = ...)\`) to close files/sockets automatically.

### Common Mistakes
- **Swallowing exceptions with an empty \`catch (Exception e) {}\`:** Hides real production bugs silently.
- **Catching \`Exception\` before a specific subclass:** Causes an unreachable-catch compile error.

### Interview Questions & Answers
- **Q1: When do you choose an \`interface\` over an \`abstract class\`?**
  **Answer:** Use an \`interface\` to define a shared capability/contract across unrelated classes (e.g., \`Comparable\`, \`AutoCloseable\`). Use an \`abstract class\` when tightly related subclasses share mutable state and constructor initialization.
- **Q2: What is the difference between \`throw\` and \`throws\`?**
  **Answer:** \`throw\` explicitly raises an exception instance inside a method body; \`throws\` declares in a method signature that the method may propagate checked exceptions to its caller.

### Practice Problems

**Problem 1:** Create an \`abstract class Shape\` with \`abstract double area()\` and a \`Rectangle\` subclass (\`width=4, height=6\`) that prints its area.

<details>
<summary>Show Hint</summary>
Extend \`Shape\` in \`Rectangle\`, store \`width\` and \`height\`, and override \`area()\` returning \`width * height\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`java
abstract class Shape {
    abstract double area();
}

class Rectangle extends Shape {
    private final double w, h;
    Rectangle(double w, double h) { this.w = w; this.h = h; }
    @Override double area() { return w * h; }
}

public class ShapeDemo {
    public static void main(String[] args) {
        Shape s = new Rectangle(4, 6);
        System.out.println("Area: " + s.area());
    }
}
\`\`\`

**Output:**
\`\`\`output
Area: 24.0
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which keyword lets a Java class implement multiple contracts?',
            options: ['extends', 'implements', 'inherits', 'uses'],
            correctOptionIndex: 1,
            explanation: 'A Java class can extend only one superclass but can implement multiple interfaces.'
          },
          {
            prompt: 'Which exception class is the parent of all unchecked exceptions in Java?',
            options: ['IOException', 'CheckedException', 'RuntimeException', 'ThrowableError'],
            correctOptionIndex: 2,
            explanation: 'RuntimeException and its subclasses are unchecked exceptions.'
          },
          {
            prompt: 'What does the @Override annotation guarantee?',
            options: ['Faster bytecode', 'Compile-time verification that a superclass/interface method is actually overridden', 'Automatic null checks', 'Thread safety'],
            correctOptionIndex: 1,
            explanation: '@Override makes the compiler fail if the method signature does not match a parent method.'
          },
          {
            prompt: 'Which block runs whether or not an exception occurred in try/catch?',
            options: ['else', 'finally', 'always', 'ensure'],
            correctOptionIndex: 1,
            explanation: 'finally executes for cleanup regardless of normal completion or caught exception.'
          },
          {
            prompt: 'Which statement automatically closes an AutoCloseable resource like BufferedReader?',
            options: ['try-with-resources', 'synchronized block', 'static initializer', 'final block'],
            correctOptionIndex: 0,
            explanation: 'try (Resource r = ...) invokes r.close() automatically upon exiting the block.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Java Collections Framework & Generics',
        topic: 'Java Collections',
        summary: 'Choose the right List, Set, Map, and Queue with Generics, hashCode/equals contracts, and sorting.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Java Collections Framework Crash Course',
            channel: 'Engineering Digest',
            url: 'https://www.youtube.com/watch?v=rzA7UJ-hQn4',
            duration: '28 min'
          }
        ],
        notesMarkdown: `# Java Collections Framework & Generics

## 1. List, Set, Map & Type-Safe Generics

### Definition
The **Java Collections Framework (JCF)** is a unified library of resizable data structures (\`ArrayList\`, \`HashSet\`, \`HashMap\`, \`ArrayDeque\`, \`PriorityQueue\`), and **Generics** (\`<T>\`) enforce compile-time type safety on those containers.

### Detailed Theory: What, Why & How It Works
- **Why it matters:** Raw arrays have fixed sizes and no key-value lookup. Collections handle resizing, hashing, deduplication, and sorting out of the box.

| Collection | Ordering | Duplicates | Avg Lookup | Typical Use |
| --- | --- | --- | --- | --- |
| \`ArrayList<E>\` | Insertion order | Allowed | O(1) by index | Default dynamic list |
| \`HashSet<E>\` | Unordered | No | O(1) | Fast membership & dedupe |
| \`TreeSet<E>\` | Sorted | No | O(log n) | Sorted unique keys |
| \`HashMap<K,V>\` | Unordered | Unique keys | O(1) | Key-value frequency/index |
| \`PriorityQueue<E>\` | Min-heap default | Allowed | O(1) peek, O(log n) poll | Top-K, scheduling |

- **\`equals()\` and \`hashCode()\` Contract:** If \`a.equals(b)\` is \`true\`, then \`a.hashCode() == b.hashCode()\` **must** also be \`true\`—otherwise \`HashMap\` and \`HashSet\` lose your keys!

### Real-Life Example
A \`HashMap<String, Integer>\` works like a **library call-number catalog**: given a book title (key), you jump straight to its shelf count (value) in O(1) instead of walking down every aisle.

### Syntax
\`\`\`java
List<String> skills = new ArrayList<>();
Set<String> unique = new HashSet<>();
Map<String, Integer> freq = new HashMap<>();
freq.put(key, freq.getOrDefault(key, 0) + 1);
\`\`\`

### Sample Program & Output
\`\`\`java
import java.util.*;

public class CollectionsDemo {
    public static void main(String[] args) {
        List<String> tags = Arrays.asList("java", "sql", "java", "dsa", "sql", "java");
        Map<String, Integer> counts = new TreeMap<>();
        for (String tag : tags) {
            counts.put(tag, counts.getOrDefault(tag, 0) + 1);
        }
        System.out.println("Frequencies (sorted): " + counts);

        PriorityQueue<Integer> minHeap = new PriorityQueue<>(Arrays.asList(40, 10, 30, 20));
        System.out.println("Smallest two: " + minHeap.poll() + ", " + minHeap.poll());
    }
}
\`\`\`

**Output:**
\`\`\`output
Frequencies (sorted): {dsa=1, java=3, sql=2}
Smallest two: 10, 20
\`\`\`

### Line-by-Line Explanation
- **Line 5:** Creates a fixed-size list view of skill tags containing duplicates.
- **Line 6–9:** Uses a \`TreeMap\` (sorted by key) and \`getOrDefault\` to tally tag frequencies cleanly.
- **Line 10:** Prints keys in deterministic alphabetical order: \`dsa=1, java=3, sql=2\`.
- **Line 12–13:** Loads integers into a \`PriorityQueue\` (min-heap) and pops the two smallest values (\`10, 20\`).

### Key Points to Remember
- Generics do not accept primitives: use wrapper types (\`List<Integer>\`, not \`List<int>\`).
- Program to interfaces on the left: \`List<String> list = new ArrayList<>();\`.
- Never remove items from a list inside a \`for-each\` loop; use \`Iterator.remove()\` or \`list.removeIf(...)\` to avoid \`ConcurrentModificationException\`.

### Common Mistakes
- **Overriding \`equals()\` without \`hashCode()\`:** Breaks \`HashMap\` lookups for custom key classes.
- **Using \`LinkedList\` for random index access:** \`linkedList.get(i)\` is O(n); prefer \`ArrayList\`.

### Interview Questions & Answers
- **Q1: How does \`HashMap\` handle hash collisions in Java 8+?**
  **Answer:** Colliding entries share a bucket as a linked list; once a bucket exceeds 8 entries (and table size >= 64), Java converts it into a balanced Red-Black Tree, improving worst-case lookup from O(n) to O(log n).
- **Q2: What is the difference between \`Comparable\` and \`Comparator\`?**
  **Answer:** \`Comparable\` defines a class's single natural ordering via \`compareTo(T other)\`; \`Comparator\` defines external/custom orderings via \`compare(T a, T b)\` (often written as lambdas).

### Practice Problems

**Problem 1:** Remove duplicates from \`[4, 2, 4, 1, 2, 3]\` while keeping sorted order.

<details>
<summary>Show Hint</summary>
Insert all numbers into a \`TreeSet<Integer>\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`java
import java.util.*;

public class DedupeSorted {
    public static void main(String[] args) {
        Set<Integer> sortedUnique = new TreeSet<>(Arrays.asList(4, 2, 4, 1, 2, 3));
        System.out.println(sortedUnique);
    }
}
\`\`\`

**Output:**
\`\`\`output
[1, 2, 3, 4]
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which Map implementation keeps keys in sorted natural order?',
            options: ['HashMap', 'LinkedHashMap', 'TreeMap', 'WeakHashMap'],
            correctOptionIndex: 2,
            explanation: 'TreeMap is backed by a Red-Black Tree that maintains sorted key order.'
          },
          {
            prompt: 'What exception occurs when modifying an ArrayList structurally inside an enhanced for-each loop?',
            options: ['NullPointerException', 'ConcurrentModificationException', 'IllegalStateException', 'IndexOutOfBoundsException'],
            correctOptionIndex: 1,
            explanation: 'ArrayList iterators are fail-fast and throw ConcurrentModificationException.'
          },
          {
            prompt: 'If a.equals(b) is true for a HashMap key, what MUST be true about hashCode()?',
            options: ['a.hashCode() != b.hashCode()', 'a.hashCode() == b.hashCode()', 'hashCode() must return 0', 'Nothing is required'],
            correctOptionIndex: 1,
            explanation: 'Equal objects must produce identical hash codes so HashMap locates the same bucket.'
          },
          {
            prompt: 'What is the average time complexity of HashMap.get(key)?',
            options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
            correctOptionIndex: 0,
            explanation: 'HashMap computes the bucket directly from the key hash in O(1) average time.'
          },
          {
            prompt: 'Which generic declaration is valid in Java?',
            options: ['List<int>', 'List<Integer>', 'ArrayList<double>', 'Set<boolean>'],
            correctOptionIndex: 1,
            explanation: 'Java generics require reference types such as Integer instead of primitive int.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Advanced',
    levelOrder: 3,
    levelDescription: 'Functional Streams & Lambdas, Multithreading/Concurrency, and JVM memory tuning.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Streams, Lambdas & Functional Java',
        topic: 'Java Streams & Lambdas',
        summary: 'Build declarative data pipelines with lambdas, Optional, filter/map/reduce, and Collectors.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Java Streams API Full Tutorial',
            channel: 'Amigoscode',
            url: 'https://www.youtube.com/watch?v=Q93JsQ8HawY',
            duration: '26 min'
          }
        ],
        notesMarkdown: `# Streams, Lambdas & Functional Java

## 1. Functional Interfaces, Stream Pipelines & Optional

### Definition
A **lambda expression** is a concise implementation of a single-abstract-method (**functional**) interface, and the **Streams API** processes collections declaratively using lazy intermediate stages (\`filter\`, \`map\`, \`sorted\`) followed by a terminal operation (\`toList\`, \`reduce\`, \`count\`).

### Detailed Theory: What, Why & How It Works
- **How a Stream pipeline executes:**

\`\`\`diagram
Collection ---> .stream() ---> filter(...) [lazy] ---> map(...) [lazy] ---> collect()/reduce() [terminal]
\`\`\`

- **Lazy evaluation:** Intermediate operations do zero work until a terminal operation triggers execution, allowing short-circuiting (\`findFirst\`, \`anyMatch\`).
- **\`Optional<T>\`:** Explicitly represents "a value that may be absent" instead of returning raw \`null\` and triggering \`NullPointerException\`.

### Real-Life Example
A Stream pipeline is like an **assembly line**: items pass through an inspection station (\`filter\`), a paint station (\`map\`), and a packing box (\`collect\`). Nothing moves until the packing station pulls the switch.

### Syntax
\`\`\`java
List<Integer> result = numbers.stream()
    .filter(n -> n % 2 == 0)
    .map(n -> n * n)
    .collect(Collectors.toList());
\`\`\`

### Sample Program & Output
\`\`\`java
import java.util.*;
import java.util.stream.*;

public class StreamsDemo {
    public static void main(String[] args) {
        List<Integer> scores = Arrays.asList(55, 72, 91, 64, 88);
        List<Integer> passed = scores.stream()
            .filter(s -> s >= 70)
            .sorted(Comparator.reverseOrder())
            .collect(Collectors.toList());

        double avgPassed = passed.stream()
            .mapToInt(Integer::intValue)
            .average()
            .orElse(0.0);

        System.out.println("Passed desc: " + passed);
        System.out.printf("Passed avg: %.2f%n", avgPassed);
    }
}
\`\`\`

**Output:**
\`\`\`output
Passed desc: [91, 88, 72]
Passed avg: 83.67
\`\`\`

### Line-by-Line Explanation
- **Line 7–10:** Streams \`scores\`, keeps values \`>= 70\`, sorts descending, and collects to a \`List\`.
- **Line 12–15:** Converts to an \`IntStream\` with method reference \`Integer::intValue\`, computes the average (\`OptionalDouble\`), and falls back safely to \`0.0\` via \`.orElse(0.0)\`.
- **Line 17–18:** Prints the filtered list and 2-decimal average (\`83.67\`).

### Key Points to Remember
- A Stream can be consumed **only once**; reusing a closed stream throws \`IllegalStateException\`.
- Avoid mutating external shared lists inside \`.forEach()\`—collect results cleanly instead.
- Prefer \`orElseGet(() -> expensiveDefault())\` over \`orElse(expensiveDefault())\` when the fallback is costly.

### Common Mistakes
- **Calling \`optional.get()\` without checking:** Throws \`NoSuchElementException\`; prefer \`orElse\`, \`orElseThrow\`, or \`ifPresent\`.
- **Forgetting a terminal operation:** \`list.stream().filter(...);\` does nothing at all because streams are lazy.

### Interview Questions & Answers
- **Q1: What is the difference between \`map()\` and \`flatMap()\`?**
  **Answer:** \`map()\` transforms each element 1-to-1; \`flatMap()\` maps each element to a stream and flattens all inner streams into a single stream (1-to-many).
- **Q2: Why are streams lazy?**
  **Answer:** Laziness fuses multiple operations into a single pass over data and lets short-circuit operations like \`findFirst()\` stop early without scanning the whole collection.

### Practice Problems

**Problem 1:** Given \`["java", "python", "go", "rust"]\`, filter names with length >= 4 and convert them to uppercase.

<details>
<summary>Show Hint</summary>
Chain \`.filter(w -> w.length() >= 4)\` and \`.map(String::toUpperCase)\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`java
import java.util.*;
import java.util.stream.*;

public class UpperFilter {
    public static void main(String[] args) {
        List<String> langs = Arrays.asList("java", "python", "go", "rust");
        List<String> out = langs.stream()
            .filter(w -> w.length() >= 4)
            .map(String::toUpperCase)
            .collect(Collectors.toList());
        System.out.println(out);
    }
}
\`\`\`

**Output:**
\`\`\`output
[JAVA, PYTHON, RUST]
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Which operation is a terminal operation that triggers execution of a Java Stream?',
            options: ['filter()', 'map()', 'sorted()', 'collect()'],
            correctOptionIndex: 3,
            explanation: 'collect() is a terminal operation; filter, map, and sorted are lazy intermediate operations.'
          },
          {
            prompt: 'What happens if you try to iterate over the same Stream instance twice?',
            options: ['It replays automatically', 'Throws IllegalStateException', 'Returns an empty stream', 'Reverses the stream'],
            correctOptionIndex: 1,
            explanation: 'Streams are single-use pipelines and throw IllegalStateException if reused.'
          },
          {
            prompt: 'Which method flattens a Stream<List<String>> into a Stream<String>?',
            options: ['map()', 'flatMap()', 'reduce()', 'peek()'],
            correctOptionIndex: 1,
            explanation: 'flatMap maps each inner list to a stream and merges them into one flat stream.'
          },
          {
            prompt: 'What is the main purpose of Optional<T> in Java?',
            options: ['Faster sorting', 'Explicitly representing a potentially absent return value without raw null', 'Thread locking', 'Replacing arrays'],
            correctOptionIndex: 1,
            explanation: 'Optional makes absence explicit in method return types and reduces NullPointerException bugs.'
          },
          {
            prompt: 'Which interface has a single abstract method and can be targeted by a lambda?',
            options: ['Marker interface', 'Functional interface', 'Serializable interface', 'Abstract class'],
            correctOptionIndex: 1,
            explanation: 'A functional interface has exactly one abstract method (often marked @FunctionalInterface).'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Concurrency, Threads & JVM Memory',
        topic: 'Java Concurrency & JVM',
        summary: 'Coordinate threads safely with ExecutorService, AtomicInteger, CompletableFuture, and understand Heap vs Stack GC.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Java Multithreading & ExecutorService',
            channel: 'Defog Tech',
            url: 'https://www.youtube.com/watch?v=6Oo-9Can3H8',
            duration: '22 min'
          }
        ],
        notesMarkdown: `# Concurrency, Threads & JVM Memory

## 1. Thread Safety, ExecutorService & JVM Heap vs Stack

### Definition
**Concurrency** allows a Java application to run multiple tasks simultaneously across threads, while **thread safety** guarantees shared data remains consistent without race conditions or deadlocks.

### Detailed Theory: What, Why & How It Works
- **JVM Memory Layout:**

| Memory Area | Scope | Stores | Error When Full |
| --- | --- | --- | --- |
| **Stack** | Per thread | Method frames, local primitives, object references | \`StackOverflowError\` |
| **Heap** | Shared by all threads | All objects & arrays (managed by Garbage Collector) | \`OutOfMemoryError\` |
| **Metaspace** | Shared | Class metadata & method bytecode | \`OutOfMemoryError: Metaspace\` |

- **Why raw \`new Thread()\` does not scale:** Creating OS threads per request wastes memory. Use \`ExecutorService\` thread pools to reuse worker threads cleanly.
- **Preventing Race Conditions:** Two threads running \`count++\` simultaneously can lose updates (read-modify-write is not atomic). Protect shared state with \`AtomicInteger\`, \`synchronized\`, or \`ConcurrentHashMap\`.

### Real-Life Example
An \`ExecutorService\` with 4 threads is like a **bank with 4 teller counters and one shared queue**: 100 customers wait neatly in the queue while the 4 tellers serve them continuously, instead of hiring and firing 100 tellers for every customer.

### Syntax
\`\`\`java
ExecutorService pool = Executors.newFixedThreadPool(2);
Future<Integer> future = pool.submit(() -> 21 * 2);
Integer ans = future.get();
pool.shutdown();
\`\`\`

### Sample Program & Output
\`\`\`java
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class ConcurrencyDemo {
    public static void main(String[] args) throws Exception {
        AtomicInteger counter = new AtomicInteger(0);
        ExecutorService pool = Executors.newFixedThreadPool(2);

        Callable<Integer> job = () -> {
            for (int i = 0; i < 500; i++) {
                counter.incrementAndGet();
            }
            return 500;
        };

        Future<Integer> f1 = pool.submit(job);
        Future<Integer> f2 = pool.submit(job);
        int totalAdded = f1.get() + f2.get();
        pool.shutdown();

        System.out.println("Reported added: " + totalAdded);
        System.out.println("Atomic counter: " + counter.get());
    }
}
\`\`\`

**Output:**
\`\`\`output
Reported added: 1000
Atomic counter: 1000
\`\`\`

### Line-by-Line Explanation
- **Line 6–7:** Creates a thread-safe \`AtomicInteger\` and a 2-thread \`ExecutorService\` pool.
- **Line 9–14:** Defines a \`Callable<Integer>\` that atomically increments \`counter\` 500 times.
- **Line 16–18:** Submits two concurrent tasks and waits for both \`Future\` results with \`.get()\`.
- **Line 19–22:** Shuts down the pool cleanly so the JVM exits, printing \`1000\` with zero lost increments.

### Key Points to Remember
- Always call \`pool.shutdown()\` (ideally inside \`finally\`) or non-daemon pool threads keep the JVM alive forever.
- \`volatile\` ensures **visibility** across threads but does **not** make compound operations like \`x++\` atomic.
- Avoid deadlocks by acquiring multiple locks in a consistent global order.

### Common Mistakes
- **Calling \`thread.run()\` instead of \`thread.start()\`:** \`run()\` executes synchronously on the current thread instead of spawning a new thread.
- **Using \`HashMap\` concurrently across threads:** Use \`ConcurrentHashMap\` for thread-safe concurrent access.

### Interview Questions & Answers
- **Q1: What is the difference between \`volatile\` and \`synchronized\`?**
  **Answer:** \`volatile\` guarantees cross-thread visibility and prevents instruction reordering for single reads/writes, without locking. \`synchronized\` provides both visibility and mutual exclusion (atomicity) for entire critical sections.
- **Q2: How does Garbage Collection work in the JVM?**
  **Answer:** Generational GCs (such as G1GC) allocate new objects in the Young Generation (Eden/Survivor), promote long-lived objects to Old Generation, and automatically reclaim objects no longer reachable from GC roots.

### Practice Problems

**Problem 1:** Use \`CompletableFuture.supplyAsync\` to compute \`12 * 12\` asynchronously and print the joined result.

<details>
<summary>Show Hint</summary>
Call \`CompletableFuture.supplyAsync(() -> 12 * 12).join()\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`java
import java.util.concurrent.CompletableFuture;

public class AsyncSquare {
    public static void main(String[] args) {
        int res = CompletableFuture.supplyAsync(() -> 12 * 12).join();
        System.out.println("Async 12*12 = " + res);
    }
}
\`\`\`

**Output:**
\`\`\`output
Async 12*12 = 144
\`\`\`
</details>`,
        questions: [
          {
            prompt: 'Where are Java objects allocated in JVM memory?',
            options: ['Thread Stack', 'Heap', 'CPU Registers only', 'PC Register'],
            correctOptionIndex: 1,
            explanation: 'Objects and arrays are allocated on the shared Heap and reclaimed by the Garbage Collector.'
          },
          {
            prompt: 'Which class provides lock-free thread-safe integer increments?',
            options: ['VolatileInt', 'AtomicInteger', 'SafeInt', 'Integer'],
            correctOptionIndex: 1,
            explanation: 'AtomicInteger uses hardware CAS (Compare-And-Swap) for atomic updates.'
          },
          {
            prompt: 'What happens if you invoke t.run() directly instead of t.start() on a Thread?',
            options: ['Starts two threads', 'Runs synchronously on the calling thread without creating a new thread', 'Throws IllegalThreadStateException', 'Does nothing'],
            correctOptionIndex: 1,
            explanation: 'start() allocates a new call stack and schedules run() on a separate thread; calling run() directly is a normal method call.'
          },
          {
            prompt: 'Does the volatile keyword make count++ atomic in Java?',
            options: ['Yes always', 'No, volatile only guarantees visibility, not compound atomicity', 'Only for long variables', 'Only inside static methods'],
            correctOptionIndex: 1,
            explanation: 'count++ is read-modify-write; use AtomicInteger or synchronized for atomicity.'
          },
          {
            prompt: 'Which Map implementation is designed for high-concurrency multi-threaded access?',
            options: ['HashMap', 'TreeMap', 'ConcurrentHashMap', 'LinkedHashMap'],
            correctOptionIndex: 2,
            explanation: 'ConcurrentHashMap provides fine-grained thread-safe concurrency without locking the entire table on reads.'
          }
        ]
      }
    ]
  }
];
