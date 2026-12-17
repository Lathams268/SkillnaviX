/**
 * Complete hand-written Programming Language Courses:
 *   - C Programming (Basic -> Intermediate -> Advanced, 6 chapters, verified via gcc)
 *   - C++ Programming (Basic -> Intermediate -> Advanced, 6 chapters, verified via g++)
 *   - JavaScript Programming (Basic -> Intermediate -> Advanced, 6 chapters, verified via node)
 *
 * Every chapter includes Definition, Detailed Theory, Real-Life Example, Syntax,
 * Sample Program & Output, Line-by-Line Explanation, Key Points, Common Mistakes,
 * Tricks & Shortcuts, Interview Questions & Answers, and Practice Problems (Hints + Solutions).
 */

export const C_CURRICULUM = [
  {
    levelName: 'Basic',
    levelOrder: 1,
    levelDescription: 'C compilation pipeline, types, control flow, functions, and arrays.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'C Syntax, Types & Control Flow',
        topic: 'C Fundamentals',
        summary: 'Understand C compilation (preprocess -> compile -> link), primitive types, format specifiers, and loops.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          { title: 'C Programming Full Course for Beginners', channel: 'Bro Code', url: 'https://www.youtube.com/watch?v=87SH2Cn0s9A', duration: '35 min segment' },
          { title: 'C Programming Tutorial for Beginners', channel: 'freeCodeCamp.org', url: 'https://www.youtube.com/watch?v=KJgsSFOSQv0', duration: '30 min segment' },
          { title: 'How C Programs Compile and Run', channel: 'Neso Academy', url: 'https://www.youtube.com/watch?v=VDslRumKvRA', duration: '12 min' }
        ],
        notesMarkdown: `# C Syntax, Types & Control Flow

## 1. Compilation Pipeline, Primitive Types & Loops

### Definition
**C** is a fast, statically typed procedural programming language that compiles directly to native machine code—giving engineers exact control over memory layout and CPU instructions.

### Detailed Theory: What, Why & How It Works

\`\`\`diagram
Source (.c) ---> Preprocessor (#include/#define) ---> Compiler (Assembly) ---> Assembler (.o) ---> Linker ---> Executable
\`\`\`

| Type | Typical Size | \`printf\` Specifier | Example |
| --- | --- | --- | --- |
| \`int\` | 4 bytes | \`%d\` | \`42\` |
| \`double\` | 8 bytes | \`%.2f\` | \`8.75\` |
| \`char\` | 1 byte | \`%c\` | \`'A'\` |
| \`size_t\` | 4/8 bytes | \`%zu\` | \`sizeof(int)\` |

### Real-Life Example
Operating system kernels (Linux, Windows), PostgreSQL itself, Git, and microcontroller firmware are written in C because predictable memory and zero garbage-collection pauses matter.

### Syntax
\`\`\`c
#include <stdio.h>
int main(void) {
    int n = 10;
    for (int i = 1; i <= n; i++) { /* loop body */ }
    return 0;
}
\`\`\`

### Sample Program & Output
\`\`\`c
#include <stdio.h>

int main(void) {
    int sum = 0;
    for (int i = 1; i <= 5; i++) {
        sum += i;
    }
    double avg = sum / 5.0;
    printf("Sum=%d, Avg=%.1f\\n", sum, avg);
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
Sum=15, Avg=3.0
\`\`\`

### Line-by-Line Explanation
- **Line 1:** Includes standard I/O declarations for \`printf\`.
- **Lines 4–7:** Accumulates \`1 + 2 + 3 + 4 + 5 = 15\`.
- **Line 8:** Divides by \`5.0\` (double) to avoid integer truncation.

### Key Points to Remember
- Always compile with \`gcc -Wall -Wextra\` so the compiler catches uninitialized variables and format mismatches!
- \`sizeof\` is evaluated at **compile time** (except for VLAs) and returns \`size_t\`.

### Common Mistakes
- **Writing \`if (x = 5)\` instead of \`if (x == 5)\`:** Assigns \`5\` (truthy) instead of comparing!
- **Reading uninitialized local variables:** Local stack variables hold arbitrary garbage bits in C.

### Tricks & Shortcuts
- **Even/Odd bitwise trick:** \`(n & 1) == 0\` checks parity in 1 CPU instruction without division!
- **Swap safely with temp (not XOR trick on same variable):** Clearer and lets the compiler use a single register move.

### Interview Questions & Answers
- **Q1: What is the difference between \`#include <stdio.h>\` and \`#include "myheader.h"\`?**
  **Answer:** Angle brackets search system include paths; double quotes search the current project directory first before falling back to system paths.

### Practice Problems

**Problem 1:** Print the sum of even numbers from \`2\` to \`10\` in C.

<details>
<summary>Show Hint</summary>
Loop \`for (int i = 2; i <= 10; i += 2) sum += i;\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`c
#include <stdio.h>

int main(void) {
    int sum = 0;
    for (int i = 2; i <= 10; i += 2) sum += i;
    printf("Even sum=%d\\n", sum);
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
Even sum=30
\`\`\`
</details>`,
        questions: [
          { prompt: 'Which stage expands #include and #define directives before compilation in C?', options: ['Linker', 'Preprocessor', 'Loader', 'Debugger'], correctOptionIndex: 1, explanation: 'The C preprocessor handles all # directives first.' },
          { prompt: 'What does 9 / 2 evaluate to in C when both operands are int?', options: ['4.5', '4', '5', 'Compile error'], correctOptionIndex: 1, explanation: 'Integer division truncates the fractional part.' },
          { prompt: 'Which printf specifier prints a size_t value returned by sizeof()?', options: ['%d', '%zu', '%c', '%p'], correctOptionIndex: 1, explanation: '%zu is the portable C99 specifier for unsigned size_t.' },
          { prompt: 'What value does an uninitialized local int inside main() hold in C?', options: ['Guaranteed 0', 'Indeterminate garbage value (Undefined Behavior if read)', '-1', 'NULL'], correctOptionIndex: 1, explanation: 'Automatic local variables are not zero-initialized in C.' },
          { prompt: 'Which GCC flags turn on essential compile-time warnings?', options: ['-O0 only', '-Wall -Wextra', '-S only', '-E'], correctOptionIndex: 1, explanation: '-Wall -Wextra catches most common C bugs before execution.' }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Functions, Arrays & C Strings',
        topic: 'C Arrays & Strings',
        summary: 'Work with fixed arrays, null-terminated char strings, string.h functions, and array-to-pointer decay.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          { title: 'C Arrays & Strings Explained', channel: 'Neso Academy', url: 'https://www.youtube.com/watch?v=55l-aZ7_F24', duration: '15 min' },
          { title: 'Null-Terminated Strings in C', channel: 'Portfolio Courses', url: 'https://www.youtube.com/watch?v=7a8J5f8B3rQ', duration: '12 min' },
          { title: 'Functions in C Programming', channel: 'Jennys Lectures CS IT', url: 'https://www.youtube.com/watch?v=f--fD8Y0RnA', duration: '16 min' }
        ],
        notesMarkdown: `# Functions, Arrays & C Strings

## 1. Null-Terminated Strings & Array Decay

### Definition
In C, a **string** is simply a \`char\` array terminated by the null byte \`'\\0'\`, and passing an array to a function **decays** it into a pointer to its first element—so you must always pass its length explicitly.

### Detailed Theory: What, Why & How It Works
- \`strlen("Code")\` counts characters up to \`'\\0'\` (\`4\`), whereas \`sizeof("Code")\` counts all bytes including \`'\\0'\` (\`5\`).
- Always bound string copies using \`snprintf\` or \`strncpy\` (never unsafe \`gets()\` or unbounded \`strcpy()\` which cause buffer overflows!).

### Real-Life Example
Think of \`'\\0'\` as a **stop sign at the end of a train**: without it, \`printf("%s")\` keeps reading past the end of your array into neighboring stack memory!

### Syntax
\`\`\`c
char name[16] = "SkillnaviX";
size_t len = strlen(name);
\`\`\`

### Sample Program & Output
\`\`\`c
#include <stdio.h>
#include <string.h>

int array_sum(const int arr[], int n) {
    int total = 0;
    for (int i = 0; i < n; i++) total += arr[i];
    return total;
}

int main(void) {
    int scores[] = {70, 80, 90};
    int n = (int)(sizeof(scores) / sizeof(scores[0]));
    char word[] = "Code";
    printf("Sum=%d, strlen=%zu, sizeof=%zu\\n", array_sum(scores, n), strlen(word), sizeof(word));
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
Sum=240, strlen=4, sizeof=5
\`\`\`

### Line-by-Line Explanation
- **Lines 4–8:** Uses \`const int arr[]\` and explicit \`int n\` because \`sizeof(arr)\` inside a function returns pointer size, not array size!
- **Lines 12–14:** Computes array count cleanly via \`sizeof(scores)/sizeof(scores[0])\` and contrasts \`strlen(4)\` vs \`sizeof(5)\`.

### Key Points to Remember
- Never call \`gets()\` (removed from C11); use \`fgets(buf, sizeof(buf), stdin)\`.
- Compare C strings with \`strcmp(a, b) == 0\`, never \`a == b\`.

### Common Mistakes
- **Forgetting +1 byte for \`'\\0'\`:** Storing a 4-char string in \`char s[4]\` overflows by 1 byte!
- **Using \`sizeof(arr)\` inside a helper function:** Returns pointer size (8 bytes on 64-bit), NOT array length!

### Tricks & Shortcuts
- **Portable array length macro:** \`#define ARRAY_LEN(a) (sizeof(a) / sizeof((a)[0]))\` (use only on real arrays in scope, never decayed pointers!).

### Interview Questions & Answers
- **Q1: What is the difference between \`strlen(s)\` and \`sizeof(s)\` for \`char s[] = "Hi"\`?**
  **Answer:** \`strlen(s)\` is \`2\` (characters before \`'\\0'\`, O(n) runtime); \`sizeof(s)\` is \`3\` (total allocated bytes including \`'\\0'\`, compile-time).

### Practice Problems

**Problem 1:** Count vowels in \`"SkillnaviX"\` using a C \`for\` loop.

<details>
<summary>Show Hint</summary>
Check each character against \`'a','e','i','o','u','A','E','I','O','U'\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`c
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *s = "SkillnaviX";
    int v = 0;
    for (int i = 0; s[i] != '\\0'; i++) {
        if (strchr("aeiouAEIOU", s[i])) v++;
    }
    printf("Vowels=%d\\n", v);
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
Vowels=3
\`\`\`
</details>`,
        questions: [
          { prompt: 'What is sizeof("ABC") in C?', options: ['2', '3', '4 (includes trailing null terminator \\0)', '8'], correctOptionIndex: 2, explanation: 'String literals include the trailing \\0 byte.' },
          { prompt: 'How do you compare two C strings a and b for equal text?', options: ['a == b', 'strcmp(a, b) == 0', 'a.equals(b)', 'a === b'], correctOptionIndex: 1, explanation: 'strcmp returns 0 when both strings have identical characters.' },
          { prompt: 'What happens when you pass int arr[10] to a C function void f(int arr[])?', options: ['Copies all 10 ints', 'Decays to a pointer int *arr pointing to arr[0]', 'Converts to a string', 'Raises compile error'], correctOptionIndex: 1, explanation: 'Arrays decay to pointers when passed to functions, so pass length separately.' },
          { prompt: 'Why was gets() removed from the C11 standard?', options: ['Too slow', 'It performs no bounds checking and causes stack buffer overflows', 'Only works on Windows', 'Returns float'], correctOptionIndex: 1, explanation: 'Use fgets(buf, sizeof(buf), stdin) instead.' },
          { prompt: 'Which character marks the end of every valid C string?', options: ["'\\n'", "'\\0'", "' '", "EOF"], correctOptionIndex: 1, explanation: 'NUL byte (0 / \\0) terminates C strings.' }
        ]
      }
    ]
  },
  {
    levelName: 'Intermediate',
    levelOrder: 2,
    levelDescription: 'Pointers, pointer arithmetic, structs, and dynamic heap memory (malloc/free).',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Pointers, Pointer Arithmetic & Structs',
        topic: 'C Pointers & Structs',
        summary: 'Manipulate memory addresses cleanly with & and *, pass-by-pointer, and organize records with struct.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          { title: 'Pointers in C / C++ Full Course', channel: 'freeCodeCamp.org', url: 'https://www.youtube.com/watch?v=zuegQmMdy8M', duration: '30 min segment' },
          { title: 'Structs in C Explained', channel: 'Portfolio Courses', url: 'https://www.youtube.com/watch?v=dqa0KMSNx2w', duration: '14 min' },
          { title: 'Pointer Arithmetic Visually Explained', channel: 'Neso Academy', url: 'https://www.youtube.com/watch?v=b3G9RjG4l2s', duration: '11 min' }
        ],
        notesMarkdown: `# Pointers, Pointer Arithmetic & Structs

## 1. Addresses, Dereferencing & Pass-by-Pointer

### Definition
A **pointer** stores the memory address of another variable (\`int *p = &x\`), allowing functions to modify caller variables directly and walk arrays efficiently, while a **\`struct\`** groups heterogeneous fields into one custom record type.

### Detailed Theory: What, Why & How It Works
- \`&x\` takes the address of \`x\`; \`*p\` dereferences \`p\` to read/write the target value.
- **Pointer arithmetic scales by \`sizeof(*p)\`:** If \`int *p\` points to \`0x1000\` (4-byte \`int\`), then \`p + 1\` points to \`0x1004\`, NOT \`0x1001\`!

### Real-Life Example
Passing a pointer \`&student\` to a function is like handing someone your **house address** instead of photocopying your entire house every time they need to drop off a parcel!

### Syntax
\`\`\`c
void swap(int *a, int *b) {
    int tmp = *a; *a = *b; *b = tmp;
}
\`\`\`

### Sample Program & Output
\`\`\`c
#include <stdio.h>

typedef struct {
    const char *name;
    int score;
} Student;

void add_bonus(Student *s, int bonus) {
    s->score += bonus;
}

int main(void) {
    Student st = {"Meera", 82};
    add_bonus(&st, 8);
    int arr[] = {10, 20, 30};
    int *p = arr;
    printf("%s score=%d, *(p+2)=%d\\n", st.name, st.score, *(p + 2));
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
Meera score=90, *(p+2)=30
\`\`\`

### Line-by-Line Explanation
- **Lines 8–10:** Receives \`Student *s\` and updates \`score\` via arrow operator \`s->score\` (\`(*s).score\`).
- **Lines 15–17:** Demonstrates \`*(p + 2)\` jumping two \`int\`s ahead to \`30\`.

### Key Points to Remember
- Always initialize pointers to a valid address or \`NULL\`; check \`if (p != NULL)\` before dereferencing!
- Order struct members from largest alignment to smallest (\`double\`, \`int\`, \`char\`) to minimize padding bytes.

### Common Mistakes
- **Returning the address of a local stack variable:** The stack frame vanishes when the function returns, leaving a **dangling pointer**!
- **Dereferencing \`NULL\`:** Crashes immediately with a Segmentation Fault (\`SIGSEGV\`).

### Tricks & Shortcuts
- **\`const\` reading trick (right-to-left):** \`const int *p\` = pointer to constant int (can't change \`*p\`); \`int *const p\` = constant pointer to int (can't reassign \`p\`).

### Interview Questions & Answers
- **Q1: What is a dangling pointer vs a memory leak?**
  **Answer:** A **dangling pointer** still points to freed/out-of-scope memory (use-after-free bug); a **memory leak** loses all pointers to allocated heap memory so it can never be \`free()\`d.

### Practice Problems

**Problem 1:** Write a \`swap(int *a, int *b)\` function and swap \`x=5, y=9\`.

<details>
<summary>Show Hint</summary>
Use a temporary \`int t = *a; *a = *b; *b = t;\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`c
#include <stdio.h>

