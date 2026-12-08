export const SUBJECTS_SEED = [
  {
    slug: 'python',
    name: 'Python',
    category: 'domain',
    description: 'Master Python from core syntax and data structures to OOP, concurrency, and production tooling.',
    icon: 'Terminal',
    displayOrder: 1,
    isAvailable: true
  },
  {
    slug: 'java',
    name: 'Java',
    category: 'domain',
    description: 'Object-oriented engineering, JVM internals, collections, concurrency, and Spring services.',
    icon: 'Coffee',
    displayOrder: 2,
    isAvailable: true
  },
  {
    slug: 'full-stack',
    name: 'Full Stack',
    category: 'domain',
    description: 'End-to-end web engineering across React, REST APIs, relational databases, and deployment.',
    icon: 'Layers',
    displayOrder: 3,
    isAvailable: true
  },
  {
    slug: 'data-science',
    name: 'Data Science',
    category: 'domain',
    description: 'Data wrangling, exploratory analysis, statistical inference, and visualization pipelines.',
    icon: 'BarChart3',
    displayOrder: 4,
    isAvailable: true
  },
  {
    slug: 'ai-ml',
    name: 'AI/ML',
    category: 'domain',
    description: 'Supervised and unsupervised learning, model evaluation, neural networks, and MLOps basics.',
    icon: 'Brain',
    displayOrder: 5,
    isAvailable: true
  },
  {
    slug: 'cloud',
    name: 'Cloud',
    category: 'domain',
    description: 'Cloud compute, networking, IAM, containers, CI/CD, and resilient distributed infrastructure.',
    icon: 'Cloud',
    displayOrder: 6,
    isAvailable: true
  },
  {
    slug: 'cyber-security',
    name: 'Cyber Security',
    category: 'domain',
    description: 'Network defense, OWASP web security, cryptography fundamentals, and threat modeling.',
    icon: 'Shield',
    displayOrder: 7,
    isAvailable: true
  },
  {
    slug: 'embedded-iot',
    name: 'Embedded/IoT',
    category: 'domain',
    description: 'Microcontrollers, RTOS basics, UART/SPI/I2C protocols, and sensor telemetry.',
    icon: 'Cpu',
    displayOrder: 8,
    isAvailable: true
  },
  {
    slug: 'dsa',
    name: 'Data Structures & Algorithms',
    category: 'core_subject',
    description: 'Arrays, trees, graphs, dynamic programming, and asymptotic complexity analysis.',
    icon: 'GitBranch',
    displayOrder: 9,
    isAvailable: true
  },
  {
    slug: 'os',
    name: 'Operating Systems',
    category: 'core_subject',
    description: 'Processes, threads, CPU scheduling, deadlocks, virtual memory, and file systems.',
    icon: 'HardDrive',
    displayOrder: 10,
    isAvailable: true
  },
  {
    slug: 'dbms',
    name: 'Database Management Systems',
    category: 'core_subject',
    description: 'Relational algebra, normalization, ACID transactions, indexing, and SQL optimization.',
    icon: 'Database',
    displayOrder: 11,
    isAvailable: true
  },
  {
    slug: 'cn',
    name: 'Computer Networks',
    category: 'core_subject',
    description: 'OSI/TCP-IP stack, HTTP, DNS, routing protocols, congestion control, and TLS.',
    icon: 'Network',
    displayOrder: 12,
    isAvailable: true
  }
];

