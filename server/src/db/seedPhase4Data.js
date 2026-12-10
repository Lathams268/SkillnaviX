// Phase 4 (Ecosystem) seed data:
// - Sample TPO (Placement Cell) user
// - Student study_year & tpo_consent profiles
// - Manually curated list of 18 top recruiters (official career portals only)
// - Sample job & internship listings across official sources (curated, adzuna, jooble, ncs)

export const SAMPLE_TPO_SEED = {
  name: 'Prof. Rajeshwar Menon (Sample TPO)',
  email: 'tpo.sample@skillnavix.local',
  password: 'Tpo@Sample1',
  role: 'tpo',
  auid: 'TPO-SAMPLE-01',
  isSample: true
};

export const EXTRA_SAMPLE_STUDENTS_PHASE4 = [
  {
    name: 'Meera Iyer (Sample Student)',
    email: 'meera.sample@skillnavix.local',
    password: 'Student@Sample1',
    auid: 'STU-SAMPLE-04',
    studyYear: 4,
    tpoConsent: true,
    inactiveDaysAgo: 1,
    targetRoleSlug: 'python-backend-developer',
    attempts: [
      { chapterOrderInTrack: 1, scorePercentage: 95, daysAgo: 14 },
      { chapterOrderInTrack: 2, scorePercentage: 90, daysAgo: 10 },
      { chapterOrderInTrack: 3, scorePercentage: 85, daysAgo: 7 },
      { chapterOrderInTrack: 4, scorePercentage: 80, daysAgo: 4 },
      { chapterOrderInTrack: 5, scorePercentage: 75, daysAgo: 2 },
      { chapterOrderInTrack: 6, scorePercentage: 85, daysAgo: 1 }
    ],
    extraSkills: [
      { skillSlug: 'sql-databases', score: 80 },
      { skillSlug: 'dsa', score: 78 },
      { skillSlug: 'javascript', score: 74 }
    ]
  }
];

export const SAMPLE_STUDENT_PHASE4_UPDATES = [
  { email: 'aarav.sample@skillnavix.local', studyYear: 3, tpoConsent: true },
  { email: 'diya.sample@skillnavix.local', studyYear: 3, tpoConsent: true },
  // Explicitly opted out of TPO data sharing to prove consent enforcement
  { email: 'rohan.unassigned@skillnavix.local', studyYear: 4, tpoConsent: false }
];