void swap(int *a, int *b) { int t = *a; *a = *b; *b = t; }

int main(void) {
    int x = 5, y = 9;
    swap(&x, &y);
    printf("x=%d, y=%d\\n", x, y);
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
x=9, y=5
\`\`\`
</details>`,
        questions: [
          { prompt: 'If int *p points to address 0x1000 and sizeof(int) is 4, what address does p + 2 point to?', options: ['0x1002', '0x1004', '0x1008', '0x2000'], correctOptionIndex: 2, explanation: 'Pointer arithmetic scales by sizeof(*p): 2 * 4 = 8 bytes.' },
          { prompt: 'Which operator accesses a field through a struct pointer s?', options: ['s.field', 's->field', 's::field', 's#field'], correctOptionIndex: 1, explanation: 's->field is shorthand for (*s).field.' },
          { prompt: 'Why is returning &local_var from a C function undefined behavior?', options: ['The local stack frame is destroyed upon return, leaving a dangling pointer', 'Addresses cannot be returned', 'C forbids &', 'Only works for floats'], correctOptionIndex: 0, explanation: 'Stack locals expire when the function exits.' },
          { prompt: 'What does const int *p prevent you from modifying?', options: ['Reassigning pointer p', 'Modifying the int value pointed to via *p', 'Reading *p', 'Printing p'], correctOptionIndex: 1, explanation: 'Read right-to-left: p is a pointer to a const int.' },
          { prompt: 'What happens if you dereference a NULL pointer in C?', options: ['Returns 0 safely', 'Undefined behavior, typically causing a Segmentation Fault crash', 'Allocates memory automatically', 'Prints NULL'], correctOptionIndex: 1, explanation: 'Always guard pointer dereferences with NULL checks.' }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Dynamic Memory (malloc, calloc, realloc, free)',
        topic: 'C Dynamic Memory',
        summary: 'Allocate heap arrays safely with malloc/calloc/realloc, check for NULL, and eliminate leaks and double-frees.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          { title: 'malloc, calloc, realloc and free in C', channel: 'Neso Academy', url: 'https://www.youtube.com/watch?v=xDVC3wKjS64', duration: '15 min' },
          { title: 'Stack vs Heap Memory in C', channel: 'Jacob Sorber', url: 'https://www.youtube.com/watch?v=_8-ht2AKyH4', duration: '12 min' },
          { title: 'Avoiding Memory Leaks in C', channel: 'Portfolio Courses', url: 'https://www.youtube.com/watch?v=9_v7a5S6D9k', duration: '13 min' }
        ],
        notesMarkdown: `# Dynamic Memory (malloc, calloc, realloc, free)

## 1. Heap Allocation Lifecycle & Leak Prevention

### Definition
**Dynamic memory** allocates variable-sized blocks on the **heap** at runtime (\`malloc\`, \`calloc\`, \`realloc\`) that persist until you explicitly release them with \`free()\`.

### Detailed Theory: What, Why & How It Works

| Function | Zero-Initialized? | Purpose |
| --- | --- | --- |
| \`malloc(bytes)\` | **No** (garbage bits) | Fast raw allocation |
| \`calloc(n, size)\` | **Yes** (all zeros) | Zeroed arrays + overflow check on \`n * size\` |
| \`realloc(ptr, new_bytes)\` | New tail uninitialized | Grow/shrink an existing heap block |
| \`free(ptr)\` | N/A | Return block to allocator (\`free(NULL)\` is safe no-op) |

### Real-Life Example
Heap memory is like **renting a hotel room**: you ask the front desk for a room (\`malloc\`), check that one was available (\`!= NULL\`), and MUST return the key at checkout (\`free\`) so the next guest isn't locked out!

### Syntax
\`\`\`c
int *arr = calloc(n, sizeof(*arr));
if (!arr) return 1;
free(arr);
arr = NULL;
\`\`\`

### Sample Program & Output
\`\`\`c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n = 4;
    int *nums = (int *)calloc((size_t)n, sizeof(*nums));
    if (!nums) return 1;
    for (int i = 0; i < n; i++) nums[i] = (i + 1) * 10;
    printf("Heap sum: %d\\n", nums[0] + nums[1] + nums[2] + nums[3]);
    free(nums);
    nums = NULL;
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
Heap sum: 100
\`\`\`

### Line-by-Line Explanation
- **Line 6:** Allocates 4 zeroed integers using \`sizeof(*nums)\` (resilient even if type changes later!).
- **Lines 10–11:** Releases heap memory and sets \`nums = NULL\` to prevent accidental use-after-free or double-free.

### Key Points to Remember
- Always assign \`realloc\` to a **temporary pointer** first (\`int *tmp = realloc(p, ...)\`) so a \`NULL\` failure doesn't overwrite and leak \`p\`!
- Set pointers to \`NULL\` immediately after \`free(p)\`.

### Common Mistakes
- **Writing \`p = realloc(p, new_size)\` directly:** If \`realloc\` fails and returns \`NULL\`, you lose the original pointer \`p\` and leak it permanently!
- **Freeing the same pointer twice (double-free):** Corrupts the heap allocator!

### Tricks & Shortcuts
- **\`sizeof(*ptr)\` idiom:** Write \`malloc(n * sizeof(*ptr))\` instead of \`malloc(n * sizeof(int))\` so changing \`ptr\`'s type later never silently under-allocates!

### Interview Questions & Answers
- **Q1: What is the key difference between \`malloc\` and \`calloc\`?**
  **Answer:** \`malloc(bytes)\` leaves allocated memory uninitialized; \`calloc(count, size)\` takes two arguments and zero-initializes every byte.

### Practice Problems

**Problem 1:** Dynamically allocate 3 integers, store \`3, 6, 9\`, print their average, and \`free()\` cleanly.

<details>
<summary>Show Hint</summary>
Use \`calloc(3, sizeof(*a))\`, fill \`3, 6, 9\`, print \`(a[0]+a[1]+a[2])/3\`, and call \`free(a)\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *a = (int *)calloc(3, sizeof(*a));
    if (!a) return 1;
    a[0] = 3; a[1] = 6; a[2] = 9;
    printf("Avg=%d\\n", (a[0] + a[1] + a[2]) / 3);
    free(a);
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
Avg=6
\`\`\`
</details>`,
        questions: [
          { prompt: 'Which C heap function automatically zero-initializes every allocated byte?', options: ['malloc', 'calloc', 'realloc', 'alloca'], correctOptionIndex: 1, explanation: 'calloc(n, size) zero-fills the entire allocated block.' },
          { prompt: 'Why should realloc() result be assigned to a temporary pointer first?', options: ['Faster speed', 'If realloc fails and returns NULL, assigning directly to p overwrites and leaks the old block', 'realloc frees NULL', 'Syntax requirement'], correctOptionIndex: 1, explanation: 'Preserving p lets you free or recover if realloc returns NULL.' },
          { prompt: 'What happens if you call free(NULL) in standard C?', options: ['Segmentation fault', 'Safe no-op guaranteed by the C standard', 'Memory leak', 'Compile error'], correctOptionIndex: 1, explanation: 'free(NULL) is guaranteed to do nothing safely.' },
          { prompt: 'Why set ptr = NULL right after free(ptr)?', options: ['Saves RAM', 'Prevents accidental double-free or dangling use-after-free bugs', 'Required by printf', 'Frees stack'], correctOptionIndex: 1, explanation: 'Subsequent free(NULL) is safe and NULL checks catch stale dereferences.' },
          { prompt: 'What causes a Memory Leak in C?', options: ['Calling free() twice', 'Losing all references to malloc-allocated heap memory without calling free()', 'Using int instead of double', 'Declaring local arrays'], correctOptionIndex: 1, explanation: 'Unfreed heap memory remains reserved until process exit.' }
        ]
      }
    ]
  },
  {
    levelName: 'Advanced',
    levelOrder: 3,
    levelDescription: 'Function pointers, callbacks, qsort, file I/O, and preprocessor/memory-safe C patterns.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Function Pointers, Callbacks & Generic qsort',
        topic: 'C Function Pointers',
        summary: 'Pass behavior as arguments using function pointers, void* generics, and standard library qsort.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          { title: 'Function Pointers in C Explained', channel: 'Jacob Sorber', url: 'https://www.youtube.com/watch?v=ynYtgGUNelE', duration: '11 min' },
          { title: 'How qsort Works in C', channel: 'Portfolio Courses', url: 'https://www.youtube.com/watch?v=rHoOWGohIHs', duration: '10 min' },
          { title: 'Callbacks & void* Generics in C', channel: 'CodeVault', url: 'https://www.youtube.com/watch?v=p4ssk0-0e70', duration: '12 min' }
        ],
        notesMarkdown: `# Function Pointers, Callbacks & Generic qsort

## 1. Callbacks, \`void *\` & Safe \`qsort\` Comparators

### Definition
A **function pointer** holds the address of executable code (\`int (*cmp)(const void *, const void *)\`), enabling generic callbacks like C's standard \`qsort()\` and event dispatch tables.

### Detailed Theory: What, Why & How It Works
- \`qsort(base, count, elem_size, comparator)\` sorts **any** type in C by taking \`const void *\` pointers and delegating comparison to your callback!
- **Overflow-safe comparator:** Return \`(x > y) - (x < y)\` instead of \`x - y\` (which overflows on \`INT_MIN - 1\`!).

### Real-Life Example
Linux kernel drivers register tables of function pointers (\`read\`, \`write\`, \`ioctl\`)—giving C clean runtime polymorphism without C++ classes!

### Syntax
\`\`\`c
int cmp_asc(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}
\`\`\`

### Sample Program & Output
\`\`\`c
#include <stdio.h>
#include <stdlib.h>

int cmp_asc(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int nums[] = {42, 7, 19, 3, 25};
    size_t n = sizeof(nums) / sizeof(nums[0]);
    qsort(nums, n, sizeof(nums[0]), cmp_asc);
    printf("Sorted:");
    for (size_t i = 0; i < n; i++) printf(" %d", nums[i]);
    printf("\\n");
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
Sorted: 3 7 19 25 42
\`\`\`

### Line-by-Line Explanation
- **Lines 4–8:** Casts generic \`const void *\` arguments back to \`const int *\` and compares cleanly without signed integer overflow.
- **Line 13:** Invokes standard library \`qsort\` with callback \`cmp_asc\`.

### Key Points to Remember
- Use \`typedef\` to make complex function-pointer signatures readable (\`typedef int (*OpFn)(int, int);\`).
- You cannot dereference a \`void *\` directly without casting it to a concrete pointer type first.

### Common Mistakes
- **Writing \`return *(int *)a - *(int *)b\`:** Overflows signed 32-bit \`int\` when comparing huge negative and positive numbers!

### Tricks & Shortcuts
- **Branchless comparator idiom:** \`(x > y) - (x < y)\` returns \`-1\`, \`0\`, or \`+1\` cleanly with zero risk of signed subtraction overflow!

### Interview Questions & Answers
- **Q1: Why is \`void *\` used in \`qsort\` and \`memcpy\`?**
  **Answer:** \`void *\` is C's generic untyped pointer, letting one library function operate on arrays of any data type (\`int\`, \`double\`, \`struct\`).

### Practice Problems

**Problem 1:** Sort \`{5, 1, 9, 3}\` in **descending** order using \`qsort\`.

<details>
<summary>Show Hint</summary>
Flip the comparator to \`(y > x) - (y < x)\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`c
#include <stdio.h>
#include <stdlib.h>