export const PYTHON_CURRICULUM = [
  {
    levelName: 'Basic',
    levelOrder: 1,
    levelDescription: 'Core Python syntax, types, flow control, functions, and built-in collections.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Python Syntax, Variables & Control Flow',
        topic: 'Python Fundamentals',
        summary: 'Understand dynamic typing, expressions, conditionals, loops, and truthiness in Python 3.',
        questionCount: 10,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Python for Beginners - Full Course (Variables & Control Flow)',
            channel: 'freeCodeCamp.org',
            url: 'https://www.youtube.com/watch?v=rfscVS0vtbw',
            duration: '35 min segment'
          },
          {
            title: 'Python Conditionals and Booleans (If, Else, Elif)',
            channel: 'Corey Schafer',
            url: 'https://www.youtube.com/watch?v=DZwmZ8Usvnk',
            duration: '15 min'
          },
          {
            title: 'Python Loops and Iterations - For / While Loops',
            channel: 'Corey Schafer',
            url: 'https://www.youtube.com/watch?v=6iF8Xb7Z3wQ',
            duration: '12 min'
          }
        ],
        notesMarkdown: `### Key Takeaways
- **Dynamic Typing**: Variables bind names to objects at runtime (\`x = 42\`, \`type(x)\` returns \`<class 'int'>\`).
- **Indentation**: Python uses 4-space indentation to define code blocks instead of curly braces.
- **Immutable vs Mutable Primitives**: \`int\`, \`float\`, \`str\`, \`bool\`, and \`tuple\` are immutable.
- **Control Flow**:
  - \`if / elif / else\` evaluates truthiness. Empty sequences (\`""\`, \`[]\`, \`{}\`), \`0\`, and \`None\` are falsy.
  - \`for item in iterable:\` loops over sequences; \`range(start, stop, step)\` excludes \`stop\`.
  - \`break\` exits the nearest loop; \`continue\` skips to the next iteration; loop \`else:\` runs only if the loop did **not** exit via \`break\`.
- **Identity vs Equality**: Use \`==\` for value equality and \`is\` for object identity (especially \`x is None\`).`,
        questions: [
          {
            prompt: 'What is the output of: print(type(10 / 2)) in Python 3?',
            options: ["<class 'int'>", "<class 'float'>", "<class 'double'>", "<class 'number'>"],
            correctOptionIndex: 1,
            explanation: 'In Python 3, the / operator always performs true division and returns a float.'
          },
          {
            prompt: 'Which of the following values is considered truthy in Python?',
            options: ['0', '""', '[]', '"0"'],
            correctOptionIndex: 3,
            explanation: 'A non-empty string such as "0" is truthy; 0, "", and [] are falsy.'
          },
          {
            prompt: 'What does list(range(2, 10, 3)) evaluate to?',
            options: ['[2, 5, 8]', '[2, 5, 8, 11]', '[3, 6, 9]', '[2, 4, 6, 8]'],
            correctOptionIndex: 0,
            explanation: 'range(2, 10, 3) starts at 2, increments by 3, and stops before 10: 2, 5, 8.'
          },
          {
            prompt: 'Which operator checks whether two variables reference the exact same object in memory?',
            options: ['==', '===', 'is', 'equals'],
            correctOptionIndex: 2,
            explanation: 'The "is" operator compares object identity (id(a) == id(b)), whereas == compares values.'
          },
          {
            prompt: 'When does the else block attached to a Python for loop execute?',
            options: [
              'Always after the loop finishes',
              'Only when the loop terminates via break',
              'Only when the loop completes normally without hitting break',
              'Only when the iterable is empty and break ran'
            ],
            correctOptionIndex: 2,
            explanation: 'A for-else block runs only if the loop finishes iterating without encountering a break statement.'
          },
          {
            prompt: 'What is the result of 17 // 5 in Python?',
            options: ['3.4', '3', '4', '2'],
            correctOptionIndex: 1,
            explanation: '// is floor division, returning the integer quotient 3.'
          },
          {
            prompt: 'Which keyword skips the remaining statements in the current loop iteration and jumps to the next iteration?',
            options: ['pass', 'break', 'skip', 'continue'],
            correctOptionIndex: 3,
            explanation: 'continue advances immediately to the next loop iteration; pass is a no-op placeholder.'
          },
          {
            prompt: 'What is the output of: x = "Python"; print(x[-2])?',
            options: ['"o"', '"n"', '"h"', 'IndexError'],
            correctOptionIndex: 0,
            explanation: 'Negative indexing counts from the end: -1 is "n", -2 is "o".'
          },
          {
            prompt: 'Which statement correctly checks if a variable value is None according to PEP 8?',
            options: ['if value == None:', 'if value is None:', 'if None(value):', 'if typeof(value) == None:'],
            correctOptionIndex: 1,
            explanation: 'PEP 8 recommends comparing singletons like None using "is" or "is not".'
          },
          {
            prompt: 'What happens if you try to modify a character in a string via s[0] = "A"?',
            options: [
              'The string updates in place',
              'A new string is returned silently',
              'Python raises a TypeError because strings are immutable',
              'Python raises a ValueError'
            ],
            correctOptionIndex: 2,
            explanation: 'Strings are immutable in Python; item assignment raises TypeError.'
          },
          {
            prompt: 'What does bool("False") evaluate to?',
            options: ['False', 'True', 'None', 'SyntaxError'],
            correctOptionIndex: 1,
            explanation: '"False" is a non-empty string, so bool("False") is True.'
          },
          {
            prompt: 'What is the value of 2 ** 3 ** 2 in Python?',
            options: ['64', '512', '36', '128'],
            correctOptionIndex: 1,
            explanation: 'Exponentiation (**) is right-associative: 3 ** 2 = 9, then 2 ** 9 = 512.'
          },
          {
            prompt: 'Which built-in function returns both the index and value while iterating over a sequence?',
            options: ['zip()', 'enumerate()', 'items()', 'index()'],
            correctOptionIndex: 1,
            explanation: 'enumerate(iterable) yields (index, element) pairs.'
          },
          {
            prompt: 'What does the pass statement do in Python?',
            options: [
              'Exits the current function',
              'Skips to the next loop iteration',
              'Acts as a null operation where syntax requires a statement',
              'Raises a NotImplementedError'
            ],
            correctOptionIndex: 2,
            explanation: 'pass does nothing and serves as a syntactic placeholder.'
          },
          {
            prompt: 'Which string prefix creates an interpolated formatted string literal in Python 3.6+?',
            options: ['r"..."', 'b"..."', 'f"..."', 'u"..."'],
            correctOptionIndex: 2,
            explanation: 'f-strings (f"...") evaluate embedded expressions inside curly braces at runtime.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Functions, Modules & Built-in Data Structures',
        topic: 'Functions & Collections',
        summary: 'Work fluently with lists, tuples, sets, dictionaries, comprehensions, and function arguments.',
        questionCount: 10,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Python Lists, Tuples, and Sets',
            channel: 'Corey Schafer',
            url: 'https://www.youtube.com/watch?v=W8KRzm-HUcc',
            duration: '29 min'
          },
          {
            title: 'Python Dictionaries - Working with Key-Value Pairs',
            channel: 'Corey Schafer',
            url: 'https://www.youtube.com/watch?v=daefaLgNkw0',
            duration: '10 min'
          },
          {
            title: 'Python Functions and *args / **kwargs',
            channel: 'Tech With Tim',
            url: 'https://www.youtube.com/watch?v=9Os0o3wzS_I',
            duration: '21 min'
          }
        ],
        notesMarkdown: `### Key Takeaways
- **Lists (\`[]\`)**: Ordered, mutable sequences. Slicing \`nums[1:4]\` creates a shallow copy.
- **Tuples (\`()\`)**: Ordered, immutable sequences. Ideal for fixed records and dictionary keys (if elements are hashable).
- **Sets (\`set()\`)**: Unordered collections of unique, hashable items supporting O(1) membership checks and union/intersection operations.
- **Dictionaries (\`{}\`)**: Insertion-ordered key-value mappings. Prefer \`d.get(key, default)\` to avoid \`KeyError\`.
- **Comprehensions**: \`[x * x for x in nums if x % 2 == 0]\` builds lists concisely and readably.
- **Functions**:
  - Avoid mutable default arguments like \`def add(x, items=[]):\`; use \`items=None\` instead.
  - \`*args\` collects extra positional arguments as a tuple; \`**kwargs\` collects extra keyword arguments as a dict.`,
        questions: [
          {
            prompt: 'Why should you avoid using a mutable object like [] as a default function argument in Python?',
            options: [
              'Python raises a SyntaxError at compile time',
              'The default list is created once at function definition and shared across calls',
              'Mutable defaults are automatically converted to tuples',
              'It makes the function recursive'
            ],
            correctOptionIndex: 1,
            explanation: 'Default argument values are evaluated once when def executes, not on every call.'
          },
          {
            prompt: 'Which expression creates an empty set in Python?',
            options: ['{}', 'set()', '[]', 'emptyset()'],
            correctOptionIndex: 1,
            explanation: '{} creates an empty dictionary; set() creates an empty set.'
          },
          {
            prompt: 'What is the average time complexity of checking x in my_set for a Python set?',
            options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
            correctOptionIndex: 0,
            explanation: 'Sets are backed by hash tables, giving O(1) average lookup complexity.'
          },
          {
            prompt: 'What does {1, 2, 3} & {2, 3, 4} evaluate to?',
            options: ['{1, 2, 3, 4}', '{2, 3}', '{1, 4}', 'TypeError'],
            correctOptionIndex: 1,
            explanation: 'The & operator computes the intersection of two sets.'
          },
          {
            prompt: 'What does d.get("score", 0) return if "score" is not in dictionary d?',
            options: ['None', 'KeyError', '0', 'False'],
            correctOptionIndex: 2,
            explanation: 'dict.get(key, default) returns the specified default value when the key is missing.'
          },
          {
            prompt: 'In a function signature def f(*args, **kwargs):, what types are args and kwargs inside f?',
            options: [
              'args is a list and kwargs is a set',
              'args is a tuple and kwargs is a dict',
              'args is a dict and kwargs is a tuple',
              'Both are lists'
            ],
            correctOptionIndex: 1,
            explanation: '*args packs positional arguments into a tuple; **kwargs packs keyword arguments into a dict.'
          },
          {
            prompt: 'What does [x for x in range(5) if x % 2 == 1] produce?',
            options: ['[0, 2, 4]', '[1, 3]', '[1, 3, 5]', '[0, 1, 2, 3, 4]'],
            correctOptionIndex: 1,
            explanation: 'From 0..4, only 1 and 3 have x % 2 == 1.'
          },
          {
            prompt: 'Which statement about Python tuples is true?',
            options: [
              'Tuples support .append() just like lists',
              'A single-element tuple is written as (42)',
              'A single-element tuple requires a trailing comma: (42,)',
              'Tuples cannot contain lists'
            ],
            correctOptionIndex: 2,
            explanation: 'Without a trailing comma, (42) is just parenthesized integer 42; (42,) creates a 1-tuple.'
          },
          {
            prompt: 'What is the difference between list.sort() and sorted(list)?',
            options: [
              'list.sort() returns a new list; sorted() modifies in place',
              'list.sort() sorts in place and returns None; sorted() returns a new sorted list',
              'sorted() only works on numbers',
              'There is no difference'
            ],
            correctOptionIndex: 1,
            explanation: 'list.sort() mutates the list in place and returns None; sorted(iterable) returns a new list.'
          },
          {
            prompt: 'What does a = [1, 2, 3]; b = a[:]; b.append(4) leave in a?',
            options: ['[1, 2, 3, 4]', '[1, 2, 3]', '[4]', 'Raises ValueError'],
            correctOptionIndex: 1,
            explanation: 'a[:] creates a shallow copy of a, so appending 4 to b does not mutate a.'
          },
          {
            prompt: 'Which built-in condition controls whether code inside a module runs only when executed directly?',
            options: [
              'if __name__ == "__main__":',
              'if __file__ == "main":',
              'if __module__ == "__entry__":',
              'if sys.main():'
            ],
            correctOptionIndex: 0,
            explanation: 'When run directly, Python sets __name__ to "__main__"; when imported, it is the module name.'
          },
          {
            prompt: 'What does zip([1, 2], ["a", "b", "c"]) yield when converted to a list?',
            options: [
              '[(1, "a"), (2, "b"), (None, "c")]',
              '[(1, "a"), (2, "b")]',
              'Raises ValueError due to unequal lengths',
              '[[1, 2], ["a", "b", "c"]]'
            ],
            correctOptionIndex: 1,
            explanation: 'By default, zip() stops at the shortest iterable.'
          },
          {
            prompt: 'Which method removes and returns an arbitrary or last inserted key-value pair? Wait: what does d.pop("k") do?',
            options: [
              'Deletes "k" and returns its value (or raises KeyError if absent without default)',
              'Deletes "k" and always returns None',
              'Returns the key name only',
              'Clears the whole dictionary'
            ],
            correctOptionIndex: 0,
            explanation: 'dict.pop(key) removes the entry and returns its value.'
          },
          {
            prompt: 'Which keyword lets a function return a value and terminate execution immediately?',
            options: ['yield', 'return', 'exit', 'break'],
            correctOptionIndex: 1,
            explanation: 'return exits the function and passes back the specified value (or None).'
          },
          {
            prompt: 'What does lambda x, y: x + y create?',
            options: [
              'A generator class',
              'An anonymous single-expression function',
              'A global constant',
              'A decorator factory'
            ],
            correctOptionIndex: 1,
            explanation: 'lambda creates a small anonymous function restricted to a single expression.'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Intermediate',
    levelOrder: 2,
    levelDescription: 'Object-oriented design, exceptions, files, iterators, generators, and decorators.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Object-Oriented Programming & Error Handling',
        topic: 'Python OOP & Exceptions',
        summary: 'Design classes, inheritance, dunder methods, properties, and resilient try/except blocks.',
        questionCount: 10,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Python OOP Tutorials - Classes and Instances',
            channel: 'Corey Schafer',
            url: 'https://www.youtube.com/watch?v=ZDa-Z5JzLYM',
            duration: '15 min'
          },
          {
            title: 'Python Inheritance - Creating Subclasses',
            channel: 'Corey Schafer',
            url: 'https://www.youtube.com/watch?v=RSl87lqOXDE',
            duration: '22 min'
          },
          {
            title: 'Python Exceptions - Try/Except Blocks for Error Handling',
            channel: 'Corey Schafer',
            url: 'https://www.youtube.com/watch?v=NIWwJbo-9_8',
            duration: '12 min'
          }
        ],
        notesMarkdown: `### Key Takeaways
- **Classes & \`__init__\`**: \`self\` is the instance reference passed automatically as the first argument to instance methods.
- **Class vs Instance Attributes**: Attributes defined on \`self\` belong to the instance; attributes defined on the class body are shared across instances.
- **Inheritance & \`super()\`**: \`super().__init__(...)\` invokes the next class in the Method Resolution Order (MRO).
- **Special (Dunder) Methods**: \`__repr__\` gives an unambiguous developer representation; \`__str__\` gives a user-friendly string.
- **Exceptions**:
  - Catch specific exceptions (\`except ValueError as e:\`), never bare \`except:\`.
  - \`else:\` in \`try/except\` runs only if no exception was raised.
  - \`finally:\` always runs for cleanup regardless of success or exception.`,
        questions: [
          {
            prompt: 'What is the purpose of __init__ in a Python class?',
            options: [
              'It destroys the object when garbage collected',
              'It initializes a newly created instance with starting attributes',
              'It allocates raw memory before __new__',
              'It marks a class as abstract'
            ],
            correctOptionIndex: 1,
            explanation: '__init__ is the initializer invoked after __new__ creates the instance.'
          },
          {
            prompt: 'What does super() return inside a subclass method?',
            options: [
              'A copy of the subclass',
              'A proxy object that delegates method calls to the parent/next class in MRO',
              'All global variables in the module',
              'A static dictionary of attributes'
            ],
            correctOptionIndex: 1,
            explanation: 'super() returns a proxy following the class Method Resolution Order (MRO).'
          },
          {
            prompt: 'In try / except / else / finally, when does the else block execute?',
            options: [
              'Whenever an exception is caught',
              'Only when the try block completes without raising an exception',
              'Always, even after return',
              'Never in Python 3'
            ],
            correctOptionIndex: 1,
            explanation: 'The else clause runs only if the try block raised no exception.'
          },
          {
            prompt: 'Which decorator defines a method that receives the class (cls) as its first argument instead of an instance?',
            options: ['@staticmethod', '@classmethod', '@property', '@abstractmethod'],
            correctOptionIndex: 1,
            explanation: '@classmethod binds the class itself (cls) as the first parameter.'
          },
          {
            prompt: 'What is the difference between __str__ and __repr__?',
            options: [
              '__repr__ is for unambiguous developer/debug output; __str__ is for readable display output',
              '__str__ is only for integers',
              '__repr__ is deprecated in Python 3',
              'They cannot both be defined on the same class'
            ],
            correctOptionIndex: 0,
            explanation: '__repr__ targets developers and debugging; __str__ targets end-user readability.'
          },
          {
            prompt: 'Which built-in class should custom exceptions inherit from?',
            options: ['BaseObject', 'Exception', 'Runtime', 'ErrorHandler'],
            correctOptionIndex: 1,
            explanation: 'User-defined exceptions should inherit from Exception (not BaseException).'
          },
          {
            prompt: 'What happens when a mutable class attribute like tags = [] is modified via self.tags.append("a")?',
            options: [
              'Only that instance sees "a"',
              'All instances sharing that class attribute see "a"',
              'Python raises AttributeError',
              'Python copies the list automatically'
            ],
            correctOptionIndex: 1,
            explanation: 'Mutating a shared class attribute affects every instance that has not shadowed it.'
          },
          {
            prompt: 'Which decorator turns a getter method into a read-only attribute access (obj.area instead of obj.area())?',
            options: ['@getter', '@attribute', '@property', '@cached'],
            correctOptionIndex: 2,
            explanation: '@property lets methods be accessed like attributes.'
          },
          {
            prompt: 'How do you inspect a class Method Resolution Order in Python?',
            options: ['MyClass.mro()', 'MyClass.inherit()', 'dir(super)', 'mro(MyClass)'],
            correctOptionIndex: 0,
            explanation: 'MyClass.mro() or MyClass.__mro__ displays the C3 linearized resolution order.'
          },
          {
            prompt: 'When does a finally block execute?',
            options: [
              'Only when an exception occurs',
              'Only when no exception occurs',
              'Always, whether an exception occurred or not',
              'Only when raise is called inside except'
            ],
            correctOptionIndex: 2,
            explanation: 'finally always runs before leaving the try statement.'
          },
          {
            prompt: 'What does isinstance(obj, Animal) check compared to type(obj) is Animal?',
            options: [
              'isinstance also returns True for subclasses of Animal',
              'type(obj) is faster and handles subclasses better',
              'isinstance only checks built-in types',
              'They are identical'
            ],
            correctOptionIndex: 0,
            explanation: 'isinstance() respects inheritance and returns True for subclass instances.'
          },
          {
            prompt: 'Which module provides @dataclass to reduce boilerplate __init__ and __repr__ methods?',
            options: ['collections', 'dataclasses', 'typing', 'functools'],
            correctOptionIndex: 1,
            explanation: 'The standard library dataclasses module provides @dataclass.'
          },
          {
            prompt: 'What does raise without arguments inside an except block do?',
            options: [
              'Raises a generic Exception()',
              'Re-raises the active exception preserving its original traceback',
              'Clears the traceback',
              'Causes a SyntaxError'
            ],
            correctOptionIndex: 1,
            explanation: 'A bare raise inside an except handler re-raises the caught exception.'
          },
          {
            prompt: 'What does @staticmethod mean on a class method?',
            options: [
              'It receives self automatically',
              'It receives neither self nor cls automatically',
              'It cannot be called on an instance',
              'It makes the entire class immutable'
            ],
            correctOptionIndex: 1,
            explanation: 'A @staticmethod behaves like a plain function namespaced inside the class.'
          },
          {
            prompt: 'Which module in the standard library defines Abstract Base Classes (ABC)?',
            options: ['abc', 'abstract', 'interfaces', 'oop'],
            correctOptionIndex: 0,
            explanation: 'from abc import ABC, abstractmethod is the standard way to define abstract base classes.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'File I/O, Iterators, Generators & Decorators',
        topic: 'Pythonic Patterns & I/O',
        summary: 'Use context managers, lazy generators, closures, and decorators for clean, memory-efficient Python.',
        questionCount: 10,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Python Context Managers - With Statement',
            channel: 'Corey Schafer',
            url: 'https://www.youtube.com/watch?v=-aKFBoZpiqA',
            duration: '14 min'
          },
          {
            title: 'Python Generators - How to Use Them and Benefits',
            channel: 'Corey Schafer',
            url: 'https://www.youtube.com/watch?v=bD05uGo_sVI',
            duration: '11 min'
          },
          {
            title: 'Python Decorators - Dynamically Alter Functionality',
            channel: 'Corey Schafer',
            url: 'https://www.youtube.com/watch?v=FsAPt_9Bf3U',
            duration: '30 min'
          }
        ],
        notesMarkdown: `### Key Takeaways
- **Context Managers (\`with\`)**: Automatically call \`__enter__\` and \`__exit__\` so files and locks close reliably even if an error occurs.
- **Iterators**: Implement \`__iter__()\` and \`__next__()\`, raising \`StopIteration\` when exhausted.
- **Generators**: Functions using \`yield\` pause state between iterations and compute values lazily—saving memory on large streams.
- **Generator Expressions**: \`(x * x for x in range(1_000_000))\` consumes O(1) memory unlike list comprehensions.
- **Decorators**: Functions that wrap another function using closures. Use \`@functools.wraps(func)\` to preserve metadata like \`__name__\` and \`__doc__\`.`,
        questions: [
          {
            prompt: 'Why is with open("data.txt", "r", encoding="utf-8") as f: preferred over manual f = open(...)?',
            options: [
              'It reads files twice as fast into GPU memory',
              'It guarantees the file is closed automatically even if an exception occurs',
              'It creates the file if missing in read mode',
              'It skips encoding checks'
            ],
            correctOptionIndex: 1,
            explanation: 'The with statement invokes __exit__, ensuring the file handle is closed reliably.'
          },
          {
            prompt: 'What does a generator function use instead of return to produce a sequence lazily?',
            options: ['emit', 'yield', 'next', 'defer'],
            correctOptionIndex: 1,
            explanation: 'yield suspends the function state and emits one value per next() call.'
          },
          {
            prompt: 'What exception signals that an iterator has no more items?',
            options: ['EndOfStream', 'IndexError', 'StopIteration', 'GeneratorExit'],
            correctOptionIndex: 2,
            explanation: 'Iterators raise StopIteration when exhausted.'
          },
          {
            prompt: 'What is the main advantage of (x * 2 for x in range(10_000_000)) over [x * 2 for x in range(10_000_000)]?',
            options: [
              'The generator expression evaluates elements lazily using O(1) memory',
              'The generator expression can be indexed with [5]',
              'The list comprehension cannot use range()',
              'Generator expressions run on multiple CPU cores automatically'
            ],
            correctOptionIndex: 0,
            explanation: 'Generator expressions yield one item at a time rather than allocating the full list in memory.'
          },
          {
            prompt: 'Why should decorators apply @functools.wraps(fn) to the wrapper function?',
            options: [
              'To speed up execution by 10x',
              'To preserve the wrapped function’s __name__, __doc__, and signature metadata',
              'To convert synchronous functions to async',
              'To bypass Python’s GIL'
            ],
            correctOptionIndex: 1,
            explanation: 'functools.wraps copies metadata from the original function onto the wrapper.'
          },
          {
            prompt: 'Which two dunder methods must a custom context manager class implement?',
            options: [
              '__open__ and __close__',
              '__enter__ and __exit__',
              '__start__ and __stop__',
              '__iter__ and __next__'
            ],
            correctOptionIndex: 1,
            explanation: 'The context manager protocol requires __enter__ and __exit__.'
          },
          {
            prompt: 'What happens if you iterate over an exhausted generator a second time?',
            options: [
              'It restarts from the beginning',
              'It yields zero items because generators are single-pass iterators',
              'It raises MemoryError',
              'It reverses the sequence'
            ],
            correctOptionIndex: 1,
            explanation: 'Once a generator raises StopIteration, subsequent iterations produce nothing.'
          },
          {
            prompt: 'Which standard library module provides json.load() and json.dumps()?',
            options: ['pickle', 'json', 'csv', 'struct'],
            correctOptionIndex: 1,
            explanation: 'The built-in json module parses and serializes JSON.'
          },
          {
            prompt: 'What is a Python closure?',
            options: [
              'A function that closes all open files',
              'An inner function that remembers variables from its enclosing lexical scope even after the outer function returns',
              'A class with private variables',
              'A try/finally block'
            ],
            correctOptionIndex: 1,
            explanation: 'A closure captures bindings from its enclosing scope.'
          },
          {
            prompt: 'Which module offers modern object-oriented filesystem path handling like Path("dir") / "file.txt"?',
            options: ['os.string', 'pathlib', 'shutil', 'glob'],
            correctOptionIndex: 1,
            explanation: 'pathlib.Path provides clean cross-platform path objects.'
          },
          {
            prompt: 'What file mode opens a file for appending without truncating existing content?',
            options: ['"w"', '"r+"', '"a"', '"x"'],
            correctOptionIndex: 2,
            explanation: '"a" opens for writing and appends to the end of the file.'
          },
          {
            prompt: 'What does @contextlib.contextmanager allow you to do?',
            options: [
              'Write a context manager using a generator function with a single yield',
              'Turn any dictionary into a file',
              'Disable garbage collection',
              'Run functions in parallel'
            ],
            correctOptionIndex: 0,
            explanation: 'Code before yield acts as __enter__; code after yield (typically in finally) acts as __exit__.'
          },
          {
            prompt: 'Which itertools function lazily chains multiple iterables end-to-end?',
            options: ['itertools.chain', 'itertools.join', 'itertools.merge', 'itertools.concat'],
            correctOptionIndex: 0,
            explanation: 'itertools.chain(a, b) yields elements from a then b without copying.'
          },
          {
            prompt: 'What does f.readlines() return compared to iterating for line in f:?',
            options: [
              'readlines() reads all lines into a list in memory; iterating over f streams line by line',
              'readlines() is lazy; for line in f loads everything at once',
              'They are identical in memory usage',
              'for line in f strips newlines automatically'
            ],
            correctOptionIndex: 0,
            explanation: 'Iterating directly over the file object is memory-efficient for large files.'
          },
          {
            prompt: 'In decorator syntax @my_dec above def greet():, what is greet bound to?',
            options: [
              'greet is passed to my_dec and rebound to my_dec(greet)',
              'my_dec runs only when greet is deleted',
              'greet becomes a class',
              'my_dec runs after greet finishes every call without wrapping'
            ],
            correctOptionIndex: 0,
            explanation: '@my_dec is syntactic sugar for greet = my_dec(greet).'
          }
        ]
      }
    ]
  },
  {
    levelName: 'Advanced',
    levelOrder: 3,
    levelDescription: 'Concurrency, asyncio, memory management, testing, and production Python engineering.',
    chapters: [
      {
        chapterOrder: 1,
        title: 'Concurrency, Asyncio & Memory Management',
        topic: 'Concurrency & Internals',
        summary: 'Choose correctly between threading, multiprocessing, and asyncio while understanding the GIL and memory.',
        questionCount: 10,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Python Threading vs Multiprocessing vs Asyncio',
            channel: 'ArjanCodes',
            url: 'https://www.youtube.com/watch?v=x1w-L2oK5jA',
            duration: '20 min'
          },
          {
            title: 'AsyncIO in Python: A Complete Walkthrough',
            channel: 'Real Python / Tech With Tim',
            url: 'https://www.youtube.com/watch?v=t5Bo1Je9EmE',
            duration: '24 min'
          },
          {
            title: 'How Python Manages Memory & Garbage Collection',
            channel: 'mCoding',
            url: 'https://www.youtube.com/watch?v=F6u5rhUQ6dU',
            duration: '16 min'
          }
        ],
        notesMarkdown: `### Key Takeaways
- **The GIL (Global Interpreter Lock)**: In standard CPython, only one thread executes Python bytecode at a time.
  - Use **\`threading\`** or **\`asyncio\`** for **I/O-bound** workloads (HTTP calls, DB queries, disk I/O).
  - Use **\`multiprocessing\`** or C-extensions for **CPU-bound** workloads (number crunching, image processing).
- **Asyncio**: Cooperative multitasking on a single-threaded event loop via \`async def\`, \`await\`, and \`asyncio.gather()\`. Avoid blocking calls like \`time.sleep()\` inside coroutines—use \`await asyncio.sleep()\`.
- **Memory Management**: CPython primarily uses **reference counting**, paired with a **cyclic garbage collector** to reclaim reference cycles.`,
        questions: [
          {
            prompt: 'Why does standard CPython threading not speed up pure CPU-bound Python loops?',
            options: [
              'Python threads cannot share memory',
              'The Global Interpreter Lock (GIL) allows only one thread to execute Python bytecode at a time',
              'The OS kills multi-threaded Python processes',
              'Threads in Python always run sequentially without context switches'
            ],
            correctOptionIndex: 1,
            explanation: 'In CPython, the GIL serializes bytecode execution across threads, limiting CPU parallelism.'
          },
          {
            prompt: 'Which concurrency approach is best suited for parallelizing heavy CPU-bound calculations across multiple cores in Python?',
            options: ['asyncio', 'threading', 'multiprocessing', 'generators'],
            correctOptionIndex: 2,
            explanation: 'multiprocessing spawns separate OS processes, each with its own Python interpreter and GIL.'
          },
          {
            prompt: 'What happens if you call time.sleep(5) inside an async def coroutine?',
            options: [
              'It yields control back to the event loop',
              'It blocks the entire event loop for 5 seconds, stalling all other tasks',
              'Python automatically converts it to asyncio.sleep(5)',
              'It raises RuntimeError'
            ],
            correctOptionIndex: 1,
            explanation: 'time.sleep() is synchronous and blocks the event loop thread; use await asyncio.sleep(5).'
          },
          {
            prompt: 'How do you run multiple coroutines concurrently and wait for all of them in asyncio?',
            options: [
              'await asyncio.gather(c1, c2)',
              'asyncio.parallel(c1, c2)',
              'await [c1, c2]',
              'asyncio.fork(c1, c2)'
            ],
            correctOptionIndex: 0,
            explanation: 'asyncio.gather() schedules awaitables concurrently on the event loop.'
          },
          {
            prompt: 'What is CPython’s primary mechanism for reclaiming unused objects immediately?',
            options: [
              'Mark-and-sweep only',
              'Reference counting (supplemented by cyclic GC)',
              'Manual free() calls',
              'Copying collector'
            ],
            correctOptionIndex: 1,
            explanation: 'CPython immediately frees objects when their reference count drops to zero, and uses cyclic GC for reference cycles.'
          },
          {
            prompt: 'Why does CPython still need a cyclic garbage collector alongside reference counting?',
            options: [
              'Reference counting fails on integers',
              'Objects referencing each other in a cycle never reach a reference count of zero',
              'To compact disk files',
              'To manage network sockets'
            ],
            correctOptionIndex: 1,
            explanation: 'A cycle of objects referencing one another keeps refcounts >= 1 even when unreachable.'
          },
          {
            prompt: 'Which concurrent.futures class executes tasks in a pool of worker processes?',
            options: ['ThreadPoolExecutor', 'ProcessPoolExecutor', 'AsyncPoolExecutor', 'LoopExecutor'],
            correctOptionIndex: 1,
            explanation: 'ProcessPoolExecutor distributes work across separate processes.'
          },
          {
            prompt: 'What does defining __slots__ on a Python class achieve?',
            options: [
              'Prevents inheritance',
              'Replaces per-instance __dict__ with fixed slots, reducing memory overhead',
              'Enables multithreading without locks',
              'Automatically serializes instances to JSON'
            ],
            correctOptionIndex: 1,
            explanation: '__slots__ avoids allocating a dynamic __dict__ per instance, saving memory for many small objects.'
          },
          {
            prompt: 'What is a weak reference (weakref) used for?',
            options: [
              'Referencing an object without incrementing its reference count',
              'Encrypting memory pointers',
              'Making variables global',
              'Bypassing type hints'
            ],
            correctOptionIndex: 0,
            explanation: 'A weakref lets caches observe objects without preventing garbage collection.'
          },
          {
            prompt: 'When calling an async def function without await, what does it return?',
            options: [
              'The final result immediately',
              'A coroutine object that has not started running yet',
              'None',
              'A Thread object'
            ],
            correctOptionIndex: 1,
            explanation: 'Calling an async def function returns a coroutine object until awaited or scheduled as a Task.'
          },
          {
            prompt: 'Which primitive synchronizes access to shared state across threads to prevent race conditions?',
            options: ['threading.Lock', 'asyncio.sleep', 'sys.setrecursionlimit', 'functools.partial'],
            correctOptionIndex: 0,
            explanation: 'threading.Lock provides mutual exclusion around critical sections.'
          },
          {
            prompt: 'What does copy.deepcopy(obj) do differently from copy.copy(obj)?',
            options: [
              'deepcopy recursively clones nested mutable objects rather than copying references',
              'copy.copy only works on strings',
              'deepcopy is faster for flat lists',
              'There is no difference'
            ],
            correctOptionIndex: 0,
            explanation: 'Shallow copy copies outer references; deepcopy recursively copies nested objects.'
          },
          {
            prompt: 'Which module inspects reference counts via sys.getrefcount(obj)?',
            options: ['gc', 'sys', 'os', 'tracemalloc'],
            correctOptionIndex: 1,
            explanation: 'sys.getrefcount(obj) returns the current reference count (plus 1 for the call argument).'
          },
          {
            prompt: 'What is asyncio.create_task(coro) used for?',
            options: [
              'Spawning a new OS process',
              'Scheduling a coroutine to run concurrently on the current event loop immediately',
              'Killing an active thread',
              'Creating a database table'
            ],
            correctOptionIndex: 1,
            explanation: 'create_task wraps a coroutine in a Task and schedules it concurrently on the loop.'
          },
          {
            prompt: 'During I/O operations like reading a socket in CPython, what typically happens to the GIL?',
            options: [
              'The GIL is released by C-level I/O calls so other threads can run',
              'The GIL permanently locks the process',
              'The GIL raises a deadlock error',
              'Python switches to multiprocessing automatically'
            ],
            correctOptionIndex: 0,
            explanation: 'Blocking C-level I/O releases the GIL, which is why threading works well for I/O-bound tasks.'
          }
        ]
      },
      {
        chapterOrder: 2,
        title: 'Testing, Packaging & Production Python Tooling',
        topic: 'Testing & Production Engineering',
        summary: 'Write reliable pytest suites, isolate dependencies with virtual environments, type check, and structure APIs.',
        questionCount: 10,
        passPercentage: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        youtubeReferences: [
          {
            title: 'Pytest Tutorial - Unit Testing in Python',
            channel: 'Tech With Tim / freeCodeCamp',
            url: 'https://www.youtube.com/watch?v=cHYq1MRoyI0',
            duration: '25 min'
          },
          {
            title: 'Python Virtual Environments & pyproject.toml',
            channel: 'ArjanCodes',
            url: 'https://www.youtube.com/watch?v=Y21OR1nUE2k',
            duration: '18 min'
          },
          {
            title: 'Python Type Hints & Static Analysis Explained',
            channel: 'mCoding',
            url: 'https://www.youtube.com/watch?v=QORvB__mgZ0',
            duration: '15 min'
          }
        ],
        notesMarkdown: `### Key Takeaways
- **Virtual Environments**: Isolate project packages per repository with \`python -m venv .venv\`.
- **Modern Packaging**: \`pyproject.toml\` (PEP 517/518/621) is the standard manifest for dependencies, build backends, and tool config.
- **Type Hints**: Python type annotations (\`def total(items: list[int]) -> int:\`) are checked statically by \`mypy\`/\`pyright\` and leveraged by FastAPI/Pydantic at runtime.
- **Pytest**:
  - Uses plain \`assert\` statements with rich failure introspection.
  - **Fixtures** (\`@pytest.fixture\`) supply reusable test setup and teardown.
  - **Parametrize** (\`@pytest.mark.parametrize\`) tests multiple input/output cases cleanly.
  - **Mocking** (\`unittest.mock\` / \`monkeypatch\`) isolates external HTTP/DB calls.`,
        questions: [
          {
            prompt: 'Which standard command creates an isolated virtual environment in a folder named .venv?',
            options: [
              'python -m venv .venv',
              'pip install venv .venv',
              'python --isolate .venv',
              'pyenv init .venv'
            ],
            correctOptionIndex: 0,
            explanation: 'python -m venv .venv uses the built-in venv module to create an isolated environment.'
          },
          {
            prompt: 'What is the modern standard configuration file for Python project metadata and build configuration?',
            options: ['package.json', 'pyproject.toml', 'pom.xml', 'Cargo.ini'],
            correctOptionIndex: 1,
            explanation: 'pyproject.toml is the PEP-standardized project configuration file for modern Python.'
          },
          {
            prompt: 'In pytest, what is a fixture decorated with @pytest.fixture primarily used for?',
            options: [
              'Deploying the package to PyPI',
              'Providing reusable setup, test dependencies, and teardown to test functions',
              'Skipping failing tests automatically',
              'Compiling Python to C'
            ],
            correctOptionIndex: 1,
            explanation: 'Pytest fixtures inject reusable setup/resources and handle teardown cleanly.'
          },
          {
            prompt: 'How does Python handle type hints like def greet(name: str) -> str: by default at runtime?',
            options: [
              'It raises TypeError whenever a wrong type is passed',
              'It stores annotations without enforcing them at runtime unless a library checks them',
              'It compiles the function to machine code',
              'It strips type hints before parsing'
            ],
            correctOptionIndex: 1,
            explanation: 'Standard Python treats type hints as metadata checked by static analyzers (mypy/pyright) or libraries like Pydantic.'
          },
          {
            prompt: 'Which pytest decorator runs the same test function across multiple sets of inputs and expected outputs?',
            options: [
              '@pytest.fixture',
              '@pytest.mark.parametrize',
              '@pytest.repeat',
              '@pytest.cases'
            ],
            correctOptionIndex: 1,
            explanation: '@pytest.mark.parametrize feeds multiple test cases into one test function.'
          },
          {
            prompt: 'How do you assert in pytest that calling fn() raises a ValueError?',
            options: [
              'try: fn() except ValueError: pass',
              'with pytest.raises(ValueError): fn()',
              'assert raises(ValueError, fn)',
              'pytest.expect_error(fn)'
            ],
            correctOptionIndex: 1,
            explanation: 'with pytest.raises(ValueError): is the idiomatic pytest assertion for expected exceptions.'
          },
          {
            prompt: 'What does pip freeze > requirements.txt do?',
            options: [
              'Deletes installed packages',
              'Outputs installed packages and exact versions to requirements.txt',
              'Upgrades all packages to latest',
              'Creates a Docker image'
            ],
            correctOptionIndex: 1,
            explanation: 'pip freeze lists installed distributions in pinned requirement format.'
          },
          {
            prompt: 'Why is logging preferred over print() in production Python services?',
            options: [
              'logging supports severity levels, timestamps, structured formatting, and configurable handlers',
              'print() does not work in Python 3',
              'logging encrypts all data automatically',
              'print() cannot output strings'
            ],
            correctOptionIndex: 0,
            explanation: 'The logging module provides log levels, formatting, filtering, and routing to files/streams.'
          },
          {
            prompt: 'Which library is commonly used with FastAPI to validate request payloads using Python type annotations?',
            options: ['SQLAlchemy', 'Pydantic', 'Matplotlib', 'Tkinter'],
            correctOptionIndex: 1,
            explanation: 'Pydantic validates and parses data models driven by Python type annotations.'
          },
          {
            prompt: 'What is mocking (e.g. unittest.mock.patch or monkeypatch) used for in unit tests?',
            options: [
              'Replacing slow or external dependencies (network, clock, DB) with controlled test doubles',
              'Increasing CPU clock speed',
              'Formatting source code',
              'Generating database migrations'
            ],
            correctOptionIndex: 0,
            explanation: 'Mocks isolate the unit under test from external side effects.'
          },
          {
            prompt: 'What does Ruff or Flake8 primarily check in a Python codebase?',
            options: [
              'Lint rules, code style, and potential bugs',
              'SQL query execution plans',
              'Browser CSS layout',
              'Hardware temperature'
            ],
            correctOptionIndex: 0,
            explanation: 'Ruff and Flake8 are Python linters (and Ruff also formats code).'
          },
          {
            prompt: 'Which tool performs static type checking on Python codebases?',
            options: ['mypy', 'pip', 'venv', 'gunicorn'],
            correctOptionIndex: 0,
            explanation: 'mypy checks Python type annotations statically without running the program.'
          },
          {
            prompt: 'What is the purpose of an __init__.py file inside a directory?',
            options: [
              'It marks the directory as a regular Python package (and can expose package-level imports)',
              'It is required to run pytest',
              'It stores environment variables',
              'It locks file permissions'
            ],
            correctOptionIndex: 0,
            explanation: '__init__.py designates a regular Python package and runs initialization on import.'
          },
          {
            prompt: 'Which WSGI/ASGI server is commonly used to run FastAPI applications in production?',
            options: ['Uvicorn', 'Webpack', 'Vite', 'Nginx-PHP'],
            correctOptionIndex: 0,
            explanation: 'Uvicorn is a fast ASGI server used with ASGI frameworks like FastAPI.'
          },
          {
            prompt: 'Why should secrets like API keys or DB passwords never be hardcoded in Python source files?',
            options: [
              'Python raises a SyntaxError on secret strings',
              'Source code committed to Git exposes credentials; load them from environment variables instead',
              'Environment variables are faster to concatenate',
              'Hardcoded strings cannot exceed 16 characters'
            ],
            correctOptionIndex: 1,
            explanation: 'Secrets belong in environment variables / secret managers, never in version control.'
          }
        ]
      }
    ]
  }
];

