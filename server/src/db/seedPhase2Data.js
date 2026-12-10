// Clearly marked sample data for Phase 2 (Tracking & Mentor)

export const SKILLS_SEED = [
  {
    slug: 'python-fundamentals',
    name: 'Python Fundamentals',
    category: 'Python',
    description: 'Syntax, variables, conditionals, loops, and control flow.',
    synonyms: ['Python Fundamentals', 'Python Basics', 'Python Syntax', 'Py']
  },
  {
    slug: 'functions-collections',
    name: 'Functions & Collections',
    category: 'Python',
    description: 'Functions, *args/**kwargs, lists, tuples, sets, and dictionaries.',
    synonyms: ['Functions & Collections', 'Python Functions', 'Python Collections', 'Python Data Structures']
  },
  {
    slug: 'python-oop',
    name: 'Python OOP & Exceptions',
    category: 'Python',
    description: 'Classes, inheritance, polymorphism, and try/except error handling.',
    synonyms: ['Python OOP & Exceptions', 'Python OOP', 'OOP in Python']
  },
  {
    slug: 'pythonic-patterns',
    name: 'Pythonic Patterns & I/O',
    category: 'Python',
    description: 'File I/O, context managers, iterators, generators, and decorators.',
    synonyms: ['Pythonic Patterns & I/O', 'Python File I/O', 'Decorators & Generators']
  },
  {
    slug: 'concurrency-internals',
    name: 'Concurrency & Internals',
    category: 'Python',
    description: 'Threading, multiprocessing, asyncio, GIL, and memory management.',
    synonyms: ['Concurrency & Internals', 'Python Concurrency', 'AsyncIO']
  },
  {
    slug: 'testing-production',
    name: 'Testing & Production Engineering',
    category: 'Python',
    description: 'Pytest unit testing, virtual environments, packaging, and type hints.',
    synonyms: ['Testing & Production Engineering', 'Pytest', 'Python Testing']
  },
  {
    slug: 'javascript',
    name: 'JavaScript',
    category: 'Web & Language',
    description: 'Core JavaScript, ES6+ syntax, async programming, and DOM/API basics.',
    synonyms: ['JavaScript', 'JS', 'ES6', 'ECMAScript', 'ES2015']
  },
  {
    slug: 'sql-databases',
    name: 'SQL & Databases',
    category: 'Databases',
    description: 'Relational modeling, SQL joins, indexing, and PostgreSQL queries.',
    synonyms: ['SQL & Databases', 'SQL', 'PostgreSQL', 'DBMS', 'Relational Databases']
  },
  {
    slug: 'dsa',
    name: 'Data Structures & Algorithms',
    category: 'Core CS',
    description: 'Arrays, trees, graphs, dynamic programming, and complexity analysis.',
    synonyms: ['Data Structures & Algorithms', 'DSA', 'Algorithms', 'Data Structures']
  },
  {
    slug: 'linear-algebra',
    name: 'Linear Algebra',
    category: 'Engineering Maths',
    description: 'Matrices, determinants, eigenvalues, and vector spaces.',
    synonyms: ['Linear Algebra', 'Matrices', 'Vectors']
  },
  {
    slug: 'probability-statistics',
    name: 'Probability & Statistics',
    category: 'Engineering Maths',
    description: 'Probability rules, combinatorics, distributions, and statistical inference.',
    synonyms: ['Probability & Statistics', 'Probability', 'Combinatorics', 'Permutations & Probability']
  },
  {
    slug: 'calculus',
    name: 'Calculus',
    category: 'Engineering Maths',
    description: 'Limits, derivatives, integrals, series, logarithms, and differential equations.',
    synonyms: ['Calculus', 'Differential Equations', 'Series & Sequences', 'Logarithms']
  },
  {
    slug: 'discrete-mathematics',
    name: 'Discrete Mathematics',
    category: 'Engineering Maths',
    description: 'Graph theory, logic, sets, relations, and number theory.',
    synonyms: ['Discrete Mathematics', 'Discrete Maths', 'Number Theory']
  }
];