int cmp_desc(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (y > x) - (y < x);
}

int main(void) {
    int a[] = {5, 1, 9, 3};
    qsort(a, 4, sizeof(a[0]), cmp_desc);
    printf("%d %d %d %d\\n", a[0], a[1], a[2], a[3]);
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
9 5 3 1
\`\`\`
</details>`,
        questions: [
          { prompt: 'Why is (x > y) - (x < y) safer than x - y inside a C qsort comparator?', options: ['Faster only', 'Avoids signed integer overflow on large negative/positive values', 'Works only on strings', 'Saves stack'], correctOptionIndex: 1, explanation: 'Subtracting INT_MIN and a positive int triggers signed overflow UB.' },
          { prompt: 'Can you dereference a void * pointer directly in standard C?', options: ['Yes', 'No, you must cast it to a typed pointer first', 'Only in main()', 'Only on Linux'], correctOptionIndex: 1, explanation: 'void has no size, so the compiler needs a concrete type before dereferencing.' },
          { prompt: 'Which standard header declares qsort()?', options: ['<stdio.h>', '<stdlib.h>', '<math.h>', '<ctype.h>'], correctOptionIndex: 1, explanation: 'qsort and bsearch live in <stdlib.h>.' },
          { prompt: 'What does a function pointer store?', options: ['A string name', 'The memory address of a function executable entry point', 'An array length', 'A struct size'], correctOptionIndex: 1, explanation: 'Function pointers let C pass callbacks and build dispatch tables.' },
          { prompt: 'What should a qsort comparator return when *a < *b for ascending sort?', options: ['A negative integer', 'Zero', 'A positive integer', 'NULL'], correctOptionIndex: 0, explanation: 'Negative means a precedes b; 0 means equal; positive means a follows b.' }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Bit Manipulation, Preprocessor & Memory-Safe C',
        topic: 'C Systems Mastery',
        summary: 'Write safe macros, avoid macro double-evaluation traps, use bitwise idioms, and guard headers cleanly.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          { title: 'C Preprocessor Macros & Header Guards', channel: 'Jacob Sorber', url: 'https://www.youtube.com/watch?v=rM2zT5pK6yI', duration: '11 min' },
          { title: 'Bit Manipulation Tricks in C', channel: 'CodeVault', url: 'https://www.youtube.com/watch?v=8aFik6lPPaA', duration: '14 min' },
          { title: 'Undefined Behavior & Sanitizers in C', channel: 'CppCon', url: 'https://www.youtube.com/watch?v=yG1OZ69H_-o', duration: '18 min' }
        ],
        notesMarkdown: `# Bit Manipulation, Preprocessor & Memory-Safe C

## 1. Inline Functions vs Macros & Bitwise Systems Idioms

### Definition
The **C Preprocessor** performs text substitution before compilation (\`#include\`, \`#define\`, header guards), while **\`static inline\`** functions and **bitwise tricks** deliver zero-overhead, type-safe systems performance.

### Detailed Theory: What, Why & How It Works
- **Why \`#define SQ(x) ((x)*(x))\` is dangerous:** Calling \`SQ(i++)\` expands to \`((i++)*(i++))\`—incrementing \`i\` **twice** (Undefined Behavior)! Prefer \`static inline int sq(int x) { return x * x; }\`!
- **Brian Kernighan's bit-count trick:** \`n &= (n - 1)\` clears the lowest set \`1\`-bit in O(1), so counting set bits takes only \`popcount\` iterations instead of 32!

### Real-Life Example
Header include guards (\`#ifndef MY_H / #define MY_H / #endif\`) prevent duplicate struct definitions when 20 \`.c\` files include the same shared header!

### Syntax
\`\`\`c
static inline int is_pow2(unsigned x) {
    return x != 0 && (x & (x - 1)) == 0;
}
\`\`\`

### Sample Program & Output
\`\`\`c
#include <stdio.h>

static inline int is_pow2(unsigned x) {
    return x != 0 && (x & (x - 1)) == 0;
}

static int count_set_bits(unsigned x) {
    int c = 0;
    while (x) { x &= (x - 1); c++; }
    return c;
}

int main(void) {
    printf("16 pow2=%d, 18 pow2=%d, bits(29)=%d\\n",
           is_pow2(16), is_pow2(18), count_set_bits(29));
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
16 pow2=1, 18 pow2=0, bits(29)=4
\`\`\`

### Line-by-Line Explanation
- **Lines 3–5:** Checks power-of-two in O(1) using \`(x & (x - 1)) == 0\`.
- **Lines 7–11:** Counts set bits in \`29\` (\`11101\` binary -> \`4\` ones) in just 4 loop iterations!

### Key Points to Remember
- Prefer \`static inline\` functions and \`enum\` constants over function-like \`#define\` macros.
- Compile with \`-fsanitize=address,undefined\` during development to catch out-of-bounds reads and leaks instantly!

### Common Mistakes
- **Missing parentheses in macros:** \`#define DOUBLE(x) x * 2\` turns \`DOUBLE(3 + 1)\` into \`3 + 1 * 2 = 5\` instead of \`8\`!

### Tricks & Shortcuts
- **Power-of-two check in 1 line:** \`x && !(x & (x - 1))\` (remember to exclude \`x == 0\`!).
- **Isolate lowest set bit:** \`x & -x\` (used in Fenwick / Binary Indexed Trees!).

### Interview Questions & Answers
- **Q1: Why prefer \`static inline\` over a function-like \`#define\` macro in modern C?**
  **Answer:** \`static inline\` performs full type checking, evaluates arguments strictly once (no \`i++\` double-evaluation bug), and integrates cleanly with debuggers.

### Practice Problems

**Problem 1:** Count set bits in \`255\` (\`0xFF\`) using Brian Kernighan's \`x &= (x - 1)\` loop.

<details>
<summary>Show Hint</summary>
\`0xFF\` has 8 ones -> loop runs 8 times.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`c
#include <stdio.h>

int main(void) {
    unsigned x = 255;
    int count = 0;
    while (x) { x &= (x - 1); count++; }
    printf("Set bits in 255: %d\\n", count);
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
Set bits in 255: 8
\`\`\`
</details>`,
        questions: [
          { prompt: 'What bug occurs if you invoke #define SQ(x) ((x)*(x)) as SQ(i++)?', options: ['Compile error', 'i++ is evaluated twice (Undefined Behavior)', 'Returns 0', 'Slows linker'], correctOptionIndex: 1, explanation: 'Macro text substitution duplicates side-effect arguments.' },
          { prompt: 'What does n & (n - 1) do to a positive unsigned integer n?', options: ['Doubles n', 'Clears the lowest set (1) bit of n', 'Inverts all bits', 'Divides by 10'], correctOptionIndex: 1, explanation: 'Used both to test powers of two and for Kernighan popcount.' },
          { prompt: 'Why do C header files wrap declarations in #ifndef / #define / #endif?', options: ['Encrypts code', 'Prevents duplicate declaration errors if included multiple times', 'Optimizes loops', 'Allocates heap'], correctOptionIndex: 1, explanation: 'Include guards ensure each header is processed once per translation unit.' },
          { prompt: 'What does #define DOUBLE(x) x * 2 evaluate to for DOUBLE(2 + 3)?', options: ['10', '8 (2 + 3 * 2)', '12', '5'], correctOptionIndex: 1, explanation: 'Without parentheses around (x), operator precedence binds 3 * 2 first.' },
          { prompt: 'Which compiler sanitizer flag catches buffer overflows and use-after-free bugs during testing?', options: ['-fsanitize=address', '-Wall only', '-c', '-E'], correctOptionIndex: 0, explanation: 'AddressSanitizer (ASan) detects heap/stack OOB and use-after-free at runtime.' }
        ]
      }
    ]
  }
];