export const MATHS_APTITUDE_QUESTIONS = [
  {
    topic: 'Linear Algebra',
    prompt: 'If A is a 3x3 matrix with determinant det(A) = 4, what is det(2A)?',
    options: ['8', '16', '32', '64'],
    correctOptionIndex: 2,
    explanation: 'For an n x n matrix, det(kA) = k^n * det(A) = 2^3 * 4 = 32.'
  },
  {
    topic: 'Probability',
    prompt: 'Two fair six-sided dice are rolled. What is the probability that their sum equals 7?',
    options: ['1/12', '1/6', '5/36', '7/36'],
    correctOptionIndex: 1,
    explanation: 'There are 6 favorable outcomes ((1,6),(2,5),(3,4),(4,3),(5,2),(6,1)) out of 36, so 6/36 = 1/6.'
  },
  {
    topic: 'Calculus',
    prompt: 'What is the derivative of f(x) = x^3 * e^x at x = 1?',
    options: ['3e', '4e', '2e', 'e'],
    correctOptionIndex: 1,
    explanation: 'By product rule: f\'(x) = 3x^2 e^x + x^3 e^x. At x = 1: 3e + e = 4e.'
  },
  {
    topic: 'Discrete Mathematics',
    prompt: 'How many edges does a complete undirected graph K_6 with 6 vertices have?',
    options: ['12', '15', '18', '30'],
    correctOptionIndex: 1,
    explanation: 'A complete graph K_n has n(n - 1)/2 edges: 6 * 5 / 2 = 15.'
  },
  {
    topic: 'Combinatorics',
    prompt: 'In how many ways can 5 distinct engineering books be arranged on a shelf if 2 specific books must always be next to each other?',
    options: ['24', '48', '72', '120'],
    correctOptionIndex: 1,
    explanation: 'Treat the 2 books as 1 block: 4! * 2! = 24 * 2 = 48.'
  },
  {
    topic: 'Probability & Statistics',
    prompt: 'If a fair coin is tossed 4 times, what is the probability of getting at least 1 head?',
    options: ['1/16', '15/16', '3/4', '7/8'],
    correctOptionIndex: 1,
    explanation: 'P(at least 1 head) = 1 - P(all tails) = 1 - (1/2)^4 = 15/16.'
  },
  {
    topic: 'Linear Algebra',
    prompt: 'The eigenvalues of a 2x2 matrix are 3 and 5. What is the trace of the matrix?',
    options: ['2', '8', '15', 'Cannot be determined'],
    correctOptionIndex: 1,
    explanation: 'The trace of a matrix equals the sum of its eigenvalues: 3 + 5 = 8.'
  },
  {
    topic: 'Calculus',
    prompt: 'What is the value of the definite integral of 2x dx from x = 1 to x = 4?',
    options: ['12', '15', '16', '8'],
    correctOptionIndex: 1,
    explanation: 'Integral of 2x is x^2. Evaluated from 1 to 4: 16 - 1 = 15.'
  },
  {
    topic: 'Number Theory',
    prompt: 'What is the remainder when 2^10 is divided by 7?',
    options: ['1', '2', '4', '6'],
    correctOptionIndex: 1,
    explanation: '2^3 = 8 ≡ 1 (mod 7). So 2^10 = (2^3)^3 * 2 ≡ 1 * 2 = 2 (mod 7).'
  },
  {
    topic: 'Series & Sequences',
    prompt: 'What is the sum of the infinite geometric series 1 + 1/3 + 1/9 + 1/27 + ...?',
    options: ['4/3', '3/2', '2', '5/3'],
    correctOptionIndex: 1,
    explanation: 'Sum = a / (1 - r) = 1 / (1 - 1/3) = 3/2.'
  },
  {
    topic: 'Vectors',
    prompt: 'For what value of k are the vectors u = (2, -3, 1) and v = (k, 2, 4) orthogonal?',
    options: ['1', '2', '-1', '5'],
    correctOptionIndex: 0,
    explanation: 'Orthogonal means dot product = 0: 2k + (-3)(2) + (1)(4) = 2k - 2 = 0 => k = 1.'
  },
  {
    topic: 'Logarithms',
    prompt: 'If log_2(x) + log_2(x - 2) = 3, what is the valid real value of x?',
    options: ['2', '4', '6', '-2'],
    correctOptionIndex: 1,
    explanation: 'log_2(x(x - 2)) = 3 => x(x - 2) = 8 => x^2 - 2x - 8 = 0 => x = 4 (since x > 2).'
  },
  {
    topic: 'Matrices',
    prompt: 'A square matrix M is singular if and only if:',
    options: [
      'Its trace is zero',
      'Its determinant is zero',
      'It is symmetric',
      'All its entries are positive'
    ],
    correctOptionIndex: 1,
    explanation: 'A square matrix is singular (non-invertible) iff det(M) = 0.'
  },
  {
    topic: 'Permutations & Probability',
    prompt: 'A committee of 3 is chosen at random from 4 CS students and 3 ECE students. What is the probability all 3 are CS students?',
    options: ['4/35', '1/7', '6/35', '12/35'],
    correctOptionIndex: 0,
    explanation: 'C(4,3) / C(7,3) = 4 / 35.'
  },
  {
    topic: 'Differential Equations',
    prompt: 'What is the general solution of dy/dx = 3y?',
    options: ['y = C * x^3', 'y = C * e^(3x)', 'y = 3x + C', 'y = C * e^(-3x)'],
    correctOptionIndex: 1,
    explanation: 'Separating variables gives dy/y = 3 dx => ln|y| = 3x + C_1 => y = C * e^(3x).'
  }
];