export const TARGET_ROLES_SEED = [
  {
    slug: 'python-backend-developer',
    name: 'Python Backend Developer (Sample)',
    description: 'Sample benchmark requirements for backend engineering roles in Python.',
    isSample: true,
    requirements: [
      { skillSlug: 'python-fundamentals', requiredScore: 85 },
      { skillSlug: 'functions-collections', requiredScore: 80 },
      { skillSlug: 'python-oop', requiredScore: 80 },
      { skillSlug: 'pythonic-patterns', requiredScore: 75 },
      { skillSlug: 'concurrency-internals', requiredScore: 70 },
      { skillSlug: 'testing-production', requiredScore: 75 },
      { skillSlug: 'sql-databases', requiredScore: 70 }
    ]
  },
  {
    slug: 'data-ml-engineer',
    name: 'Data & ML Engineer (Sample)',
    description: 'Sample benchmark requirements for Python data and machine learning engineering.',
    isSample: true,
    requirements: [
      { skillSlug: 'python-fundamentals', requiredScore: 80 },
      { skillSlug: 'functions-collections', requiredScore: 80 },
      { skillSlug: 'linear-algebra', requiredScore: 75 },
      { skillSlug: 'probability-statistics', requiredScore: 80 },
      { skillSlug: 'calculus', requiredScore: 70 },
      { skillSlug: 'sql-databases', requiredScore: 75 }
    ]
  },
  {
    slug: 'full-stack-engineer',
    name: 'Full Stack Engineer (Sample)',
    description: 'Sample benchmark requirements for full-stack software engineering.',
    isSample: true,
    requirements: [
      { skillSlug: 'javascript', requiredScore: 80 },
      { skillSlug: 'sql-databases', requiredScore: 75 },
      { skillSlug: 'dsa', requiredScore: 75 },
      { skillSlug: 'python-fundamentals', requiredScore: 70 },
      { skillSlug: 'testing-production', requiredScore: 70 }
    ]
  }
];

export const SAMPLE_MENTOR_SEED = {
  name: 'Dr. Kavya Nair (Sample Mentor)',
  email: 'mentor.sample@skillnavix.local',
  password: 'Mentor@Sample1',
  role: 'mentor',
  auid: 'MENTOR-SAMPLE-01',
  isSample: true
};

export const SAMPLE_STUDENTS_SEED = [
  {
    name: 'Aarav Kulkarni (Sample Student)',
    email: 'aarav.sample@skillnavix.local',
    password: 'Student@Sample1',
    auid: 'STU-SAMPLE-01',
    assignedToSampleMentor: true,
    inactiveDaysAgo: 2,
    targetRoleSlug: 'python-backend-developer',
    attempts: [
      { chapterOrderInTrack: 1, scorePercentage: 90, daysAgo: 8 },
      { chapterOrderInTrack: 2, scorePercentage: 70, daysAgo: 5 },
      { chapterOrderInTrack: 3, scorePercentage: 50, daysAgo: 2 }
    ]
  },
  {
    name: 'Diya Deshmukh (Sample Student)',
    email: 'diya.sample@skillnavix.local',
    password: 'Student@Sample1',
    auid: 'STU-SAMPLE-02',
    assignedToSampleMentor: true,
    inactiveDaysAgo: 12,
    targetRoleSlug: 'python-backend-developer',
    attempts: [
      { chapterOrderInTrack: 1, scorePercentage: 80, daysAgo: 15 },
      { chapterOrderInTrack: 2, scorePercentage: 40, daysAgo: 12 }
    ]
  },
  {
    name: 'Rohan Verma (Sample Unassigned Student)',
    email: 'rohan.unassigned@skillnavix.local',
    password: 'Student@Sample1',
    auid: 'STU-SAMPLE-03',
    assignedToSampleMentor: false,
    inactiveDaysAgo: 1,
    targetRoleSlug: 'data-ml-engineer',
    attempts: [
      { chapterOrderInTrack: 1, scorePercentage: 70, daysAgo: 4 },
      { chapterOrderInTrack: 2, scorePercentage: 60, daysAgo: 1 }
    ]
  }
];