export const CPP_CURRICULUM = [
  {
    levelName: 'Basic',
    levelOrder: 1,
    levelDescription: 'Modern C++ syntax, references vs pointers, strings, vectors, and range-based loops.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Modern C++ Syntax, References & Vectors',
        topic: 'C++ Fundamentals',
        summary: 'Write clean modern C++ with std::string, std::vector, const references, and auto.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          { title: 'C++ Full Course for Beginners', channel: 'Bro Code', url: 'https://www.youtube.com/watch?v=-TkoO8Z07hI', duration: '35 min segment' },
          { title: 'References vs Pointers in C++', channel: 'The Cherno', url: 'https://www.youtube.com/watch?v=IzoFn3dfsPA', duration: '12 min' },
          { title: 'std::vector Explained in C++', channel: 'The Cherno', url: 'https://www.youtube.com/watch?v=PocJ5jXv8No', duration: '14 min' }
        ],
        notesMarkdown: `# Modern C++ Syntax, References & Vectors

## 1. References, \`std::vector\` & Zero-Copy \`const &\`

### Definition
**Modern C++ (C++17/20)** combines C-level speed with high-level zero-overhead abstractions like \`std::vector\`, \`std::string\`, and **references** (\`const T&\`) that avoid expensive copies safely.

### Detailed Theory: What, Why & How It Works

| Feature | Reference (\`T&\`) | Pointer (\`T*\`) |
| --- | --- | --- |
| Can be null? | **No** (must bind at init) | Yes (\`nullptr\`) |
| Reassignable to another object? | No | Yes |
| Syntax | Clean (\`x\`) | Explicit (\`*p\`, \`p->\`) |

### Real-Life Example
Passing \`const std::vector<int>& nums\` instead of \`std::vector<int> nums\` passes a 1-million-element array in O(1) without copying 4 MB of RAM!

### Syntax
\`\`\`cpp
#include <vector>
int sum(const std::vector<int>& v) {
    int s = 0; for (int x : v) s += x; return s;
}
\`\`\`

### Sample Program & Output
\`\`\`cpp
#include <iostream>
#include <vector>

int sum_vec(const std::vector<int>& nums) {
    int total = 0;
    for (int x : nums) total += x;
    return total;
}

int main() {
    std::vector<int> scores = {75, 85, 95};
    scores.push_back(100);
    std::cout << "Count=" << scores.size() << ", Sum=" << sum_vec(scores) << "\\n";
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
Count=4, Sum=355
\`\`\`

### Line-by-Line Explanation
- **Lines 4–8:** Takes \`nums\` by \`const&\` (zero copy, read-only) and loops cleanly with range-based \`for\`.
- **Lines 11–13:** Appends \`100\` dynamically and prints count \`4\` and sum \`355\`.

### Key Points to Remember
- Prefer \`std::vector\` and \`std::string\` over raw \`new[]\` / \`char*\` arrays in modern C++.
- Use \`v.reserve(n)\` before pushing \`n\` elements to eliminate repeated heap reallocations!

### Common Mistakes
- **Passing \`std::vector\` or \`std::string\` by value in tight loops:** Copies the entire container on every call!
- **Using \`std::endl\` inside fast loops:** Flushes stdout on every line; use \`"\\n"\` for 10x faster I/O!

### Tricks & Shortcuts
- **Competitive programming I/O speedup:** \`std::ios::sync_with_stdio(false); std::cin.tie(nullptr);\` plus \`"\\n"\` makes \`cin/cout\` as fast as \`scanf/printf\`!

### Interview Questions & Answers
- **Q1: Why is \`"\\n"\` faster than \`std::endl\` in C++?**
  **Answer:** \`std::endl\` inserts a newline **and** forces an expensive OS buffer flush every time; \`"\\n"\` buffers output efficiently.

### Practice Problems

**Problem 1:** Double every element in \`std::vector<int>{2, 4, 6}\` in-place using a reference range loop \`for (int& x : v)\`.

<details>
<summary>Show Hint</summary>
Notice the \`&\` in \`for (int& x : v) x *= 2;\`—without \`&\`, only copies are modified!
</details>

<details>
<summary>Show Solution</summary>

\`\`\`cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {2, 4, 6};
    for (int& x : v) x *= 2;
    std::cout << v[0] << " " << v[1] << " " << v[2] << "\\n";
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
4 8 12
\`\`\`
</details>`,
        questions: [
          { prompt: 'Why pass a large std::vector as const std::vector<int>& instead of by value?', options: ['Prevents copying the entire vector while guaranteeing read-only safety', 'Makes vector fixed-size', 'Required for push_back', 'Sorts the vector'], correctOptionIndex: 0, explanation: 'Pass-by-const-reference is O(1) zero-copy and prevents accidental mutation.' },
          { prompt: 'Why is "\\n" preferred over std::endl inside output loops?', options: ['std::endl forces a slow stdout flush on every single line', '"\\n" is only for C', 'std::endl skips lines', 'No difference'], correctOptionIndex: 0, explanation: 'Unnecessary flushes hurt I/O throughput dramatically.' },
          { prompt: 'What does v.reserve(1000) do on a std::vector?', options: ['Inserts 1000 zeros', 'Pre-allocates capacity for 1000 elements without changing size()', 'Locks the vector', 'Sorts it'], correctOptionIndex: 1, explanation: 'reserve() prevents repeated reallocations during push_back().' },
          { prompt: 'Can a C++ reference int& r be uninitialized or null?', options: ['Yes', 'No, a reference must bind to a valid object upon initialization', 'Only in classes', 'Only with auto'], correctOptionIndex: 1, explanation: 'Unlike pointers, references cannot be null or rebound.' },
          { prompt: 'What happens if you write for (int x : v) x *= 2; without &?', options: ['Modifies v in place', 'Modifies only local copies; v stays unchanged', 'Compile error', 'Doubles vector size'], correctOptionIndex: 1, explanation: 'Use int& x to mutate elements in place.' }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Classes, Constructors & RAII in C++',
        topic: 'C++ OOP & RAII',
        summary: 'Design classes with initializer lists, destructors, virtual functions, and deterministic RAII cleanup.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          { title: 'Classes, Constructors & Destructors in C++', channel: 'The Cherno', url: 'https://www.youtube.com/watch?v=2BP8NhxjrO0', duration: '14 min' },
          { title: 'RAII Explained in C++', channel: 'CppCon', url: 'https://www.youtube.com/watch?v=7QGDxG2-3M8', duration: '15 min' },
          { title: 'Virtual Functions & Polymorphism in C++', channel: 'The Cherno', url: 'https://www.youtube.com/watch?v=oIV2KchSyGQ', duration: '12 min' }
        ],
        notesMarkdown: `# Classes, Constructors & RAII in C++

## 1. RAII, Initializer Lists & Virtual Dispatch

### Definition
**RAII (Resource Acquisition Is Initialization)** ties resource ownership (memory, files, locks) to an object's stack lifetime: acquired in the **constructor**, automatically released in the **destructor** when scope exits—even if an exception is thrown!

### Detailed Theory: What, Why & How It Works
- **Member Initializer Lists:** \`Point(int x, int y) : x_(x), y_(y) {}\` constructs fields directly instead of default-constructing then assigning.
- **Virtual Destructor Rule:** Any polymorphic base class with \`virtual\` methods **must** declare \`virtual ~Base() = default;\` so deleting through a \`Base*\` runs the derived destructor too!

### Real-Life Example
\`std::lock_guard<std::mutex>\` uses RAII: constructing it locks the mutex, and leaving the function (via \`return\` or exception) automatically unlocks it—making forgotten unlocks impossible!

### Syntax
\`\`\`cpp
class Base {
public:
    virtual ~Base() = default;
    virtual double area() const = 0;
};
\`\`\`

### Sample Program & Output
\`\`\`cpp
#include <iostream>
#include <memory>

struct Shape {
    virtual ~Shape() = default;
    virtual int area() const = 0;
};

struct Box : Shape {
    int w, h;
    Box(int w, int h) : w(w), h(h) {}
    int area() const override { return w * h; }
};

int main() {
    std::unique_ptr<Shape> s = std::make_unique<Box>(5, 4);
    std::cout << "Polymorphic area=" << s->area() << "\\n";
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
Polymorphic area=20
\`\`\`

### Line-by-Line Explanation
- **Lines 4–13:** Declares abstract base \`Shape\` with a \`virtual\` destructor and \`Box\` using a member initializer list and \`override\`.
- **Line 16:** Manages heap memory automatically via RAII \`std::unique_ptr\`—zero manual \`delete\` needed!

### Key Points to Remember
- Always mark overriding methods \`override\` so the compiler catches signature mismatches.
- Prefer \`std::make_unique<T>(...)\` over raw \`new\`/\`delete\`.

### Common Mistakes
- **Omitting \`virtual\` on a polymorphic base destructor:** Causes partial destruction and memory leaks when deleting derived objects via base pointer!

### Tricks & Shortcuts
- **Rule of Zero:** Store resources in standard RAII types (\`std::vector\`, \`std::string\`, \`std::unique_ptr\`) so you don't have to hand-write custom destructors or copy/move operators at all!

### Interview Questions & Answers
- **Q1: What is RAII and why is it central to C++?**
  **Answer:** Binding resources to object lifetimes ensures deterministic, exception-safe cleanup via destructors without needing a garbage collector.

### Practice Problems

**Problem 1:** Add a \`Square\` class inheriting \`Shape\` with side \`6\` and print its area via \`std::unique_ptr<Shape>\`.

<details>
<summary>Show Hint</summary>
Override \`int area() const override { return side * side; }\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`cpp
#include <iostream>
#include <memory>

struct Shape { virtual ~Shape() = default; virtual int area() const = 0; };
struct Square : Shape {
    int s;
    explicit Square(int s) : s(s) {}
    int area() const override { return s * s; }
};

int main() {
    std::unique_ptr<Shape> sq = std::make_unique<Square>(6);
    std::cout << "Square area=" << sq->area() << "\\n";
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
Square area=36
\`\`\`
</details>`,
        questions: [
          { prompt: 'What does RAII stand for in C++?', options: ['Random Array Index Init', 'Resource Acquisition Is Initialization', 'Runtime Allocator Interface', 'Recursive Abstract Inheritance'], correctOptionIndex: 1, explanation: 'RAII ties resource release deterministically to object destructors.' },
          { prompt: 'Why must a polymorphic base class declare a virtual destructor?', options: ['Ensures derived class destructors run when deleting through a base pointer', 'Speeds up math', 'Allows multiple main()', 'Disables inheritance'], correctOptionIndex: 0, explanation: 'Deleting a derived object through a non-virtual base destructor is undefined behavior.' },
          { prompt: 'What does the Rule of Zero recommend in modern C++?', options: ['Never write classes', 'Use RAII members (vector, string, unique_ptr) so custom destructors and copy/move ops are unnecessary', 'Return 0 from all functions', 'Avoid STL'], correctOptionIndex: 1, explanation: 'Composing standard RAII types eliminates manual memory management bugs.' },
          { prompt: 'What does the override specifier verify at compile time?', options: ['Method is private', 'Method genuinely overrides a virtual base-class method', 'Method is static', 'Runs faster'], correctOptionIndex: 1, explanation: 'override catches subtle signature or const-ness typos at compile time.' },
          { prompt: 'Why prefer member initializer lists over assignment inside constructor bodies?', options: ['Directly constructs members once instead of default-constructing then reassigning', 'Shorter variable names', 'Skips destructors', 'Required for int'], correctOptionIndex: 0, explanation: 'Initializer lists are mandatory for const/reference members and faster for objects.' }
        ]
      }
    ]
  },
  {
    levelName: 'Intermediate',
    levelOrder: 2,
    levelDescription: 'STL containers (unordered_map, set, priority_queue), algorithms, iterators, and smart pointers.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'C++ STL Containers, Iterators & Algorithms',
        topic: 'C++ STL',
        summary: 'Solve DSA problems cleanly using std::sort, lower_bound, unordered_map, set, and priority_queue.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          { title: 'Complete C++ STL in One Video', channel: 'Striver (take U forward)', url: 'https://www.youtube.com/watch?v=RRVYp_O5C_0', duration: '35 min segment' },
          { title: 'std::map vs std::unordered_map', channel: 'The Cherno', url: 'https://www.youtube.com/watch?v=KiB0vRi2w4w', duration: '15 min' },
          { title: 'STL Algorithms Every C++ Dev Should Know', channel: 'CppCon', url: 'https://www.youtube.com/watch?v=2olsGf6JIkU', duration: '25 min' }
        ],
        notesMarkdown: `# C++ STL Containers, Iterators & Algorithms

## 1. Associative Containers & \`<algorithm>\`

### Definition
The **C++ Standard Template Library (STL)** provides generic, cache-friendly containers (\`vector\`, \`map\`, \`unordered_map\`, \`set\`, \`priority_queue\`) decoupled from algorithms (\`sort\`, \`lower_bound\`, \`accumulate\`) via **iterators**.

### Detailed Theory: What, Why & How It Works

| Container | Backing Structure | Lookup | Ordering |
| --- | --- | --- | --- |
| \`std::unordered_map\` | Hash table | O(1) avg | Unordered |
| \`std::map\` | Red-Black Tree | O(log n) | Sorted by key |
| \`std::priority_queue\` | Max-Heap (default) | O(1) top, O(log n) push/pop | Largest first |

### Real-Life Example
Combining \`std::sort\` + \`std::lower_bound\` gives O(log n) binary search in 2 lines—zero off-by-one bugs!

### Syntax
\`\`\`cpp
std::sort(v.begin(), v.end());
auto it = std::lower_bound(v.begin(), v.end(), target);
\`\`\`

### Sample Program & Output
\`\`\`cpp
#include <algorithm>
#include <iostream>
#include <map>
#include <vector>

int main() {
    std::vector<int> v = {30, 10, 50, 20, 40};
    std::sort(v.begin(), v.end());
    auto it = std::lower_bound(v.begin(), v.end(), 30);

    std::map<std::string, int> freq;
    for (const auto& w : {"cpp", "dsa", "cpp", "os"}) freq[w]++;

    std::cout << "30 at index=" << (it - v.begin()) << ", cpp=" << freq["cpp"] << "\\n";
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
30 at index=2, cpp=2
\`\`\`

### Line-by-Line Explanation
- **Lines 8–9:** Sorts \`v\` in O(n log n) and finds the first element \`>= 30\` in O(log n) via \`std::lower_bound\`.
- **Lines 11–12:** Counts frequencies cleanly with \`std::map\`.

### Key Points to Remember
- \`std::priority_queue<int>\` is a **max-heap** by default! For a min-heap, declare \`std::priority_queue<int, std::vector<int>, std::greater<int>>\`.
- \`map[missing_key]\` **inserts** a default \`0\` entry! Use \`map.find(k) != map.end()\` (or \`.contains(k)\` in C++20) when only checking membership.

### Common Mistakes
- **Checking \`if (mp[k] > 0)\` repeatedly:** Bloats the map with zero entries for every missing key!

### Tricks & Shortcuts
- **Count occurrences in sorted vector in O(log n):** \`upper_bound(all, x) - lower_bound(all, x)\`!
- **Deduplicate sorted vector in 1 line:** \`v.erase(std::unique(v.begin(), v.end()), v.end());\`!

### Interview Questions & Answers
- **Q1: When should you choose \`std::map\` over \`std::unordered_map\`?**
  **Answer:** When you need sorted iteration, range queries (\`lower_bound\`/\`upper_bound\`), or worst-case guaranteed O(log n) resistance against hash-collision attacks.

### Practice Problems

**Problem 1:** Pop the smallest element from \`{25, 10, 40, 15}\` using a C++ min-heap \`priority_queue\`.

<details>
<summary>Show Hint</summary>
Declare \`std::priority_queue<int, std::vector<int>, std::greater<int>> pq;\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`cpp
#include <iostream>
#include <queue>
#include <vector>

