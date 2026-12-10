// Phase 5 (Growth) seed data:
// - Curated free & paid certificate courses across weak skills & Beginner/Intermediate/Advanced tiers
// - 1 demo Company Portal account (role = 'company')
// - Sample student opt-in settings for Company Portal testing

export const SAMPLE_COMPANY_USER_SEED = {
  name: 'Neha Rao (Demo Recruiter)',
  companyName: 'Acme Tech Labs (Demo Company)',
  email: 'recruiter.demo@skillnavix.local',
  password: 'Company@Demo1',
  role: 'company',
  auid: 'COMP-DEMO-01',
  isSample: true
};

// Meera & Aarav opt in to company discovery; Diya & Rohan remain opted out by default
export const SAMPLE_STUDENT_PHASE5_OPT_IN = [
  { email: 'meera.sample@skillnavix.local', companyOptIn: true },
  { email: 'aarav.sample@skillnavix.local', companyOptIn: true },
  { email: 'diya.sample@skillnavix.local', companyOptIn: false },
  { email: 'rohan.unassigned@skillnavix.local', companyOptIn: false }
];

// Curated course catalog with official URLs:
// Free providers: NPTEL/SWAYAM, freeCodeCamp, YouTube, Coursera Audit
// Paid certificate providers: Coursera, Udemy, NPTEL Certification Exam
export const CURATED_COURSES_SEED = [
  // --- Python Fundamentals ---
  {
    slug: 'nptel-joy-of-computing-python-free',
    skillSlug: 'python-fundamentals',
    title: 'The Joy of Computing using Python',
    provider: 'NPTEL/SWAYAM',
    officialUrl: 'https://onlinecourses.nptel.ac.in/',
    isFree: true,
    hasCertificate: false,
    costInr: 0,
    rating: 4.8,
    level: 'beginner',
    levelOrder: 1,
    durationHours: 24,
    description: 'IIT Madras NPTEL free Python foundations covering control flow, loops, and problem solving.'
  },
  {
    slug: 'freecodecamp-python-everybody-free',
    skillSlug: 'python-fundamentals',
    title: 'Scientific Computing with Python (Foundations)',
    provider: 'freeCodeCamp',
    officialUrl: 'https://www.freecodecamp.org/learn/scientific-computing-with-python/',
    isFree: true,
    hasCertificate: true,
    costInr: 0,
    rating: 4.75,
    level: 'beginner',
    levelOrder: 1,
    durationHours: 20,
    description: 'Hands-on free Python track with exercises and interactive projects.'
  },
  {
    slug: 'nptel-python-cert-exam',
    skillSlug: 'python-fundamentals',
    title: 'NPTEL Python Proctored Certification Exam',
    provider: 'NPTEL Certification Exam',
    officialUrl: 'https://swayam.gov.in/',
    isFree: false,
    hasCertificate: true,
    costInr: 1000,
    rating: 4.85,
    level: 'intermediate',
    levelOrder: 2,
    durationHours: 24,
    description: 'Proctored IIT/NPTEL verified certificate for engineering resumes.'
  },

  // --- Functions & Collections ---
  {
    slug: 'youtube-corey-schafer-python-collections',
    skillSlug: 'functions-collections',
    title: 'Python Functions, Lists, Tuples & Dictionaries Series',
    provider: 'YouTube',
    officialUrl: 'https://www.youtube.com/playlist?list=PL-osiE80TeTt2d9bfVyTiXJA-UTHn6WwU',
    isFree: true,
    hasCertificate: false,
    costInr: 0,
    rating: 4.9,
    level: 'beginner',
    levelOrder: 1,
    durationHours: 8,
    description: 'Clear walkthroughs of Python functions, *args/**kwargs, comprehensions, and collections.'
  },
  {
    slug: 'coursera-audit-python-data-structures',
    skillSlug: 'functions-collections',
    title: 'Python Data Structures (Audit Track)',
    provider: 'Coursera Audit',
    officialUrl: 'https://www.coursera.org/learn/python-data',
    isFree: true,
    hasCertificate: false,
    costInr: 0,
    rating: 4.85,
    level: 'intermediate',
    levelOrder: 2,
    durationHours: 14,
    description: 'University of Michigan course available free via Coursera Audit mode.'
  },
  {
    slug: 'coursera-paid-python-data-structures-cert',
    skillSlug: 'functions-collections',
    title: 'Python Data Structures (Verified Certificate)',
    provider: 'Coursera',
    officialUrl: 'https://www.coursera.org/learn/python-data',
    isFree: false,
    hasCertificate: true,
    costInr: 3999,
    rating: 4.85,
    level: 'intermediate',
    levelOrder: 2,
    durationHours: 14,
    description: 'Graded assignments + shareable resume certificate from University of Michigan.'
  },

  // --- Python OOP & Exceptions ---
  {
    slug: 'youtube-python-oop-free',
    skillSlug: 'python-oop',
    title: 'Object-Oriented Programming in Python Full Course',
    provider: 'YouTube',
    officialUrl: 'https://www.youtube.com/watch?v=Ej_02ICOIgs',
    isFree: true,
    hasCertificate: false,
    costInr: 0,
    rating: 4.75,
    level: 'beginner',
    levelOrder: 1,
    durationHours: 6,
    description: 'Classes, inheritance, polymorphism, encapsulation, and exception handling in Python.'
  },
  {
    slug: 'nptel-programming-dsa-python-oop',
    skillSlug: 'python-oop',
    title: 'Programming, Data Structures & OOP using Python',
    provider: 'NPTEL/SWAYAM',
    officialUrl: 'https://onlinecourses.nptel.ac.in/',
    isFree: true,
    hasCertificate: false,
    costInr: 0,
    rating: 4.7,
    level: 'intermediate',
    levelOrder: 2,
    durationHours: 20,
    description: 'Structured OOP design and exception-safe code in Python.'
  },
  {
    slug: 'udemy-python-oop-masterclass-cert',
    skillSlug: 'python-oop',
    title: 'Python OOP & Clean Design Patterns (Certificate)',
    provider: 'Udemy',
    officialUrl: 'https://www.udemy.com/topic/python/',
    isFree: false,
    hasCertificate: true,
    costInr: 499,
    rating: 4.65,
    level: 'advanced',
    levelOrder: 3,
    durationHours: 16,
    description: 'SOLID principles, dataclasses, custom exceptions, and certificate of completion.'
  },

  // --- Pythonic Patterns & I/O ---
  {
    slug: 'youtube-python-generators-decorators-free',
    skillSlug: 'pythonic-patterns',
    title: 'Python Iterators, Generators, Decorators & Context Managers',
    provider: 'YouTube',
    officialUrl: 'https://www.youtube.com/watch?v=FsAPt_9Bf3U',
    isFree: true,
    hasCertificate: false,
    costInr: 0,
    rating: 4.8,
    level: 'intermediate',
    levelOrder: 2,
    durationHours: 5,
    description: 'Deep dive into Pythonic patterns, file I/O, and memory-efficient pipelines.'
  },
  {
    slug: 'udemy-fluent-pythonic-patterns-cert',
    skillSlug: 'pythonic-patterns',
    title: 'Advanced Pythonic Patterns & Architecture',
    provider: 'Udemy',
    officialUrl: 'https://www.udemy.com/topic/python/',
    isFree: false,
    hasCertificate: true,
    costInr: 599,
    rating: 4.7,
    level: 'advanced',
    levelOrder: 3,
    durationHours: 12,
    description: 'Metaprogramming, descriptors, decorators, and production I/O with resume certificate.'
  },

  // --- Concurrency & Internals ---
  {
    slug: 'youtube-python-asyncio-concurrency-free',
    skillSlug: 'concurrency-internals',
    title: 'AsyncIO, Threading & Multiprocessing in Python',
    provider: 'YouTube',
    officialUrl: 'https://www.youtube.com/watch?v=t5Bo1Je9EmE',
    isFree: true,
    hasCertificate: false,
    costInr: 0,
    rating: 4.7,
    level: 'intermediate',
    levelOrder: 2,
    durationHours: 7,
    description: 'Understand the GIL, event loops, async/await, and worker pools.'
  },
  {
    slug: 'coursera-paid-concurrent-python-cert',
    skillSlug: 'concurrency-internals',
    title: 'Concurrent & High-Performance Python Systems',
    provider: 'Coursera',
    officialUrl: 'https://www.coursera.org/courses?query=python%20concurrency',
    isFree: false,
    hasCertificate: true,
    costInr: 3499,
    rating: 4.65,
    level: 'advanced',
    levelOrder: 3,
    durationHours: 18,
    description: 'Production async services and profiling with verified Coursera certificate.'
  },

  // --- Testing & Production Engineering ---
  {
    slug: 'freecodecamp-pytest-testing-free',
    skillSlug: 'testing-production',
    title: 'Automated Testing with Pytest & Python Best Practices',
    provider: 'freeCodeCamp',
    officialUrl: 'https://www.freecodecamp.org/news/how-to-write-unit-tests-in-python-using-pytest/',
    isFree: true,
    hasCertificate: false,
    costInr: 0,
    rating: 4.75,
    level: 'beginner',
    levelOrder: 1,
    durationHours: 6,
    description: 'Fixtures, parametrization, mocking, and CI-ready Pytest suites.'
  },
  {
    slug: 'udemy-pytest-ci-production-cert',
    skillSlug: 'testing-production',
    title: 'Production Python Testing & Packaging Bootcamp',
    provider: 'Udemy',
    officialUrl: 'https://www.udemy.com/topic/pytest/',
    isFree: false,
    hasCertificate: true,
    costInr: 499,
    rating: 4.6,
    level: 'intermediate',
    levelOrder: 2,
    durationHours: 11,
    description: 'End-to-end Pytest, type hints, linting, and packaging with certificate.'
  },

  // --- Data Structures & Algorithms (DSA) ---
  {
    slug: 'nptel-dsa-algorithms-free',
    skillSlug: 'dsa',
    title: 'Design and Analysis of Algorithms',
    provider: 'NPTEL/SWAYAM',
    officialUrl: 'https://onlinecourses.nptel.ac.in/',
    isFree: true,
    hasCertificate: false,
    costInr: 0,
    rating: 4.85,
    level: 'beginner',
    levelOrder: 1,
    durationHours: 28,
    description: 'Classic IIT NPTEL course on arrays, trees, graphs, greedy, and dynamic programming.'
  },
  {
    slug: 'freecodecamp-dsa-full-free',
    skillSlug: 'dsa',
    title: 'Data Structures & Algorithms Easy-to-Advanced',
    provider: 'freeCodeCamp',
    officialUrl: 'https://www.freecodecamp.org/learn/',
    isFree: true,
    hasCertificate: false,
    costInr: 0,
    rating: 4.8,
    level: 'intermediate',
    levelOrder: 2,
    durationHours: 18,
    description: 'Visual implementations of linked lists, heaps, balanced trees, and shortest paths.'
  },
  {
    slug: 'coursera-audit-algorithms-princeton',
    skillSlug: 'dsa',
    title: 'Algorithms, Part I & II (Audit Track)',
    provider: 'Coursera Audit',
    officialUrl: 'https://www.coursera.org/learn/algorithms-part1',
    isFree: true,
    hasCertificate: false,
    costInr: 0,
    rating: 4.9,
    level: 'advanced',
    levelOrder: 3,
    durationHours: 35,
    description: 'Princeton University advanced algorithms & data structures available free via audit.'
  },
  {
    slug: 'nptel-dsa-cert-exam',
    skillSlug: 'dsa',
    title: 'NPTEL DSA & Algorithms Proctored Certification Exam',
    provider: 'NPTEL Certification Exam',
    officialUrl: 'https://swayam.gov.in/',
    isFree: false,
    hasCertificate: true,
    costInr: 1000,
    rating: 4.85,
    level: 'intermediate',
    levelOrder: 2,
    durationHours: 28,
    description: 'Verified IIT/NPTEL certificate for campus placements.'
  },
  {
    slug: 'udemy-dsa-interview-mastery-cert',
    skillSlug: 'dsa',
    title: 'Master the Coding Interview: DSA Complete Course',
    provider: 'Udemy',
    officialUrl: 'https://www.udemy.com/topic/data-structures/',
    isFree: false,
    hasCertificate: true,
    costInr: 549,
    rating: 4.7,
    level: 'intermediate',
    levelOrder: 2,
    durationHours: 20,
    description: 'Interview-oriented DSA drills with certificate for your resume.'
  },

  // --- SQL & Databases ---
  {
    slug: 'freecodecamp-relational-db-free',
    skillSlug: 'sql-databases',
    title: 'Relational Database & PostgreSQL Certification Track',
    provider: 'freeCodeCamp',
    officialUrl: 'https://www.freecodecamp.org/learn/relational-database/',
    isFree: true,
    hasCertificate: true,
    costInr: 0,
    rating: 4.8,
    level: 'beginner',
    levelOrder: 1,
    durationHours: 16,
    description: 'Interactive PostgreSQL, joins, normalization, and indexing practice.'
  },
  {
    slug: 'nptel-dbms-free',
    skillSlug: 'sql-databases',
    title: 'Database Management System (DBMS)',
    provider: 'NPTEL/SWAYAM',
    officialUrl: 'https://onlinecourses.nptel.ac.in/',
    isFree: true,
    hasCertificate: false,
    costInr: 0,
    rating: 4.75,
    level: 'intermediate',
    levelOrder: 2,
    durationHours: 24,
    description: 'Transactions, ACID, B+ trees, indexing, and query optimization from IIT Kharagpur.'
  },
  {
    slug: 'coursera-paid-postgresql-cert',
    skillSlug: 'sql-databases',
    title: 'PostgreSQL for Everybody Specialization (Certificate)',
    provider: 'Coursera',
    officialUrl: 'https://www.coursera.org/specializations/postgresql-for-everybody',
    isFree: false,
    hasCertificate: true,
    costInr: 3999,
    rating: 4.8,
    level: 'advanced',
    levelOrder: 3,
    durationHours: 22,
    description: 'Advanced PostgreSQL indexing, JSONB, and full-text search with verified certificate.'
  },

  // --- JavaScript ---
  {
    slug: 'freecodecamp-js-algorithms-free',
    skillSlug: 'javascript',
    title: 'JavaScript Algorithms and Data Structures (ES6+)',
    provider: 'freeCodeCamp',
    officialUrl: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures-v8/',
    isFree: true,
    hasCertificate: true,
    costInr: 0,
    rating: 4.85,
    level: 'beginner',
    levelOrder: 1,
    durationHours: 25,
    description: 'Modern ES6+, async/await, closures, and DOM projects completely free.'
  },
  {
    slug: 'youtube-namaste-js-intermediate-free',
    skillSlug: 'javascript',
    title: 'JavaScript Internals, Event Loop & Promises',
    provider: 'YouTube',
    officialUrl: 'https://www.youtube.com/playlist?list=PLlasXeu85E9cQ32gLCvAvr9vNaUccPVNP',
    isFree: true,
    hasCertificate: false,
    costInr: 0,
    rating: 4.9,
    level: 'intermediate',
    levelOrder: 2,
    durationHours: 14,
    description: 'Execution context, hoisting, closures, prototypes, and async internals.'
  },
  {
    slug: 'udemy-modern-js-cert',
    skillSlug: 'javascript',
    title: 'The Complete Modern JavaScript Course (Certificate)',
    provider: 'Udemy',
    officialUrl: 'https://www.udemy.com/topic/javascript/',
    isFree: false,
    hasCertificate: true,
    costInr: 499,
    rating: 4.75,
    level: 'intermediate',
    levelOrder: 2,
    durationHours: 30,
    description: 'Comprehensive ES6+ web engineering with resume certificate.'
  },

  // --- Engineering Maths (Probability & Linear Algebra) ---
  {
    slug: 'nptel-probability-stats-free',
    skillSlug: 'probability-statistics',
    title: 'Probability and Statistics for Engineers',
    provider: 'NPTEL/SWAYAM',
    officialUrl: 'https://onlinecourses.nptel.ac.in/',
    isFree: true,
    hasCertificate: false,
    costInr: 0,
    rating: 4.7,
    level: 'beginner',
    levelOrder: 1,
    durationHours: 22,
    description: 'Combinatorics, distributions, Bayes theorem, and statistical inference.'
  },
  {
    slug: 'youtube-3b1b-linear-algebra-free',
    skillSlug: 'linear-algebra',
    title: 'Essence of Linear Algebra',
    provider: 'YouTube',
    officialUrl: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab',
    isFree: true,
    hasCertificate: false,
    costInr: 0,
    rating: 4.95,
    level: 'beginner',
    levelOrder: 1,
    durationHours: 5,
    description: 'Visual intuition for vectors, matrices, determinants, and eigenvalues.'
  },
  {
    slug: 'coursera-paid-math-for-ml-cert',
    skillSlug: 'linear-algebra',
    title: 'Mathematics for Machine Learning: Linear Algebra (Certificate)',
    provider: 'Coursera',
    officialUrl: 'https://www.coursera.org/learn/linear-algebra-machine-learning',
    isFree: false,
    hasCertificate: true,
    costInr: 3999,
    rating: 4.75,
    level: 'intermediate',
    levelOrder: 2,
    durationHours: 16,
    description: 'Imperial College London course with verified certificate for ML roles.'
  }
];