// Manually curated list of 18 top recruiters (official portals only — no LinkedIn/Naukri scraping)
export const CURATED_RECRUITERS_SEED = [
  {
    slug: 'google',
    name: 'Google',
    industry: 'Cloud & Search',
    careersUrl: 'https://www.google.com/about/careers/applications/',
    primaryDomainSlug: 'python',
    eligibleYears: [3, 4],
    defaultSkills: ['DSA', 'Python Basics', 'AsyncIO', 'Pytest']
  },
  {
    slug: 'microsoft',
    name: 'Microsoft',
    industry: 'Enterprise & Cloud',
    careersUrl: 'https://careers.microsoft.com/v2/global/en/home.html',
    primaryDomainSlug: 'python',
    eligibleYears: [3, 4],
    defaultSkills: ['DSA', 'Python OOP', 'SQL', 'Pytest']
  },
  {
    slug: 'amazon',
    name: 'Amazon',
    industry: 'E-Commerce & AWS',
    careersUrl: 'https://www.amazon.jobs/en/',
    primaryDomainSlug: 'python',
    eligibleYears: [3, 4],
    defaultSkills: ['DSA', 'Python Basics', 'Python Collections', 'PostgreSQL']
  },
  {
    slug: 'flipkart',
    name: 'Flipkart',
    industry: 'E-Commerce',
    careersUrl: 'https://www.flipkartcareers.com/',
    primaryDomainSlug: 'python',
    eligibleYears: [3, 4],
    defaultSkills: ['DSA', 'Python OOP', 'SQL', 'AsyncIO']
  },
  {
    slug: 'razorpay',
    name: 'Razorpay',
    industry: 'FinTech',
    careersUrl: 'https://razorpay.com/jobs/',
    primaryDomainSlug: 'python',
    eligibleYears: [3, 4],
    defaultSkills: ['Python Basics', 'PostgreSQL', 'Pytest', 'Decorators & Generators']
  },
  {
    slug: 'zoho',
    name: 'Zoho',
    industry: 'SaaS',
    careersUrl: 'https://www.zoho.com/careers/',
    primaryDomainSlug: 'full-stack',
    eligibleYears: [3, 4],
    defaultSkills: ['JS', 'SQL', 'DSA', 'Python Basics']
  },
  {
    slug: 'atlassian',
    name: 'Atlassian',
    industry: 'Developer Tools',
    careersUrl: 'https://www.atlassian.com/company/careers',
    primaryDomainSlug: 'full-stack',
    eligibleYears: [3, 4],
    defaultSkills: ['ES6', 'DSA', 'PostgreSQL', 'Pytest']
  },
  {
    slug: 'adobe',
    name: 'Adobe',
    industry: 'Creative & Document Cloud',
    careersUrl: 'https://careers.adobe.com/',
    primaryDomainSlug: 'full-stack',
    eligibleYears: [3, 4],
    defaultSkills: ['DSA', 'JavaScript', 'Python OOP']
  },
  {
    slug: 'swiggy',
    name: 'Swiggy',
    industry: 'Consumer Tech',
    careersUrl: 'https://careers.swiggy.com/',
    primaryDomainSlug: 'python',
    eligibleYears: [3, 4],
    defaultSkills: ['Python Basics', 'AsyncIO', 'SQL', 'DSA']
  },
  {
    slug: 'zomato',
    name: 'Zomato',
    industry: 'Consumer Tech',
    careersUrl: 'https://www.zomato.com/careers',
    primaryDomainSlug: 'ai-ml',
    eligibleYears: [3, 4],
    defaultSkills: ['Python Basics', 'Python Collections', 'SQL', 'Probability']
  },
  {
    slug: 'nvidia',
    name: 'NVIDIA',
    industry: 'AI & Systems',
    careersUrl: 'https://www.nvidia.com/en-us/about-nvidia/careers/',
    primaryDomainSlug: 'ai-ml',
    eligibleYears: [3, 4],
    defaultSkills: ['Python Basics', 'Matrices', 'Calculus', 'AsyncIO']
  },
  {
    slug: 'goldman-sachs',
    name: 'Goldman Sachs',
    industry: 'Financial Engineering',
    careersUrl: 'https://www.goldmansachs.com/careers',
    primaryDomainSlug: 'ai-ml',
    eligibleYears: [3, 4],
    defaultSkills: ['DSA', 'Probability', 'Discrete Maths', 'Python Basics']
  },
  {
    slug: 'postman',
    name: 'Postman',
    industry: 'API Platform',
    careersUrl: 'https://www.postman.com/company/careers/',
    primaryDomainSlug: 'full-stack',
    eligibleYears: [2, 3, 4],
    defaultSkills: ['JS', 'ES6', 'Pytest', 'SQL']
  },
  {
    slug: 'freshworks',
    name: 'Freshworks',
    industry: 'SaaS CRM',
    careersUrl: 'https://www.freshworks.com/company/careers/',
    primaryDomainSlug: 'full-stack',
    eligibleYears: [3, 4],
    defaultSkills: ['JS', 'SQL', 'Python OOP']
  },
  {
    slug: 'tcs-digital',
    name: 'TCS Digital',
    industry: 'IT Services & Consulting',
    careersUrl: 'https://www.tcs.com/careers',
    primaryDomainSlug: 'python',
    eligibleYears: [3, 4],
    defaultSkills: ['Python Basics', 'Python Collections', 'SQL', 'Probability']
  },
  {
    slug: 'infosys-specialist',
    name: 'Infosys Specialist',
    industry: 'IT Services & Consulting',
    careersUrl: 'https://www.infosys.com/careers/',
    primaryDomainSlug: 'python',
    eligibleYears: [3, 4],
    defaultSkills: ['Python Basics', 'Python OOP', 'DSA', 'SQL']
  },
  {
    slug: 'phonepe',
    name: 'PhonePe',
    industry: 'FinTech',
    careersUrl: 'https://www.phonepe.com/careers/',
    primaryDomainSlug: 'python',
    eligibleYears: [3, 4],
    defaultSkills: ['Python Basics', 'DSA', 'PostgreSQL', 'AsyncIO']
  },
  {
    slug: 'zerodha',
    name: 'Zerodha',
    industry: 'FinTech & Trading',
    careersUrl: 'https://zerodha.tech/',
    primaryDomainSlug: 'python',
    eligibleYears: [2, 3, 4],
    defaultSkills: ['Python Basics', 'Python Collections', 'PostgreSQL', 'JS']
  }
];