int main() {
    std::priority_queue<int, std::vector<int>, std::greater<int>> pq;
    for (int x : {25, 10, 40, 15}) pq.push(x);
    std::cout << "Min=" << pq.top() << "\\n";
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
Min=10
\`\`\`
</details>`,
        questions: [
          { prompt: 'By default, std::priority_queue<int> in C++ is a:', options: ['Min-heap', 'Max-heap', 'FIFO queue', 'Sorted list'], correctOptionIndex: 1, explanation: 'std::priority_queue uses std::less<T> by default, keeping the maximum on top.' },
          { prompt: 'What is the side effect of evaluating mp["missing"] on a std::map<std::string, int>?', options: ['Throws exception', 'Inserts "missing" with default value 0', 'Returns -1', 'Clears the map'], correctOptionIndex: 1, explanation: 'operator[] inserts missing keys; use find() or count() for read-only lookup.' },
          { prompt: 'What does std::lower_bound(begin, end, x) return on a sorted range?', options: ['Last element < x', 'Iterator to the first element >= x', 'Sum of elements', 'Minimum element'], correctOptionIndex: 1, explanation: 'lower_bound performs binary search for the first position >= x.' },
          { prompt: 'What is the time complexity of lookup in std::map?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], correctOptionIndex: 1, explanation: 'std::map is a balanced Red-Black Tree with O(log n) lookup.' },
          { prompt: 'How do you remove consecutive duplicates from a sorted std::vector v using STL?', options: ['std::unique alone', 'v.erase(std::unique(v.begin(), v.end()), v.end())', 'v.clear()', 'std::sort twice'], correctOptionIndex: 1, explanation: 'std::unique compacts unique items to the front and returns the new end iterator for erase().' }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Smart Pointers & Move Semantics',
        topic: 'C++ Smart Pointers & Move',
        summary: 'Eliminate memory leaks with unique_ptr/shared_ptr/weak_ptr and transfer resources in O(1) via std::move.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          { title: 'Smart Pointers in C++ (unique, shared, weak)', channel: 'The Cherno', url: 'https://www.youtube.com/watch?v=UOB7-B2MfwA', duration: '15 min' },
          { title: 'Move Semantics & std::move Explained', channel: 'The Cherno', url: 'https://www.youtube.com/watch?v=ehMg6zvXuMY', duration: '18 min' },
          { title: 'Breaking shared_ptr Cycles with weak_ptr', channel: 'Mike Shah', url: 'https://www.youtube.com/watch?v=I6l6W8s5J3M', duration: '10 min' }
        ],
        notesMarkdown: `# Smart Pointers & Move Semantics

## 1. Ownership Smart Pointers & Zero-Copy \`std::move\`

### Definition
**Smart pointers** (\`unique_ptr\`, \`shared_ptr\`, \`weak_ptr\`) automate heap ownership cleanly, while **move semantics** (\`std::move\`, rvalue references \`T&&\`) transfer internal buffers in O(1) instead of deep-copying!

### Detailed Theory: What, Why & How It Works

| Smart Pointer | Ownership | Overhead | Use Case |
| --- | --- | --- | --- |
| \`std::unique_ptr\` | Exclusive (move-only) | **Zero** (same size as raw \`T*\`) | Default choice 90% of the time |
| \`std::shared_ptr\` | Shared (atomic ref-count) | Control block + atomic inc/dec | Genuine shared lifetime |
| \`std::weak_ptr\` | Non-owning observer | Control block check (\`.lock()\`) | Breaks \`shared_ptr\` reference cycles! |

### Real-Life Example
**Copying** a \`std::vector\` is photocopying a 500-page binder; **Moving** it (\`std::move\`) is simply handing the binder directly to the next person in O(1)!

### Syntax
\`\`\`cpp
auto p1 = std::make_unique<int>(42);
auto p2 = std::move(p1); // p1 is now nullptr
\`\`\`

### Sample Program & Output
\`\`\`cpp
#include <iostream>
#include <memory>
#include <string>
#include <utility>

int main() {
    auto p1 = std::make_unique<std::string>("SkillnaviX");
    auto p2 = std::move(p1);
    std::cout << "p1 null=" << (p1 == nullptr) << ", p2=" << *p2 << "\\n";

    auto s1 = std::make_shared<int>(99);
    auto s2 = s1;
    std::weak_ptr<int> w = s1;
    std::cout << "shared use_count=" << s1.use_count() << ", weak expired=" << w.expired() << "\\n";
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
p1 null=1, p2=SkillnaviX
shared use_count=2, weak expired=0
\`\`\`

### Line-by-Line Explanation
- **Lines 7–9:** Transfers exclusive ownership from \`p1\` to \`p2\` in O(1), leaving \`p1 == nullptr\`.
- **Lines 11–14:** Shows \`shared_ptr\` count is \`2\` while \`weak_ptr\` observes without incrementing \`use_count\`.

### Key Points to Remember
- Default to **\`std::unique_ptr\`**—only reach for \`shared_ptr\` when ownership is genuinely shared!
- \`std::move(x)\` does **not** move anything by itself—it casts \`x\` to an rvalue reference (\`T&&\`) enabling a move constructor/assignment to steal its resources.

### Common Mistakes
- **Two \`shared_ptr\` nodes pointing to each other (A -> B and B -> A):** Refcounts never drop to 0 (leak!); make the back-pointer a \`std::weak_ptr\`.

### Tricks & Shortcuts
- **\`std::make_shared\` bonus:** Allocates the object and its ref-count control block in **one single heap allocation** instead of two!

### Interview Questions & Answers
- **Q1: Why does \`std::weak_ptr\` exist?**
  **Answer:** To observe a \`shared_ptr\`-managed object without incrementing its strong reference count—preventing circular-reference memory leaks.

### Practice Problems

**Problem 1:** Move a \`std::vector<int>{1, 2, 3, 4}\` from \`a\` to \`b\` using \`std::move\` and print \`a.size()\` and \`b.size()\`.

<details>
<summary>Show Hint</summary>
Write \`auto b = std::move(a);\`; \`a.size()\` becomes \`0\` and \`b.size()\` becomes \`4\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`cpp
#include <iostream>
#include <utility>
#include <vector>

int main() {
    std::vector<int> a = {1, 2, 3, 4};
    auto b = std::move(a);
    std::cout << "a.size=" << a.size() << ", b.size=" << b.size() << "\\n";
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
a.size=0, b.size=4
\`\`\`
</details>`,
        questions: [
          { prompt: 'Which smart pointer has ZERO memory/runtime overhead compared to a raw pointer?', options: ['std::shared_ptr', 'std::unique_ptr', 'std::weak_ptr', 'std::auto_ptr'], correctOptionIndex: 1, explanation: 'unique_ptr compiles down to a single raw pointer with automatic destructor delete.' },
          { prompt: 'How do you break a circular reference leak between two std::shared_ptr objects?', options: ['Use raw malloc', 'Make one direction a std::weak_ptr', 'Call std::move twice', 'Disable destructors'], correctOptionIndex: 1, explanation: 'weak_ptr does not increment the strong reference count.' },
          { prompt: 'What does std::move(x) actually do?', options: ['Copies bytes immediately', 'Casts x to an rvalue reference (T&&) so move constructors/assignments can steal its resources', 'Frees x immediately', 'Sorts x'], correctOptionIndex: 1, explanation: 'std::move is an unconditional cast to rvalue reference.' },
          { prompt: 'Why is std::make_shared<T>(...) faster than std::shared_ptr<T>(new T(...))?', options: ['Combines object and control block into one single heap allocation', 'Skips constructors', 'Disables ref-counting', 'Allocates on stack'], correctOptionIndex: 0, explanation: 'Single allocation improves cache locality and cuts allocator calls in half.' },
          { prompt: 'Can you copy a std::unique_ptr?', options: ['Yes freely', 'No, unique_ptr is move-only to enforce single ownership', 'Only for int', 'Only inside loops'], correctOptionIndex: 1, explanation: 'Copy constructor/assignment are deleted on unique_ptr.' }
        ]
      }
    ]
  },
  {
    levelName: 'Advanced',
    levelOrder: 3,
    levelDescription: 'Templates, lambdas, constexpr compile-time evaluation, and C++ multithreading/mutexes.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Templates, Lambdas & Compile-Time constexpr',
        topic: 'C++ Templates & Lambdas',
        summary: 'Write generic zero-overhead templates, capture lambdas safely, and compute constants at compile time with constexpr.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          { title: 'C++ Templates Explained', channel: 'The Cherno', url: 'https://www.youtube.com/watch?v=I-hZkUa9mIs', duration: '15 min' },
          { title: 'Lambdas in C++ Explained', channel: 'The Cherno', url: 'https://www.youtube.com/watch?v=mWgmBBz0y8c', duration: '11 min' },
          { title: 'constexpr in Modern C++', channel: 'Jason Turner (C++ Weekly)', url: 'https://www.youtube.com/watch?v=4pKtPWcl1Go', duration: '9 min' }
        ],
        notesMarkdown: `# Templates, Lambdas & Compile-Time constexpr

## 1. Zero-Overhead Generics, Lambdas & \`constexpr\`

### Definition
**Templates** generate type-specific machine code at compile time with zero runtime boxing overhead, **lambdas** create inline callable closures (\`[captures](params){ body }\`), and **\`constexpr\`** shifts pure calculations from runtime to compile time!

### Detailed Theory: What, Why & How It Works
- Unlike Java generics (type erasure), C++ templates **instantiate** specialized optimized functions per type (\`clamp_val<int>\`, \`clamp_val<double>\`) that the compiler can fully inline!
- **Lambda Captures:** \`[=]\` captures by value, \`[&]\` captures by reference, \`[x, &y]\` captures explicitly (safest!).

### Real-Life Example
Computing lookup tables or hash constants with \`constexpr\` means zero runtime startup cost—the answer is baked straight into the compiled binary!

### Syntax
\`\`\`cpp
template <typename T>
constexpr T clamp_val(T x, T lo, T hi) {
    return x < lo ? lo : (x > hi ? hi : x);
}
\`\`\`

### Sample Program & Output
\`\`\`cpp
#include <algorithm>
#include <iostream>
#include <vector>

template <typename T>
constexpr T clamp_val(T x, T lo, T hi) {
    return x < lo ? lo : (x > hi ? hi : x);
}

int main() {
    constexpr int capped = clamp_val(120, 0, 100);
    std::vector<int> v = {45, 72, 88, 61, 95};
    int threshold = 70;
    auto passed = std::count_if(v.begin(), v.end(), [threshold](int s) { return s >= threshold; });
    std::cout << "Capped=" << capped << ", Passed=" << passed << "\\n";
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
Capped=100, Passed=3
\`\`\`

### Line-by-Line Explanation
- **Lines 5–8:** Generic \`constexpr\` template evaluated right at compile time for \`clamp_val(120, 0, 100) == 100\`.
- **Lines 13–14:** Captures \`threshold\` explicitly by value inside a lambda passed to \`std::count_if\`.

### Key Points to Remember
- Never return a lambda that captures local variables by reference (\`[&]\`) after the function returns—dangling reference!
- Keep template definitions in **header files** (\`.hpp\`) so every translation unit can instantiate them.

### Common Mistakes
- **Putting template method implementations inside a separate \`.cpp\` file:** Causes linker \`undefined reference\` errors!

### Tricks & Shortcuts
- **Compile-time assertion check:** Pair \`constexpr\` with \`static_assert(clamp_val(120, 0, 100) == 100);\` to unit-test logic at compile time!

### Interview Questions & Answers
- **Q1: How do C++ templates differ from Java generics?**
  **Answer:** C++ templates generate specialized native code per type at compile time (works on primitives, zero boxing); Java uses type erasure over \`Object\` references.

### Practice Problems

**Problem 1:** Sort \`{5, 2, 9, 1}\` descending using \`std::sort\` and a C++ lambda comparator.

<details>
<summary>Show Hint</summary>
Pass \`[](int a, int b) { return a > b; }\` as the 3rd argument to \`std::sort\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`cpp
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {5, 2, 9, 1};
    std::sort(v.begin(), v.end(), [](int a, int b) { return a > b; });
    std::cout << v[0] << " " << v[1] << " " << v[2] << " " << v[3] << "\\n";
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
9 5 2 1
\`\`\`
</details>`,
        questions: [
          { prompt: 'When does a constexpr function with constant arguments evaluate in C++?', options: ['Only at runtime', 'At compile time', 'Inside the linker only', 'In JavaScript'], correctOptionIndex: 1, explanation: 'constexpr enables compile-time evaluation and static_assert verification.' },
          { prompt: 'What does [threshold](int s) { return s >= threshold; } capture?', options: ['threshold by reference', 'threshold by value', 'All globals by pointer', 'Nothing'], correctOptionIndex: 1, explanation: 'Listing a variable name without & captures it by value.' },
          { prompt: 'Why are C++ template definitions typically placed in header (.hpp) files?', options: ['Compiler needs the full template body at every call site to instantiate concrete types', 'C++ forbids .cpp files', 'Makes files smaller', 'Required by printf'], correctOptionIndex: 0, explanation: 'Templates are instantiated per type during compilation.' },
          { prompt: 'What hazard arises if a lambda capturing [&] outlives the function that created it?', options: ['Faster execution', 'Dangling references to destroyed local stack variables', 'Extra memory copy', 'Compile-time constant'], correctOptionIndex: 1, explanation: 'Capture by value when lambdas escape their defining scope.' },
          { prompt: 'Which construct verifies a boolean condition at COMPILE time in C++?', options: ['assert()', 'static_assert()', 'if()', 'throw'], correctOptionIndex: 1, explanation: 'static_assert fails compilation immediately if a constexpr condition is false.' }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Concurrency: std::thread, std::mutex & Atomics',
        topic: 'C++ Multithreading',
        summary: 'Spawn threads cleanly with std::thread, protect shared state with scoped_lock/lock_guard, and use std::atomic.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          { title: 'Threads & Mutexes in C++', channel: 'The Cherno', url: 'https://www.youtube.com/watch?v=wXBcwQhXX_I', duration: '13 min' },
          { title: 'std::scoped_lock & Avoiding Deadlocks in C++', channel: 'Mike Shah', url: 'https://www.youtube.com/watch?v=eZ8yKZo-PGw', duration: '12 min' },
          { title: 'C++ std::atomic Explained', channel: 'CppCon', url: 'https://www.youtube.com/watch?v=ZQFzMfHIxng', duration: '20 min' }
        ],
        notesMarkdown: `# Concurrency: std::thread, std::mutex & Atomics

## 1. Data Races, RAII Locks & Lock-Free \`std::atomic\`

### Definition
**C++ Concurrency** (\`<thread>\`, \`<mutex>\`, \`<atomic>\`) runs parallel work across CPU cores while preventing undefined-behavior **data races** via RAII locks (\`std::lock_guard\`, \`std::scoped_lock\`) or lock-free \`std::atomic<T>\`.

### Detailed Theory: What, Why & How It Works
- **Never call bare \`m.lock()\` / \`m.unlock()\`:** If an exception is thrown between them, the mutex stays locked forever! Always wrap in \`std::lock_guard<std::mutex> lk(m);\`.
- **Deadlock-free multi-locking (C++17):** \`std::scoped_lock lk(m1, m2);\` locks multiple mutexes atomically using a deadlock-avoidance algorithm!

### Real-Life Example
\`std::scoped_lock(acctA.mtx, acctB.mtx)\` lets two bank transfers run in opposite directions simultaneously with zero risk of deadlocking!

### Syntax
\`\`\`cpp
std::mutex mtx;
{
    std::lock_guard<std::mutex> lock(mtx);
    shared_counter++;
}
\`\`\`

### Sample Program & Output
\`\`\`cpp
#include <atomic>
#include <iostream>
#include <thread>

int main() {
    std::atomic<int> total{0};
    auto worker = [&]() {
        for (int i = 0; i < 1000; i++) total.fetch_add(1, std::memory_order_relaxed);
    };
    std::thread t1(worker);
    std::thread t2(worker);
    t1.join();
    t2.join();
    std::cout << "Atomic total=" << total.load() << "\\n";
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
Atomic total=2000
\`\`\`

### Line-by-Line Explanation
- **Lines 6–9:** Uses lock-free \`std::atomic<int>\` so two concurrent threads safely add \`1000\` each with zero data race.
- **Lines 10–13:** Spawns and joins both threads cleanly before printing \`2000\`.

### Key Points to Remember
- Always call \`.join()\` (or use C++20 \`std::jthread\`) before a \`std::thread\` object is destroyed—destroying a joinable \`std::thread\` calls \`std::terminate()\`!

### Common Mistakes
- **Forgetting \`t.join()\`:** Crashes the process immediately on scope exit!
- **Locking two mutexes in opposite order manually:** Use \`std::scoped_lock(m1, m2)\` instead.

### Tricks & Shortcuts
- **\`std::scoped_lock(m1, m2)\` trick:** Replaces manual lock ordering in 1 line with guaranteed deadlock-free acquisition and RAII unlock!

### Interview Questions & Answers
- **Q1: What happens in C++ if a \`std::thread\` goes out of scope without \`join()\` or \`detach()\`?**
  **Answer:** Its destructor immediately calls \`std::terminate()\`, aborting the program.

### Practice Problems

**Problem 1:** Protect a shared \`int sum = 0\` across two threads adding \`50\` each using \`std::mutex\` and \`std::lock_guard\`.

<details>
<summary>Show Hint</summary>
Lock \`std::lock_guard<std::mutex> lk(mtx);\` before \`sum += 50;\` and join both threads.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`cpp
#include <iostream>
#include <mutex>
#include <thread>

