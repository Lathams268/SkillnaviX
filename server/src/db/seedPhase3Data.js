// Curated sample list of 16 top recruiters & roles for Phase 3 (AI Core)
// Clearly marked isSample: true for practice interviews only.

export const COMPANIES_SEED = [
  {
    slug: 'google',
    name: 'Google (Sample)',
    industry: 'Cloud & Search',
    description: 'Sample engineering interview profile focusing on algorithms, Python/systems fundamentals, and scale.',
    roles: [
      {
        slug: 'software-engineer-backend',
        title: 'Software Engineer (Backend)',
        targetRoleSlug: 'python-backend-developer',
        minAvgScore: 60,
        skills: [
          { skillSlug: 'dsa', requiredScore: 85 },
          { skillSlug: 'python-fundamentals', requiredScore: 80 },
          { skillSlug: 'concurrency-internals', requiredScore: 75 },
          { skillSlug: 'testing-production', requiredScore: 75 }
        ]
      },
      {
        slug: 'ml-engineer',
        title: 'ML Engineer',
        targetRoleSlug: 'data-ml-engineer',
        minAvgScore: 60,
        skills: [
          { skillSlug: 'python-fundamentals', requiredScore: 80 },
          { skillSlug: 'linear-algebra', requiredScore: 80 },
          { skillSlug: 'probability-statistics', requiredScore: 80 },
          { skillSlug: 'calculus', requiredScore: 75 }
        ]
      }
    ]
  },
  {
    slug: 'microsoft',
    name: 'Microsoft (Sample)',
    industry: 'Enterprise & Cloud',
    description: 'Sample interview profile covering OOP, data structures, and maintainable backend design.',
    roles: [
      {
        slug: 'sde-1',
        title: 'SDE 1',
        targetRoleSlug: 'python-backend-developer',
        minAvgScore: 60,
        skills: [
          { skillSlug: 'dsa', requiredScore: 80 },
          { skillSlug: 'python-oop', requiredScore: 80 },
          { skillSlug: 'sql-databases', requiredScore: 75 },
          { skillSlug: 'testing-production', requiredScore: 70 }
        ]
      }
    ]
  },
  {
    slug: 'amazon',
    name: 'Amazon (Sample)',
    industry: 'E-Commerce & AWS',
    description: 'Sample interview profile emphasizing scalable services, data structures, and operational rigor.',
    roles: [
      {
        slug: 'sde-backend',
        title: 'SDE I (Backend Services)',
        targetRoleSlug: 'python-backend-developer',
        minAvgScore: 60,
        skills: [
          { skillSlug: 'dsa', requiredScore: 80 },
          { skillSlug: 'python-fundamentals', requiredScore: 80 },
          { skillSlug: 'functions-collections', requiredScore: 75 },
          { skillSlug: 'sql-databases', requiredScore: 75 }
        ]
      }
    ]
  },
  {
    slug: 'flipkart',
    name: 'Flipkart (Sample)',
    industry: 'E-Commerce',
    description: 'Sample interview profile for high-throughput backend APIs and relational storage.',
    roles: [
      {
        slug: 'sde-1-backend',
        title: 'SDE-1 Backend',
        targetRoleSlug: 'python-backend-developer',
        minAvgScore: 60,
        skills: [
          { skillSlug: 'dsa', requiredScore: 75 },
          { skillSlug: 'python-oop', requiredScore: 75 },
          { skillSlug: 'sql-databases', requiredScore: 75 },
          { skillSlug: 'concurrency-internals', requiredScore: 70 }
        ]
      }
    ]
  },
  {
    slug: 'razorpay',
    name: 'Razorpay (Sample)',
    industry: 'FinTech',
    description: 'Sample fintech engineering profile focused on reliable APIs, SQL integrity, and testing.',
    roles: [
      {
        slug: 'backend-engineer',
        title: 'Backend Engineer',
        targetRoleSlug: 'python-backend-developer',
        minAvgScore: 60,
        skills: [
          { skillSlug: 'python-fundamentals', requiredScore: 80 },
          { skillSlug: 'sql-databases', requiredScore: 80 },
          { skillSlug: 'testing-production', requiredScore: 75 },
          { skillSlug: 'pythonic-patterns', requiredScore: 70 }
        ]
      }
    ]
  },
  {
    slug: 'zoho',
    name: 'Zoho (Sample)',
    industry: 'SaaS',
    description: 'Sample SaaS product engineering profile focused on core programming and databases.',
    roles: [
      {
        slug: 'software-developer',
        title: 'Software Developer',
        targetRoleSlug: 'full-stack-engineer',
        minAvgScore: 55,
        skills: [
          { skillSlug: 'javascript', requiredScore: 75 },
          { skillSlug: 'sql-databases', requiredScore: 75 },
          { skillSlug: 'dsa', requiredScore: 70 },
          { skillSlug: 'python-fundamentals', requiredScore: 70 }
        ]
      }
    ]
  },
  {
    slug: 'atlassian',
    name: 'Atlassian (Sample)',
    industry: 'Developer Tools',
    description: 'Sample collaboration-platform engineering profile covering full stack and clean architecture.',
    roles: [
      {
        slug: 'full-stack-engineer',
        title: 'Full Stack Engineer',
        targetRoleSlug: 'full-stack-engineer',
        minAvgScore: 60,
        skills: [
          { skillSlug: 'javascript', requiredScore: 80 },
          { skillSlug: 'dsa', requiredScore: 75 },
          { skillSlug: 'sql-databases', requiredScore: 75 },
          { skillSlug: 'testing-production', requiredScore: 75 }
        ]
      }
    ]
  },
  {
    slug: 'adobe',
    name: 'Adobe (Sample)',
    industry: 'Creative & Document Cloud',
    description: 'Sample engineering profile focused on OOP, algorithms, and JavaScript/Python fluency.',
    roles: [
      {
        slug: 'mts-1',
        title: 'Member of Technical Staff (MTS-1)',
        targetRoleSlug: 'full-stack-engineer',
        minAvgScore: 60,
        skills: [
          { skillSlug: 'dsa', requiredScore: 80 },
          { skillSlug: 'javascript', requiredScore: 75 },
          { skillSlug: 'python-oop', requiredScore: 75 }
        ]
      }
    ]
  },
  {
    slug: 'swiggy',
    name: 'Swiggy (Sample)',
    industry: 'Consumer Tech',
    description: 'Sample real-time logistics engineering profile covering concurrency and backend Python.',
    roles: [
      {
        slug: 'backend-sde',
        title: 'Backend SDE',
        targetRoleSlug: 'python-backend-developer',
        minAvgScore: 60,
        skills: [
          { skillSlug: 'python-fundamentals', requiredScore: 75 },
          { skillSlug: 'concurrency-internals', requiredScore: 75 },
          { skillSlug: 'sql-databases', requiredScore: 75 },
          { skillSlug: 'dsa', requiredScore: 75 }
        ]
      }
    ]
  },
  {
    slug: 'zomato',
    name: 'Zomato (Sample)',
    industry: 'Consumer Tech',
    description: 'Sample consumer-scale data and backend engineering profile.',
    roles: [
      {
        slug: 'data-analyst-engineer',
        title: 'Data Engineer',
        targetRoleSlug: 'data-ml-engineer',
        minAvgScore: 60,
        skills: [
          { skillSlug: 'python-fundamentals', requiredScore: 75 },
          { skillSlug: 'functions-collections', requiredScore: 75 },
          { skillSlug: 'sql-databases', requiredScore: 80 },
          { skillSlug: 'probability-statistics', requiredScore: 70 }
        ]
      }
    ]
  },
  {
    slug: 'nvidia',
    name: 'NVIDIA (Sample)',
    industry: 'AI & Systems',
    description: 'Sample AI & systems profile emphasizing Python internals, linear algebra, and calculus.',
    roles: [
      {
        slug: 'deep-learning-intern',
        title: 'Deep Learning Software Engineer',
        targetRoleSlug: 'data-ml-engineer',
        minAvgScore: 60,
        skills: [
          { skillSlug: 'python-fundamentals', requiredScore: 80 },
          { skillSlug: 'linear-algebra', requiredScore: 85 },
          { skillSlug: 'calculus', requiredScore: 80 },
          { skillSlug: 'concurrency-internals', requiredScore: 75 }
        ]
      }
    ]
  },
  {
    slug: 'goldman-sachs',
    name: 'Goldman Sachs (Sample)',
    industry: 'Financial Engineering',
    description: 'Sample quantitative engineering profile covering probability, discrete math, and Python.',
    roles: [
      {
        slug: 'engineering-analyst',
        title: 'Engineering Analyst',
        targetRoleSlug: 'data-ml-engineer',
        minAvgScore: 60,
        skills: [
          { skillSlug: 'dsa', requiredScore: 80 },
          { skillSlug: 'probability-statistics', requiredScore: 80 },
          { skillSlug: 'discrete-mathematics', requiredScore: 75 },
          { skillSlug: 'python-fundamentals', requiredScore: 75 }
        ]
      }
    ]
  },
  {
    slug: 'postman',
    name: 'Postman (Sample)',
    industry: 'API Platform',
    description: 'Sample API engineering profile focused on JavaScript, testing, and clean backend contracts.',
    roles: [
      {
        slug: 'platform-engineer',
        title: 'API Platform Engineer',
        targetRoleSlug: 'full-stack-engineer',
        minAvgScore: 60,
        skills: [
          { skillSlug: 'javascript', requiredScore: 85 },
          { skillSlug: 'testing-production', requiredScore: 80 },
          { skillSlug: 'sql-databases', requiredScore: 70 }
        ]
      }
    ]
  },
  {
    slug: 'freshworks',
    name: 'Freshworks (Sample)',
    industry: 'SaaS CRM',
    description: 'Sample SaaS full-stack role covering JavaScript, SQL, and Python scripting.',
    roles: [
      {
        slug: 'software-engineer',
        title: 'Software Engineer',
        targetRoleSlug: 'full-stack-engineer',
        minAvgScore: 55,
        skills: [
          { skillSlug: 'javascript', requiredScore: 75 },
          { skillSlug: 'sql-databases', requiredScore: 75 },
          { skillSlug: 'python-oop', requiredScore: 70 }
        ]
      }
    ]
  },
  {
    slug: 'tcs',
    name: 'TCS Digital (Sample)',
    industry: 'IT Services & Consulting',
    description: 'Sample entry-level engineering interview profile focused on Python basics and aptitude.',
    roles: [
      {
        slug: 'digital-engineer',
        title: 'Systems Engineer (Digital)',
        targetRoleSlug: 'python-backend-developer',
        minAvgScore: 50,
        skills: [
          { skillSlug: 'python-fundamentals', requiredScore: 70 },
          { skillSlug: 'functions-collections', requiredScore: 70 },
          { skillSlug: 'sql-databases', requiredScore: 65 },
          { skillSlug: 'probability-statistics', requiredScore: 65 }
        ]
      }
    ]
  },
  {
    slug: 'infosys',
    name: 'Infosys Specialist (Sample)',
    industry: 'IT Services & Consulting',
    description: 'Sample specialist programmer profile covering DSA, Python OOP, and databases.',
    roles: [
      {
        slug: 'specialist-programmer',
        title: 'Specialist Programmer',
        targetRoleSlug: 'python-backend-developer',
        minAvgScore: 55,
        skills: [
          { skillSlug: 'python-fundamentals', requiredScore: 75 },
          { skillSlug: 'python-oop', requiredScore: 70 },
          { skillSlug: 'dsa', requiredScore: 70 },
          { skillSlug: 'sql-databases', requiredScore: 70 }
        ]
      }
    ]
  }
];