// Sample listings clearly marked isSample: true
// Uses canonical & synonym skill terms (JS, ES6, Py, PostgreSQL, DSA, Pytest, etc.)
export const SAMPLE_JOB_LISTINGS_SEED = [
  {
    source: 'curated',
    externalId: 'curated-zerodha-py-intern-2026',
    companyName: 'Zerodha',
    title: 'Python Backend Intern',
    listingType: 'internship',
    location: 'Bengaluru / Hybrid',
    domainSlug: 'python',
    eligibleYears: [2, 3, 4],
    applyUrl: 'https://zerodha.tech/',
    description:
      'Build internal Python tooling and APIs. Strong Python Basics, Python Collections, and clean SQL queries required.',
    rawSkills: ['Python Basics', 'Python Collections', 'SQL'],
    isSample: true
  },
  {
    source: 'curated',
    externalId: 'curated-tcs-digital-py-2026',
    companyName: 'TCS Digital',
    title: 'Junior Python Developer (Campus)',
    listingType: 'job',
    location: 'Pune / Bengaluru / Hyderabad',
    domainSlug: 'python',
    eligibleYears: [3, 4],
    applyUrl: 'https://www.tcs.com/careers',
    description:
      'Entry-level engineering role for Python scripting, data processing with Python Functions, and introductory DBMS.',
    rawSkills: ['Python Basics', 'Python Functions', 'Python OOP'],
    isSample: true
  },
  {
    source: 'curated',
    externalId: 'curated-razorpay-backend-2026',
    companyName: 'Razorpay',
    title: 'Backend Software Engineer Intern (Python)',
    listingType: 'internship',
    location: 'Bengaluru',
    domainSlug: 'python',
    eligibleYears: [3, 4],
    applyUrl: 'https://razorpay.com/jobs/',
    description:
      'Work on payment microservices using Python Basics, Python File I/O, PostgreSQL, and Pytest unit testing.',
    rawSkills: ['Python Basics', 'Decorators & Generators', 'PostgreSQL', 'Pytest'],
    isSample: true
  },
  {
    source: 'curated',
    externalId: 'curated-google-swe-intern-2026',
    companyName: 'Google',
    title: 'Software Engineering Intern',
    listingType: 'internship',
    location: 'Bengaluru / Hyderabad',
    domainSlug: 'python',
    eligibleYears: [3, 4],
    applyUrl: 'https://www.google.com/about/careers/applications/',
    description:
      'Solve large-scale engineering challenges requiring strong DSA, Python Basics, AsyncIO concurrency, and Pytest.',
    rawSkills: ['DSA', 'Python Basics', 'AsyncIO', 'Pytest'],
    isSample: true
  },
  {
    source: 'adzuna',
    externalId: 'adzuna-sample-postman-fs-2026',
    companyName: 'Postman',
    title: 'Full Stack Engineering Intern (JS / ES6)',
    listingType: 'internship',
    location: 'Bengaluru / Remote',
    domainSlug: 'full-stack',
    eligibleYears: [2, 3, 4],
    applyUrl: 'https://www.postman.com/company/careers/',
    description:
      'Develop API platform features using modern JS and ES6, relational PostgreSQL storage, and automated testing.',
    rawSkills: ['JS', 'ES6', 'PostgreSQL', 'Pytest'],
    isSample: true
  },
  {
    source: 'jooble',
    externalId: 'jooble-sample-zoho-sde-2026',
    companyName: 'Zoho',
    title: 'Software Developer (JavaScript & SQL)',
    listingType: 'job',
    location: 'Chennai',
    domainSlug: 'full-stack',
    eligibleYears: [3, 4],
    applyUrl: 'https://www.zoho.com/careers/',
    description:
      'Build SaaS web modules using JavaScript (ES6), SQL databases, Data Structures & Algorithms, and Python Basics.',
    rawSkills: ['JS', 'SQL', 'DSA', 'Python Basics'],
    isSample: true
  },
  {
    source: 'ncs',
    externalId: 'ncs-sample-infosys-sp-2026',
    companyName: 'Infosys Specialist',
    title: 'Specialist Programmer (Python & SQL)',
    listingType: 'job',
    location: 'Mysuru / Bengaluru',
    domainSlug: 'python',
    eligibleYears: [4],
    applyUrl: 'https://www.infosys.com/careers/',
    description:
      'National Career Service campus listing for final-year graduates proficient in Python Syntax, Python OOP, DSA, and DBMS.',
    rawSkills: ['Python Syntax', 'Python OOP', 'DSA', 'DBMS'],
    isSample: true
  },
  {
    source: 'curated',
    externalId: 'curated-nvidia-ml-intern-2026',
    companyName: 'NVIDIA',
    title: 'Deep Learning & AI Intern',
    listingType: 'internship',
    location: 'Bengaluru / Pune',
    domainSlug: 'ai-ml',
    eligibleYears: [3, 4],
    applyUrl: 'https://www.nvidia.com/en-us/about-nvidia/careers/',
    description:
      'Assist in model optimization requiring Python Basics, Linear Algebra (Matrices), Calculus, and AsyncIO.',
    rawSkills: ['Python Basics', 'Matrices', 'Calculus', 'AsyncIO'],
    isSample: true
  },
  {
    source: 'curated',
    externalId: 'curated-amazon-sde-2026',
    companyName: 'Amazon',
    title: 'SDE I - Backend Services',
    listingType: 'job',
    location: 'Hyderabad / Bengaluru',
    domainSlug: 'python',
    eligibleYears: [4],
    applyUrl: 'https://www.amazon.jobs/en/',
    description:
      'Design distributed backend services with strong DSA, Python Fundamentals, Python Data Structures, and SQL.',
    rawSkills: ['DSA', 'Python Fundamentals', 'Python Data Structures', 'SQL'],
    isSample: true
  },
  {
    source: 'ncs',
    externalId: 'ncs-sample-freshworks-intern-2026',
    companyName: 'Freshworks',
    title: 'Software Engineering Intern (Python & Web)',
    listingType: 'internship',
    location: 'Chennai / Remote',
    domainSlug: 'python',
    eligibleYears: [2, 3],
    applyUrl: 'https://www.freshworks.com/company/careers/',
    description:
      'Hands-on internship for 2nd & 3rd year students with Python Basics, Python Collections, and ES6 exposure.',
    rawSkills: ['Python Basics', 'Python Collections', 'ES6'],
    isSample: true
  }
];