int main() {
    int sum = 0;
    std::mutex mtx;
    auto add50 = [&]() {
        std::lock_guard<std::mutex> lk(mtx);
        sum += 50;
    };
    std::thread t1(add50), t2(add50);
    t1.join(); t2.join();
    std::cout << "Guarded sum=" << sum << "\\n";
    return 0;
}
\`\`\`

**Output:**
\`\`\`output
Guarded sum=100
\`\`\`
</details>`,
        questions: [
          { prompt: 'What happens if a joinable std::thread is destroyed without calling join() or detach()?', options: ['Joins automatically', 'Calls std::terminate() and aborts the program', 'Runs in background safely', 'Returns 0'], correctOptionIndex: 1, explanation: 'Always join() std::thread (or use C++20 std::jthread).' },
          { prompt: 'Why prefer std::lock_guard over manual mtx.lock() and mtx.unlock()?', options: ['RAII guarantees unlock even when exceptions or early returns occur', 'Skips locking', 'Only works on single thread', 'Smaller ints'], correctOptionIndex: 0, explanation: 'RAII prevents permanently locked mutexes.' },
          { prompt: 'Which C++17 lock wrapper safely acquires multiple mutexes without deadlocking?', options: ['std::unique_ptr', 'std::scoped_lock', 'std::pair', 'std::vector'], correctOptionIndex: 1, explanation: 'std::scoped_lock locks multiple mutexes atomically using deadlock avoidance.' },
          { prompt: 'What is a Data Race in C++?', options: ['Fast sorting', 'Two threads accessing the same non-atomic memory concurrently where at least one is a write (Undefined Behavior)', 'Using two vectors', 'Calling join() twice'], correctOptionIndex: 1, explanation: 'Synchronize shared mutable state with mutexes or std::atomic.' },
          { prompt: 'Which header provides lock-free atomic integers in C++?', options: ['<atomic>', '<stdio.h>', '<cmath>', '<iomanip>'], correctOptionIndex: 0, explanation: 'std::atomic<T> is defined in <atomic>.' }
        ]
      }
    ]
  }
];

export const JAVASCRIPT_CURRICULUM = [
  {
    levelName: 'Basic',
    levelOrder: 1,
    levelDescription: 'JS types, strict equality, functions, arrays (map/filter/reduce), and objects.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'JavaScript Fundamentals, Scope & Types',
        topic: 'JS Fundamentals',
        summary: 'Master let/const, dynamic types, strict equality (===), truthiness, and template literals.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          { title: 'JavaScript Full Course for Beginners', channel: 'Bro Code', url: 'https://www.youtube.com/watch?v=lfmg-EJ8gm4', duration: '35 min segment' },
          { title: 'JavaScript Crash Course', channel: 'Traversy Media', url: 'https://www.youtube.com/watch?v=hdI2bqOjy3c', duration: '30 min segment' },
          { title: 'let vs const vs var in JavaScript', channel: 'Web Dev Simplified', url: 'https://www.youtube.com/watch?v=9WIJucse4YQ', duration: '10 min' }
        ],
        notesMarkdown: `# JavaScript Fundamentals, Scope & Types

## 1. Block Scope, Strict Equality & Coercion Traps

### Definition
**JavaScript** is the universal dynamically typed scripting language of browsers and Node.js servers, supporting functional, object-oriented, and asynchronous event-driven programming.

### Detailed Theory: What, Why & How It Works
- **7 Primitive Types:** \`string\`, \`number\`, \`bigint\`, \`boolean\`, \`undefined\`, \`symbol\`, and \`null\` (note historical quirk: \`typeof null === "object"\`!).
- **Strict vs Loose Equality:** \`===\` checks type AND value; \`==\` silently coerces types (\`"0" == false\` is \`true\`!).

### Real-Life Example
Every interactive button, client-side validation, and Express backend route in SkillnaviX runs on JavaScript!

### Syntax
\`\`\`javascript
const score = 88;
const label = \`Score: \${score}%\`;
const safeName = user?.name ?? 'Guest';
\`\`\`

### Sample Program & Output
\`\`\`javascript
const raw = '42';
const num = Number(raw);
const user = { name: 'Riya', score: 0 };
console.log('=== check:', raw === num, '| == check:', raw == num);
console.log('Nullish ?? preserves 0:', user.score ?? 50, '| || replaces 0:', user.score || 50);
\`\`\`

**Output:**
\`\`\`output
=== check: false | == check: true
Nullish ?? preserves 0: 0 | || replaces 0: 50
\`\`\`

### Line-by-Line Explanation
- **Line 4:** Contrasts strict \`===\` (\`false\`) vs coercive \`==\` (\`true\`).
- **Line 5:** Proves **nullish coalescing (\`??\`)** keeps legitimate \`0\` scores intact, whereas \`||\` accidentally overwrites \`0\` with \`50\`!

### Key Points to Remember
- Always use \`??\` instead of \`||\` when \`0\`, \`""\`, or \`false\` are valid values!
- Use optional chaining \`obj?.nested?.prop\` to avoid \`Cannot read properties of undefined\`.

### Common Mistakes
- **Writing \`score || 50\` when a student actually scored \`0\`:** Silently turns \`0\` into \`50\`!

### Tricks & Shortcuts
- **Quick null-safe default:** \`const score = input?.score ?? 0;\` handles \`null\`/\`undefined\` cleanly in 1 expression while preserving \`0\`.

### Interview Questions & Answers
- **Q1: What is the difference between \`||\` and \`??\` in JavaScript?**
  **Answer:** \`||\` falls back on **any falsy value** (\`0\`, \`""\`, \`false\`, \`NaN\`, \`null\`, \`undefined\`); \`??\` falls back **only** on \`null\` or \`undefined\`.

### Practice Problems

**Problem 1:** Safely read \`cfg.retries\` defaulting to \`3\` when \`cfg = { retries: 0 }\` vs \`cfg = {}\`.

<details>
<summary>Show Hint</summary>
Use \`cfg.retries ?? 3\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`javascript
console.log({ retries: 0 }.retries ?? 3, {}.retries ?? 3);
\`\`\`

**Output:**
\`\`\`output
0 3
\`\`\`
</details>`,
        questions: [
          { prompt: 'What does 0 ?? 10 evaluate to in JavaScript?', options: ['10', '0', 'undefined', 'NaN'], correctOptionIndex: 1, explanation: 'Nullish coalescing (??) only falls back for null or undefined, preserving 0.' },
          { prompt: 'What does typeof null return in JavaScript (famous historical quirk)?', options: ['"null"', '"object"', '"undefined"', '"boolean"'], correctOptionIndex: 1, explanation: 'typeof null returns "object"; check value === null directly.' },
          { prompt: 'Which operator avoids implicit type coercion during comparison?', options: ['==', '===', '=', '~'], correctOptionIndex: 1, explanation: 'Strict equality (===) checks both type and value.' },
          { prompt: 'What does optional chaining (user?.profile?.email) return if profile is undefined?', options: ['Throws TypeError', 'undefined', 'null', '""'], correctOptionIndex: 1, explanation: 'Optional chaining short-circuits safely to undefined.' },
          { prompt: 'Which declaration is block-scoped and cannot be reassigned?', options: ['var', 'let', 'const', 'global'], correctOptionIndex: 2, explanation: 'const creates a block-scoped non-reassignable binding.' }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Arrays, Higher-Order Functions & Objects',
        topic: 'JS Arrays & Objects',
        summary: 'Transform collections declaratively with map, filter, reduce, Set, Map, and spread/destructuring.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          { title: 'JavaScript map, filter and reduce Explained', channel: 'Web Dev Simplified', url: 'https://www.youtube.com/watch?v=R8rmfD9Y5-c', duration: '11 min' },
          { title: 'JavaScript Destructuring & Spread Operator', channel: 'Fireship', url: 'https://www.youtube.com/watch?v=NIq3qLaHCIs', duration: '9 min' },
          { title: 'JS Map and Set Data Structures', channel: 'Traversy Media', url: 'https://www.youtube.com/watch?v=yAuE53k603A', duration: '14 min' }
        ],
        notesMarkdown: `# Arrays, Higher-Order Functions & Objects

## 1. \`map\`, \`filter\`, \`reduce\` & Non-Mutating Array Tricks

### Definition
**Higher-order array methods** (\`map\`, \`filter\`, \`reduce\`, \`find\`, \`some\`, \`every\`) transform data cleanly into new arrays without mutating the original source.

### Detailed Theory: What, Why & How It Works
- **\`Array.prototype.sort()\` trap:** Default \`.sort()\` converts numbers to **strings** (\`[10, 2, 1].sort()\` becomes \`[1, 10, 2]\`!)—always pass a numeric comparator \`(a, b) => a - b\`!

### Real-Life Example
Deduplicating selected skills and ranking top matches in a React UI takes 2 lines with \`new Set()\` and \`.filter().sort()\`.

### Syntax
\`\`\`javascript
const unique = [...new Set(items)];
const sorted = [...nums].sort((a, b) => a - b);
\`\`\`

### Sample Program & Output
\`\`\`javascript
const nums = [10, 2, 35, 2, 18];
const uniqueSorted = [...new Set(nums)].sort((a, b) => a - b);
const total = uniqueSorted.reduce((acc, n) => acc + n, 0);
console.log('Unique sorted:', uniqueSorted.join(', '));
console.log('Sum:', total);
\`\`\`

**Output:**
\`\`\`output
Unique sorted: 2, 10, 18, 35
Sum: 65
\`\`\`

### Line-by-Line Explanation
- **Line 2:** Deduplicates with \`Set\`, spreads into a new array, and sorts numerically with \`(a, b) => a - b\`.
- **Line 3:** Sums cleanly with \`reduce\` starting from initial value \`0\`.

### Key Points to Remember
- Always pass an initial accumulator (\`0\`, \`{}\`, \`[]\`) to \`.reduce()\` so empty arrays never throw \`TypeError\`.
- Copy before sorting (\`[...arr].sort(...)\` or ES2023 \`arr.toSorted(...)\`) because \`.sort()\` mutates in place!

### Common Mistakes
- **Calling \`[10, 2, 1].sort()\` without a comparator:** Sorts lexicographically as \`[1, 10, 2]\`!

### Tricks & Shortcuts
- **1-line array deduplication:** \`const uniq = [...new Set(arr)];\` preserves first-seen insertion order in O(n)!

### Interview Questions & Answers
- **Q1: Why does \`[10, 2, 1].sort()\` return \`[1, 10, 2]\` in JavaScript?**
  **Answer:** Without a comparator function, \`Array.prototype.sort\` converts elements to UTF-16 strings and sorts alphabetically (\`"10" < "2"\`).

### Practice Problems

**Problem 1:** Filter scores \`>= 70\` from \`[55, 72, 88, 60, 90]\` and compute their sum.

<details>
<summary>Show Hint</summary>
Chain \`.filter(s => s >= 70).reduce((a, b) => a + b, 0)\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`javascript
const sum = [55, 72, 88, 60, 90].filter((s) => s >= 70).reduce((a, b) => a + b, 0);
console.log('Passed sum:', sum);
\`\`\`

**Output:**
\`\`\`output
Passed sum: 250
\`\`\`
</details>`,
        questions: [
          { prompt: 'What does [10, 2, 1].sort() return in JavaScript without a comparator?', options: ['[1, 2, 10]', '[1, 10, 2]', '[10, 2, 1]', 'Throws TypeError'], correctOptionIndex: 1, explanation: 'Default sort compares elements as strings ("10" comes before "2").' },
          { prompt: 'Which expression deduplicates an array in O(n) while preserving insertion order?', options: ['arr.sort()', '[...new Set(arr)]', 'arr.slice()', 'JSON.stringify(arr)'], correctOptionIndex: 1, explanation: 'ES6 Set keeps unique elements in insertion order.' },
          { prompt: 'Why should you always pass an initial value to arr.reduce(fn, init)?', options: ['Prevents TypeError on empty arrays and sets explicit accumulator type', 'Makes reduce async', 'Mutates original array', 'Removes duplicates'], correctOptionIndex: 0, explanation: 'Calling reduce on [] with no initial value throws a TypeError.' },
          { prompt: 'Does Array.prototype.sort() mutate the original array in place?', options: ['Yes', 'No', 'Only for strings', 'Only in strict mode'], correctOptionIndex: 0, explanation: 'Clone first ([...arr].sort(...)) or use toSorted() to avoid mutating state.' },
          { prompt: 'Which method returns the FIRST element matching a predicate (or undefined)?', options: ['filter()', 'find()', 'map()', 'forEach()'], correctOptionIndex: 1, explanation: 'find() short-circuits and returns the first matching item.' }
        ]
      }
    ]
  },
  {
    levelName: 'Intermediate',
    levelOrder: 2,
    levelDescription: 'Closures, prototypes, this binding, Promises, async/await, and concurrency combinators.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Closures, Prototypes & "this" Binding',
        topic: 'JS Closures & Prototypes',
        summary: 'Understand lexical closures, prototype chains, arrow vs regular function this binding, and call/apply/bind.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          { title: 'JavaScript Closures Explained in 10 Minutes', channel: 'Web Dev Simplified', url: 'https://www.youtube.com/watch?v=3a0I8ICR1Vg', duration: '10 min' },
          { title: 'JavaScript "this" Keyword Explained', channel: 'Programming with Mosh', url: 'https://www.youtube.com/watch?v=gvicrj31JOM', duration: '12 min' },
          { title: 'Prototypal Inheritance in JS', channel: 'ColorCode', url: 'https://www.youtube.com/watch?v=jnME98ckpuQ', duration: '15 min' }
        ],
        notesMarkdown: `# Closures, Prototypes & "this" Binding

## 1. Lexical Closures, Arrow \`this\` & Prototypes

### Definition
In JavaScript, **objects inherit directly from other objects** via the **prototype chain**, **closures** preserve outer lexical scope, and **arrow functions** inherit \`this\` lexically instead of binding their own dynamic \`this\`.

### Detailed Theory: What, Why & How It Works
- Regular \`function() {}\` determines \`this\` at **call time** (how it is invoked: \`obj.fn()\` vs bare \`fn()\`).
- Arrow \`() => {}\` captures \`this\` from its surrounding **enclosing scope**—perfect for callbacks inside methods and React event handlers!

### Real-Life Example
A **debounce** utility for a search box uses a closure to remember \`timerId\` across keystrokes so an API call fires only once after the user stops typing for 300ms!

### Syntax
\`\`\`javascript
function memoize(fn) {
  const cache = new Map();
  return (x) => (cache.has(x) ? cache.get(x) : cache.set(x, fn(x)).get(x));
}
\`\`\`

### Sample Program & Output
\`\`\`javascript
function makeMultiplier(factor) {
  return (n) => n * factor;
}

const triple = makeMultiplier(3);
const tracker = {
  prefix: 'JS',
  tag(items) {
    return items.map((x) => \`\${this.prefix}-\${x}\`);
  },
};

console.log('triple(7):', triple(7));
console.log('Tagged:', tracker.tag(['Map', 'Set']).join(', '));
\`\`\`

**Output:**
\`\`\`output
triple(7): 21
Tagged: JS-Map, JS-Set
\`\`\`

### Line-by-Line Explanation
- **Lines 1–3:** Closure retains \`factor = 3\` even after \`makeMultiplier\` finishes.
- **Lines 6–10:** Arrow function inside \`.map()\` inherits \`this === tracker\` lexically so \`this.prefix\` resolves to \`'JS'\`!

### Key Points to Remember
- ES6 \`class\` is clean syntactic sugar over JavaScript's prototype chain (\`Class.prototype\`).
- Use \`.bind(obj)\` to permanently fix \`this\` on a detached regular method.

### Common Mistakes
- **Detaching an object method \`const fn = obj.greet; fn();\`:** Loses \`this\` (becomes \`undefined\` in strict mode)!

### Tricks & Shortcuts
- **1-line Memoizer:** Wrap expensive pure functions in a closure holding a \`new Map()\` to cache repeat calls in O(1)!

### Interview Questions & Answers
- **Q1: How does \`this\` differ between arrow functions and regular functions?**
  **Answer:** Regular functions bind \`this\` dynamically based on the caller; arrow functions have no own \`this\` and lexically inherit \`this\` from the enclosing scope.

### Practice Problems

**Problem 1:** Build a closure \`once(fn)\` that executes \`fn\` only on the first call and returns the cached result on subsequent calls.

<details>
<summary>Show Hint</summary>
Keep \`let called = false, res;\` inside \`once\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`javascript
function once(fn) {
  let done = false, val;
  return (...args) => {
    if (!done) { done = true; val = fn(...args); }
    return val;
  };
}
let runs = 0;
const init = once(() => ++runs);
console.log('Calls:', init(), init(), 'Total runs:', runs);
\`\`\`

**Output:**
\`\`\`output
Calls: 1 1 Total runs: 1
\`\`\`
</details>`,
        questions: [
          { prompt: 'How do arrow functions determine the value of "this"?', options: ['Always window', 'Lexically inherited from the enclosing scope', 'Always null', 'Depends on setTimeout'], correctOptionIndex: 1, explanation: 'Arrow functions do not create their own this binding.' },
          { prompt: 'What powers ES6 class inheritance under the hood in JavaScript?', options: ['C++ vtables', 'The prototype chain (Object.getPrototypeOf)', 'SQL tables', 'WebSockets'], correctOptionIndex: 1, explanation: 'JS classes are clean syntax over prototypal delegation.' },
          { prompt: 'Which method returns a new function with "this" permanently bound to a given object?', options: ['call()', 'apply()', 'bind()', 'map()'], correctOptionIndex: 2, explanation: 'bind() returns a bound function without invoking it immediately.' },
          { prompt: 'Why is a closure ideal for implementing debounce() or memoize()?', options: ['Encapsulates private state like timerId or cache across invocations without global variables', 'Makes JS multi-threaded', 'Replaces Promises', 'Disables garbage collection'], correctOptionIndex: 0, explanation: 'Closures maintain private per-instance state cleanly.' },
          { prompt: 'What is "this" inside a standalone strict-mode function call fn()?', options: ['undefined', 'true', '0', '[]'], correctOptionIndex: 0, explanation: 'In strict mode / ES modules, unbound function calls receive this === undefined.' }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Promises, Async/Await & Concurrency Combinators',
        topic: 'JS Async & Promises',
        summary: 'Orchestrate parallel async workflows safely with Promise.all, Promise.allSettled, Promise.race, and AbortController.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          { title: 'JavaScript Promises & Async/Await', channel: 'Web Dev Simplified', url: 'https://www.youtube.com/watch?v=V_Kr9OSfDeU', duration: '14 min' },
          { title: 'Promise.all vs allSettled vs race vs any', channel: 'Fireship', url: 'https://www.youtube.com/watch?v=vn3tm0quoqE', duration: '12 min' },
          { title: 'AbortController & Timeouts in Fetch', channel: 'Web Dev Simplified', url: 'https://www.youtube.com/watch?v=ZdP0KM49IVk', duration: '10 min' }
        ],
        notesMarkdown: `# Promises, Async/Await & Concurrency Combinators

## 1. \`Promise.all\` vs \`Promise.allSettled\` vs \`Promise.race\`

### Definition
**Promise combinators** coordinate multiple concurrent asynchronous tasks cleanly without callback hell—letting you fail fast, collect partial successes, or enforce timeouts.

### Detailed Theory: What, Why & How It Works

| Combinator | Resolves When | Rejects When | Best For |
| --- | --- | --- | --- |
| \`Promise.all\` | ALL succeed | First failure (fail-fast) | All inputs required together |
| \`Promise.allSettled\` | ALL finish (fulfilled or rejected) | Never rejects | Partial results (e.g., 3 job APIs where 1 is down!) |
| \`Promise.race\` | First settles (win or fail) | First settles as reject | Timeout racing |
| \`Promise.any\` | First succeeds | ALL fail (\`AggregateError\`) | Fastest redundant mirror |

### Real-Life Example
Fetching job listings from Adzuna, Jooble, and NCS uses **\`Promise.allSettled\`** so if Jooble times out, Adzuna and NCS listings still load cleanly!

### Syntax
\`\`\`javascript
const results = await Promise.allSettled([api1(), api2()]);
const okValues = results.filter((r) => r.status === 'fulfilled').map((r) => r.value);
\`\`\`

### Sample Program & Output
\`\`\`javascript
async function demo() {
  const tasks = [
    Promise.resolve('Adzuna:12'),
    Promise.reject(new Error('Jooble timeout')),
    Promise.resolve('NCS:8'),
  ];
  const settled = await Promise.allSettled(tasks);
  const ok = settled.filter((r) => r.status === 'fulfilled').map((r) => r.value);
  const failed = settled.filter((r) => r.status === 'rejected').length;
  console.log('Succeeded:', ok.join(', '), '| Failed:', failed);
}
demo();
\`\`\`

**Output:**
\`\`\`output
Succeeded: Adzuna:12, NCS:8 | Failed: 1
\`\`\`

### Line-by-Line Explanation
- **Lines 2–7:** Runs 3 tasks where 1 rejects; \`Promise.allSettled\` captures every outcome without crashing the batch!
- **Lines 8–10:** Extracts the 2 succeeded results cleanly and reports \`1\` failure.

### Key Points to Remember
- Always attach \`try / catch\` around \`await\` (or \`.catch()\`) to prevent \`UnhandledPromiseRejection\`.
- Always pass an \`AbortController\` timeout to \`fetch()\` so dead upstream APIs never hang requests forever!

### Common Mistakes
- **Using \`Array.forEach(async (x) => ...)\`:** \`forEach\` completely ignores returned Promises—use \`for (const x of arr) await ...\` (sequential) or \`Promise.all(arr.map(...))\` (parallel)!

### Tricks & Shortcuts
- **Fail-safe batch trick:** Use \`Promise.allSettled\` whenever calling multiple independent third-party APIs so one outage never takes down your whole dashboard!

### Interview Questions & Answers
- **Q1: Why does \`arr.forEach(async item => await save(item))\` fail to wait for completion?**
  **Answer:** \`forEach\` does not await Promises returned by its callback; use \`Promise.all(arr.map(...))\` for concurrent execution or \`for..of\` for sequential awaiting.

### Practice Problems

**Problem 1:** Use \`Promise.all\` to resolve \`[Promise.resolve(10), Promise.resolve(20), Promise.resolve(30)]\` and print their sum.

<details>
<summary>Show Hint</summary>
\`const vals = await Promise.all([...]);\` then reduce/sum.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`javascript
(async () => {
  const vals = await Promise.all([Promise.resolve(10), Promise.resolve(20), Promise.resolve(30)]);
  console.log('Total:', vals.reduce((a, b) => a + b, 0));
})();
\`\`\`

**Output:**
\`\`\`output
Total: 60
\`\`\`
</details>`,
        questions: [
          { prompt: 'Which Promise combinator waits for all promises to finish and returns both fulfilled and rejected outcomes without throwing?', options: ['Promise.all', 'Promise.allSettled', 'Promise.race', 'Promise.resolve'], correctOptionIndex: 1, explanation: 'allSettled returns { status, value | reason } for every input promise.' },
          { prompt: 'Why should you NOT use async callbacks with Array.prototype.forEach when awaiting work?', options: ['forEach does not await returned Promises', 'Syntax error', 'Only works on numbers', 'Reverses array'], correctOptionIndex: 0, explanation: 'Use Promise.all(arr.map(...)) or a for..of loop instead.' },
          { prompt: 'What does Promise.any([p1, p2, p3]) resolve with?', options: ['First promise that fulfills', 'All promises', 'First promise that rejects', 'Always undefined'], correctOptionIndex: 0, explanation: 'Promise.any ignores rejections unless all promises reject (AggregateError).' },
          { prompt: 'Which built-in browser/Node API cancels a hung fetch() request after a timeout?', options: ['AbortController', 'JSON.parse', 'Set', 'Math.min'], correctOptionIndex: 0, explanation: 'Passing controller.signal to fetch lets you abort slow network calls cleanly.' },
          { prompt: 'What happens in Promise.all([p1, p2, p3]) if p2 rejects immediately?', options: ['Waits for p1 and p3 then resolves', 'Rejects immediately with p2 error (fail-fast)', 'Returns null', 'Retries p2'], correctOptionIndex: 1, explanation: 'Promise.all fails fast on the first rejection.' }
        ]
      }
    ]
  },
  {
    levelName: 'Advanced',
    levelOrder: 3,
    levelDescription: 'Event Loop microtasks, memory leaks, debouncing/throttling, modules, and secure Node.js patterns.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Event Loop Internals, Debounce & Throttle',
        topic: 'JS Event Loop & Performance',
        summary: 'Control high-frequency UI events with debounce and throttle, and avoid blocking the single-threaded Event Loop.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          { title: 'What the heck is the Event Loop anyway?', channel: 'Philip Roberts (JSConf)', url: 'https://www.youtube.com/watch?v=8aGhZQkoFbQ', duration: '26 min' },
          { title: 'Debounce vs Throttle in JavaScript', channel: 'Web Dev Simplified', url: 'https://www.youtube.com/watch?v=cjIjgplww4w', duration: '14 min' },
          { title: 'Memory Leaks in JavaScript & DevTools', channel: 'Chrome for Developers', url: 'https://www.youtube.com/watch?v=hliOMEQRqf8', duration: '15 min' }
        ],
        notesMarkdown: `# Event Loop Internals, Debounce & Throttle

## 1. Debounce vs Throttle & Non-Blocking JS

### Definition
**Debouncing** delays execution until a burst of events stops for \`wait\` ms (e.g., search input), while **Throttling** guarantees execution runs at most once every \`interval\` ms (e.g., scroll tracking).

### Detailed Theory: What, Why & How It Works

| Technique | Behavior During Rapid Events | Classic Use Case |
| --- | --- | --- |
| **Debounce** | Resets timer on each event; fires **once after quiet period** | Live search API box, auto-save draft |
| **Throttle** | Fires **at most once per fixed interval** | Scroll progress bar, resize, mouse move |

### Real-Life Example
An **elevator door** is **debounced**: every time another student steps in, the 5-second close timer resets—it closes only after nobody enters for 5 quiet seconds!

### Syntax
\`\`\`javascript
function throttle(fn, intervalMs) {
  let last = -Infinity;
  return (nowMs, ...args) => {
    if (nowMs - last >= intervalMs) { last = nowMs; return fn(...args); }
  };
}
\`\`\`

### Sample Program & Output
\`\`\`javascript
function createThrottle(fn, intervalMs) {
  let last = -Infinity;
  return (nowMs, val) => {
    if (nowMs - last >= intervalMs) {
      last = nowMs;
      fn(val);
    }
  };
}

const fired = [];
const onScroll = createThrottle((y) => fired.push(y), 100);
[0, 30, 80, 110, 150, 220].forEach((t, i) => onScroll(t, i));
console.log('Throttled indices fired:', fired.join(', '));
\`\`\`

**Output:**
\`\`\`output
Throttled indices fired: 0, 3, 5
\`\`\`

### Line-by-Line Explanation
- **Lines 1–8:** Allows execution only when at least \`100ms\` have passed since the last run.
- **Lines 12–14:** Out of 6 rapid scroll ticks, only timestamps \`0ms\`, \`110ms\`, and \`220ms\` fire—cutting work in half!

### Key Points to Remember
- Always clean up \`setInterval\` / \`window.addEventListener\` inside React \`useEffect\` cleanup functions to prevent **memory leaks**!
- Avoid blocking the main thread with > 50ms synchronous CPU loops; offload heavy work to Web Workers / Worker Threads.

### Common Mistakes
- **Re-creating a debounced function inside every React render without \`useMemo\`:** Resets its closure timer on every render so debouncing stops working!

### Tricks & Shortcuts
- **\`WeakMap\` cache trick:** Use \`WeakMap\` when attaching metadata to DOM nodes or objects so garbage collection reclaims entries automatically with zero memory leaks!

### Interview Questions & Answers
- **Q1: When do you use Debounce vs Throttle?**
  **Answer:** Use **Debounce** when you only care about the final settled value (search input, form validation); use **Throttle** when you want smooth periodic updates during continuous motion (scroll, drag).

### Practice Problems

**Problem 1:** Count how many calls pass a \`200ms\` throttle for timestamps \`[0, 50, 199, 200, 399, 450]\`.

<details>
<summary>Show Hint</summary>
Fires at \`0\`, \`200\`, and \`450\` -> \`3\` calls.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`javascript
let last = -Infinity, count = 0;
for (const t of [0, 50, 199, 200, 399, 450]) {
  if (t - last >= 200) { last = t; count++; }
}
console.log('Fired count:', count);
\`\`\`

**Output:**
\`\`\`output
Fired count: 3
\`\`\`
</details>`,
        questions: [
          { prompt: 'Which technique is best for a search box so API requests fire only after the user pauses typing for 300ms?', options: ['Throttle', 'Debounce', 'Busy loop', 'setInterval'], correctOptionIndex: 1, explanation: 'Debounce waits for a quiet period after the last keystroke.' },
          { prompt: 'Which technique limits a scroll handler to run at most once every 100ms during continuous scrolling?', options: ['Debounce', 'Throttle', 'Promise.race', 'Recursion'], correctOptionIndex: 1, explanation: 'Throttle caps maximum execution frequency over time.' },
          { prompt: 'Why is WeakMap helpful for caching object metadata without memory leaks?', options: ['Keys are held weakly so garbage collection reclaims entries once the object is unreachable', 'Saves to disk', 'Encrypts keys', 'Runs on GPU'], correctOptionIndex: 0, explanation: 'Weak references never block GC.' },
          { prompt: 'What causes a common React SPA memory leak when navigating away from a page?', options: ['Forgetting to remove window event listeners or clearInterval in useEffect cleanup', 'Using const', 'Using CSS Grid', 'Returning JSX'], correctOptionIndex: 0, explanation: 'Lingering listeners keep old component closures pinned in RAM.' },
          { prompt: 'How can heavy synchronous CPU work avoid freezing a Node.js Event Loop?', options: ['Move CPU work to Worker Threads / child processes', 'Use var instead of const', 'Add more console.log', 'Disable async/await'], correctOptionIndex: 0, explanation: 'Worker Threads run JS on separate OS threads without blocking the main event loop.' }
        ]
      },
      {
        chapterOrder: 2,
        title: 'ES Modules, Testing & Defensive JavaScript',
        topic: 'JS Modules & Testing',
        summary: 'Structure clean ESM modules, validate inputs defensively, clone safely with structuredClone, and test with node:test.',
        questionCount: 5,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          { title: 'ES Modules vs CommonJS in Node.js', channel: 'Fireship', url: 'https://www.youtube.com/watch?v=cRHQNNcYf6s', duration: '9 min' },
          { title: 'Node.js Built-In Test Runner (node:test)', channel: 'Matteo Collina / Node.js', url: 'https://www.youtube.com/watch?v=pS0S6c1nB3s', duration: '12 min' },
          { title: 'Deep Copy with structuredClone in JS', channel: 'Web Dev Simplified', url: 'https://www.youtube.com/watch?v=4b5xK8R4J8Q', duration: '8 min' }
        ],
        notesMarkdown: `# ES Modules, Testing & Defensive JavaScript

## 1. ESM, \`structuredClone\` & Prototype Pollution Defense

### Definition
**ES Modules (\`import\` / \`export\`)** enable static tree-shaking across frontend and Node.js backends, while defensive idioms like **\`structuredClone()\`** and **\`Object.hasOwn()\`** prevent subtle mutation and prototype bugs.

### Detailed Theory: What, Why & How It Works
- **Shallow vs Deep Clone:** \`{ ...obj }\` only copies top-level properties (nested objects stay shared!). Built-in **\`structuredClone(obj)\`** deep-clones nested objects, arrays, Dates, Maps, and Sets cleanly without \`JSON.parse(JSON.stringify())\` bugs!
- **Prototype Pollution Guard:** Never blindly merge untrusted keys like \`__proto__\`, \`constructor\`, or \`prototype\` into plain objects; use \`Map\` or \`Object.create(null)\` or explicit schema validation (Zod)!

### Real-Life Example
Bundlers like **Vite** statically analyze ES \`import { Check } from 'lucide-react'\` to tree-shake away 1,000 unused icons, keeping your mobile bundle tiny!

### Syntax
\`\`\`javascript
const copy = structuredClone(nestedConfig);
const hasKey = Object.hasOwn(obj, 'score');
\`\`\`

### Sample Program & Output
\`\`\`javascript
const original = { name: 'Aarav', meta: { level: 'Basic' } };
const deep = structuredClone(original);
deep.meta.level = 'Advanced';

console.log('Original intact:', original.meta.level);
console.log('Deep clone updated:', deep.meta.level);
console.log('Own key check:', Object.hasOwn(original, 'name'), Object.hasOwn(original, 'toString'));
\`\`\`

**Output:**
\`\`\`output
Original intact: Basic
Deep clone updated: Advanced
Own key check: true false
\`\`\`

### Line-by-Line Explanation
- **Lines 1–3:** Deep-clones \`original\` so modifying \`deep.meta.level\` does NOT corrupt \`original.meta.level\`.
- **Line 7:** \`Object.hasOwn\` accurately distinguishes own properties (\`name\`) from inherited prototype methods (\`toString\`).

### Key Points to Remember
- Prefer **named exports** (\`export function fn()\`) for better autocomplete, refactoring, and tree-shaking.
- Validate all external JSON inputs at the boundary using a schema library like **Zod** before using them.

### Common Mistakes
- **Assuming \`{ ...obj }\` deep-copies nested objects:** Mutating \`clone.nested.x\` silently mutates the original object too!

### Tricks & Shortcuts
- **\`structuredClone()\` over \`JSON.parse(JSON.stringify())\`:** Preserves \`Date\`, \`Map\`, \`Set\`, \`RegExp\`, and circular references natively in modern browsers and Node 17+!

### Interview Questions & Answers
- **Q1: Why is \`structuredClone()\` better than \`JSON.parse(JSON.stringify(obj))\` for deep copying?**
  **Answer:** \`JSON.stringify\` silently drops \`undefined\`, turns \`Date\` into strings, breaks on \`Map\`/\`Set\`, and throws on circular references; \`structuredClone\` handles all of those natively.

### Practice Problems

**Problem 1:** Deep-clone \`{ tags: ['js'] }\`, push \`'node'\` into the clone's \`tags\`, and verify the original still has length \`1\`.

<details>
<summary>Show Hint</summary>
Use \`const clone = structuredClone(orig); clone.tags.push('node');\`.
</details>

<details>
<summary>Show Solution</summary>

\`\`\`javascript
const orig = { tags: ['js'] };
const clone = structuredClone(orig);
clone.tags.push('node');
console.log('orig len:', orig.tags.length, '| clone len:', clone.tags.length);
\`\`\`

**Output:**
\`\`\`output
orig len: 1 | clone len: 2
\`\`\`
</details>`,
        questions: [
          { prompt: 'Which built-in JS function performs a true deep clone preserving Dates, Maps, and Sets?', options: ['Object.assign()', '{ ...obj }', 'structuredClone()', 'Array.slice()'], correctOptionIndex: 2, explanation: 'structuredClone() natively deep-clones nested structures.' },
          { prompt: 'Why do modern bundlers like Vite tree-shake ES Modules (import/export) better than CommonJS (require)?', options: ['ESM imports are statically analyzable before execution', 'ESM deletes comments only', 'CommonJS forbids functions', 'ESM only runs in CSS'], correctOptionIndex: 0, explanation: 'Static import/export graphs let bundlers strip unused exports reliably.' },
          { prompt: 'What does Object.hasOwn(obj, "toString") return for a plain object {}?', options: ['true', 'false (toString is inherited from Object.prototype)', 'undefined', 'Throws error'], correctOptionIndex: 1, explanation: 'Object.hasOwn ignores inherited prototype properties.' },
          { prompt: 'What happens if you copy { nested: { x: 1 } } with { ...obj } and set copy.nested.x = 2?', options: ['Original stays 1', 'Original nested.x ALSO becomes 2 because spread is shallow', 'Throws TypeError', 'Deletes nested'], correctOptionIndex: 1, explanation: 'Object spread performs a shallow copy only.' },
          { prompt: 'Which dangerous keys should be blocked when dynamically merging untrusted JSON objects?', options: ['name and email', '__proto__, constructor, and prototype (prototype pollution)', 'id and score', 'title and date'], correctOptionIndex: 1, explanation: 'Blocking prototype keys or validating with Zod prevents prototype pollution.' }
        ]
      }
    ]
  }
];
