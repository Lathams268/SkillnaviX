import { config } from '../config.js';
import { query } from '../db/index.js';
import { getMasterSkillsWithSynonyms, getUserSkillScores } from './skillService.js';
import { isEmailServiceConfigured, sendAlertEmail } from './emailService.js';

export const ALLOWED_JOB_SOURCES = new Set(['adzuna', 'jooble', 'ncs', 'curated']);
export const DISALLOWED_SCRAPE_DOMAINS = ['linkedin.com', 'naukri.com'];
export const SKILL_PROFICIENCY_THRESHOLD = 70;
export const DEFAULT_MATCH_THRESHOLD = 50;

function normalizeSlugPart(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function buildDedupeKey(companyName, title, listingType = 'job') {
  return `${normalizeSlugPart(companyName)}::${normalizeSlugPart(title)}::${normalizeSlugPart(listingType || 'job')}`;
}

export function isDisallowedUrl(url) {
  const lower = String(url || '').toLowerCase();
  return DISALLOWED_SCRAPE_DOMAINS.some((domain) => lower.includes(domain));
}

export function validateOfficialListing(raw) {
  const source = String(raw?.source || '').trim().toLowerCase();
  if (!ALLOWED_JOB_SOURCES.has(source)) {
    return {
      valid: false,
      reason: `Disallowed job source "${source}". Only official APIs (adzuna, jooble, ncs) and curated recruiters are permitted.`
    };
  }
  const applyUrl = String(raw?.applyUrl || raw?.apply_url || '').trim();
  if (!applyUrl || !/^https?:\/\//i.test(applyUrl)) {
    return { valid: false, reason: 'Listing must have a valid http(s) apply URL.' };
  }
  if (isDisallowedUrl(applyUrl)) {
    return {
      valid: false,
      reason: 'Scraped LinkedIn or Naukri URLs are strictly prohibited.'
    };
  }
  const companyName = String(raw?.companyName || raw?.company_name || '').trim();
  const title = String(raw?.title || '').trim();
  if (!companyName || !title) {
    return { valid: false, reason: 'Company name and role title are required.' };
  }
  return { valid: true };
}

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function textContainsTerm(haystackLower, termLower) {
  if (!termLower || !haystackLower) return false;
  const escaped = escapeRegex(termLower).replace(/\s+/g, '\\s+');
  const pattern = new RegExp(`(^|[^a-z0-9+#])${escaped}([^a-z0-9+#]|$)`, 'i');
  return pattern.test(haystackLower);
}

/**
 * Extracts required skills from explicit skill tags + listing title & description
 * and maps them strictly to canonical skills in the master skill & synonym table.
 */
export function extractCanonicalSkills(
  { title = '', description = '', rawSkills = [] },
  masterSkills = []
) {
  const aliasEntries = [];
  for (const sk of masterSkills) {
    const terms = new Set([sk.name, sk.slug.replace(/-/g, ' '), ...(sk.synonyms || [])]);
    for (const term of terms) {
      const norm = String(term || '').trim().toLowerCase();
      if (norm) {
        aliasEntries.push({ norm, raw: term, skill: sk });
      }
    }
  }
  // Prefer longer aliases first so e.g. "Python Fundamentals" matches before "Py"
  aliasEntries.sort((a, b) => b.norm.length - a.norm.length);

  const matchedBySkillId = new Map();

  // 1. Direct match from explicit rawSkills tags
  for (const tag of Array.isArray(rawSkills) ? rawSkills : []) {
    const normTag = String(tag || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!normTag) continue;
    const hit = aliasEntries.find((e) => e.norm === normTag);
    if (hit && !matchedBySkillId.has(hit.skill.id)) {
      matchedBySkillId.set(hit.skill.id, {
        skillId: hit.skill.id,
        slug: hit.skill.slug,
        name: hit.skill.name,
        matchedTerm: tag
      });
    }
  }

  // 2. Scan title & description for master skills and synonyms (JS = JavaScript = ES6, etc.)
  const haystack = `${title} ${description}`.toLowerCase();
  for (const entry of aliasEntries) {
    if (matchedBySkillId.has(entry.skill.id)) continue;
    if (textContainsTerm(haystack, entry.norm)) {
      matchedBySkillId.set(entry.skill.id, {
        skillId: entry.skill.id,
        slug: entry.skill.slug,
        name: entry.skill.name,
        matchedTerm: entry.raw
      });
    }
  }

  return Array.from(matchedBySkillId.values());
}

function inferListingType(title = '', description = '') {
  const combined = `${title} ${description}`.toLowerCase();
  return /\b(intern|internship|trainee|summer analyst)\b/.test(combined) ? 'internship' : 'job';
}

function inferDomainSlug(title = '', description = '', matchedSkills = []) {
  const combined = `${title} ${description}`.toLowerCase();
  const slugs = new Set(matchedSkills.map((s) => s.slug));
  if (
    /\b(machine learning|deep learning|data scientist|ai intern|ml engineer)\b/.test(combined) ||
    slugs.has('linear-algebra') ||
    slugs.has('calculus')
  ) {
    return 'ai-ml';
  }
  if (
    /\b(full stack|frontend|front-end|react|node|javascript|web developer)\b/.test(combined) ||
    (slugs.has('javascript') && !slugs.has('python-fundamentals'))
  ) {
    return 'full-stack';
  }
  if (/\b(python|django|fastapi|flask|backend)\b/.test(combined) || slugs.has('python-fundamentals')) {
    return 'python';
  }
  return 'python';
}

function inferEligibleYears(listingType, title = '', description = '') {
  const combined = `${title} ${description}`.toLowerCase();
  if (listingType === 'internship') {
    if (/\b(2nd|second year|sophomore)\b/.test(combined)) return [2, 3];
    return [2, 3, 4];
  }
  if (/\b(final year|fresher|campus|graduate|entry level|junior)\b/.test(combined)) {
    return [4, 5];
  }
  return [3, 4];
}

export function getJobSourceStatus() {
  const adzunaConfigured = Boolean(
    (process.env.ADZUNA_APP_ID || config.adzunaAppId) &&
      (process.env.ADZUNA_APP_KEY || config.adzunaAppKey)
  );
  const joobleConfigured = Boolean(process.env.JOOBLE_API_KEY || config.joobleApiKey);
  const ncsConfigured = Boolean(
    (process.env.NCS_API_KEY || config.ncsApiKey) &&
      (process.env.NCS_API_URL || config.ncsApiUrl)
  );

  return {
    adzuna: { configured: adzunaConfigured, officialApi: true },
    jooble: { configured: joobleConfigured, officialApi: true },
    ncs: { configured: ncsConfigured, officialApi: true },
    curated: { configured: true, officialApi: true },
    emailAlertsConfigured: isEmailServiceConfigured(),
    policy:
      'Official APIs only (Adzuna, Jooble, NCS) + manually curated top recruiters. Scraping LinkedIn or Naukri is strictly prohibited.'
  };
}

// --- Official API Fetchers (API keys stay exclusively on the backend) ---

export async function fetchAdzunaListings(
  { keywords = 'software developer python intern', resultsPerPage = 10 } = {},
  { fetchImpl = fetch } = {}
) {
  const appId = (process.env.ADZUNA_APP_ID || config.adzunaAppId || '').trim();
  const appKey = (process.env.ADZUNA_APP_KEY || config.adzunaAppKey || '').trim();
  const country = (process.env.ADZUNA_COUNTRY || config.adzunaCountry || 'in').trim();
  if (!appId || !appKey) return [];

  const url = `https://api.adzuna.com/v1/api/jobs/${encodeURIComponent(country)}/search/1?app_id=${encodeURIComponent(appId)}&app_key=${encodeURIComponent(appKey)}&results_per_page=${resultsPerPage}&what=${encodeURIComponent(keywords)}&content-type=application/json`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetchImpl(url, { method: 'GET', signal: controller.signal });
    if (!res.ok) return [];
    const data = await res.json();
    const results = Array.isArray(data?.results) ? data.results : [];
    return results.map((item) => {
      const title = item.title || 'Software Role';
      const description = item.description || '';
      const listingType = inferListingType(title, description);
      return {
        source: 'adzuna',
        externalId: String(item.id || ''),
        companyName: item.company?.display_name || 'Hiring Partner',
        title,
        listingType,
        location: item.location?.display_name || 'India',
        description,
        applyUrl: item.redirect_url || '',
        rawSkills: [],
        postedAt: item.created ? new Date(item.created) : new Date(),
        isSample: false
      };
    });
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchJoobleListings(
  { keywords = 'python javascript developer intern', location = 'India' } = {},
  { fetchImpl = fetch } = {}
) {
  const apiKey = (process.env.JOOBLE_API_KEY || config.joobleApiKey || '').trim();
  if (!apiKey) return [];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetchImpl(`https://jooble.org/api/${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ keywords, location, page: '1' })
    });
    if (!res.ok) return [];
    const data = await res.json();
    const jobs = Array.isArray(data?.jobs) ? data.jobs : [];
    return jobs.map((item) => {
      const title = item.title || 'Software Role';
      const description = item.snippet || item.description || '';
      const listingType = inferListingType(title, description);
      return {
        source: 'jooble',
        externalId: String(item.id || item.link || ''),
        companyName: item.company || 'Hiring Partner',
        title,
        listingType,
        location: item.location || location,
        description,
        applyUrl: item.link || '',
        rawSkills: [],
        postedAt: item.updated ? new Date(item.updated) : new Date(),
        isSample: false
      };
    });
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchNcsListings(
  { keywords = 'software developer python' } = {},
  { fetchImpl = fetch } = {}
) {
  const apiKey = (process.env.NCS_API_KEY || config.ncsApiKey || '').trim();
  const apiUrl = (process.env.NCS_API_URL || config.ncsApiUrl || '').trim();
  if (!apiKey || !apiUrl) return [];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const sep = apiUrl.includes('?') ? '&' : '?';
    const res = await fetchImpl(`${apiUrl}${sep}keyword=${encodeURIComponent(keywords)}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'X-API-Key': apiKey
      },
      signal: controller.signal
    });
    if (!res.ok) return [];
    const data = await res.json();
    const list = Array.isArray(data?.jobs)
      ? data.jobs
      : Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data)
          ? data
          : [];
    return list.map((item) => {
      const title = item.title || item.jobTitle || 'Engineering Role';
      const description = item.description || item.jobDescription || '';
      const listingType = inferListingType(title, description);
      return {
        source: 'ncs',
        externalId: String(item.id || item.jobId || ''),
        companyName: item.company || item.employerName || 'NCS Employer',
        title,
        listingType,
        location: item.location || 'India',
        description,
        applyUrl: item.applyUrl || item.url || '',
        rawSkills: Array.isArray(item.skills) ? item.skills : [],
        postedAt: item.postedAt ? new Date(item.postedAt) : new Date(),
        isSample: false
      };
    });
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Scheduled/manual job ingestion pipeline:
 * 1. Fetches from official APIs (Adzuna, Jooble, NCS) + optional extra official batch
 * 2. Validates official sources & rejects LinkedIn/Naukri URLs
 * 3. Deduplicates listings by normalized dedupe_key
 * 4. Extracts required skills & maps them to canonical master skills
 * 5. Stores listings and generates eligible job alerts
 */
export async function syncJobListings({
  triggerType = 'scheduled',
  fetchImpl = fetch,
  extraListings = [],
  runAlerts = true
} = {}) {
  const status = getJobSourceStatus();
  const sourcesChecked = ['curated'];
  const incoming = [];

  if (status.adzuna.configured) {
    sourcesChecked.push('adzuna');
    const items = await fetchAdzunaListings({}, { fetchImpl });
    incoming.push(...items);
  }
  if (status.jooble.configured) {
    sourcesChecked.push('jooble');
    const items = await fetchJoobleListings({}, { fetchImpl });
    incoming.push(...items);
  }
  if (status.ncs.configured) {
    sourcesChecked.push('ncs');
    const items = await fetchNcsListings({}, { fetchImpl });
    incoming.push(...items);
  }
  if (Array.isArray(extraListings) && extraListings.length > 0) {
    incoming.push(...extraListings);
  }

  const masterSkills = await getMasterSkillsWithSynonyms();
  const domainsRes = await query('SELECT id, slug FROM domains');
  const domainIdBySlug = new Map(domainsRes.rows.map((d) => [d.slug, d.id]));

  let insertedCount = 0;
  let dedupedCount = 0;
  let rejectedCount = 0;
  const seenKeysInBatch = new Set();

  for (const item of incoming) {
    const validation = validateOfficialListing(item);
    if (!validation.valid) {
      rejectedCount += 1;
      continue;
    }

    const listingType = item.listingType || inferListingType(item.title, item.description);
    const dedupeKey = buildDedupeKey(item.companyName, item.title, listingType);
    if (seenKeysInBatch.has(dedupeKey)) {
      dedupedCount += 1;
      continue;
    }
    seenKeysInBatch.add(dedupeKey);

    const existing = await query('SELECT id FROM job_listings WHERE dedupe_key = $1 LIMIT 1', [
      dedupeKey
    ]);
    if (existing.rows.length > 0) {
      dedupedCount += 1;
      await query('UPDATE job_listings SET fetched_at = NOW(), is_active = TRUE WHERE id = $1', [
        existing.rows[0].id
      ]);
      continue;
    }

    const canonicalSkills = extractCanonicalSkills(
      {
        title: item.title,
        description: item.description,
        rawSkills: item.rawSkills
      },
      masterSkills
    );

    const domainSlug =
      item.domainSlug || inferDomainSlug(item.title, item.description, canonicalSkills);
    const domainId = domainIdBySlug.get(domainSlug) || null;
    const eligibleYears =
      Array.isArray(item.eligibleYears) && item.eligibleYears.length > 0
        ? item.eligibleYears
        : inferEligibleYears(listingType, item.title, item.description);

    const ins = await query(
      `INSERT INTO job_listings (
         source, external_id, dedupe_key, company_name, title, listing_type,
         location, description, apply_url, domain_id, domain_slug,
         eligible_years, raw_skills, posted_at, fetched_at, is_active, is_sample
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb, $13::jsonb, $14, NOW(), TRUE, $15)
       RETURNING id`,
      [
        item.source.toLowerCase(),
        item.externalId || null,
        dedupeKey,
        item.companyName.trim(),
        item.title.trim(),
        listingType,
        item.location || 'India / Remote',
        item.description || '',
        item.applyUrl.trim(),
        domainId,
        domainSlug,
        JSON.stringify(eligibleYears),
        JSON.stringify(item.rawSkills || canonicalSkills.map((s) => s.matchedTerm)),
        item.postedAt || new Date(),
        Boolean(item.isSample)
      ]
    );
    const listingId = ins.rows[0].id;
    insertedCount += 1;

    for (const sk of canonicalSkills) {
      await query(
        `INSERT INTO job_listing_skills (job_listing_id, skill_id, matched_term)
         VALUES ($1, $2, $3)
         ON CONFLICT (job_listing_id, skill_id) DO NOTHING`,
        [listingId, sk.skillId, sk.matchedTerm]
      );
    }
  }

  let alertsCreated = 0;
  if (runAlerts) {
    const alertSummary = await generateJobAlertsForAllStudents({ fetchImpl });
    alertsCreated = alertSummary.alertsCreated;
  }

  const runRes = await query(
    `INSERT INTO job_sync_runs (
       trigger_type, sources_checked, fetched_count, inserted_count,
       deduped_count, alerts_created, status, notes
     )
     VALUES ($1, $2::jsonb, $3, $4, $5, $6, 'completed', $7)
     RETURNING *`,
    [
      triggerType,
      JSON.stringify(sourcesChecked),
      incoming.length,
      insertedCount,
      dedupedCount,
      alertsCreated,
      rejectedCount > 0 ? `Rejected ${rejectedCount} disallowed/invalid listing(s).` : 'Official APIs & curated sync completed.'
    ]
  );

  return {
    runId: runRes.rows[0].id,
    triggerType,
    sourcesChecked,
    fetchedCount: incoming.length,
    insertedCount,
    dedupedCount,
    rejectedCount,
    alertsCreated,
    createdAt: runRes.rows[0].created_at
  };
}

// --- Skill Matching & Eligibility ---

export function evaluateListingForStudent(listing, studentContext) {
  const matchThreshold = config.jobMatchThreshold || DEFAULT_MATCH_THRESHOLD;
  const requiredSkills = listing.requiredSkills || [];
  const scoreMap = studentContext.skillScoreById;

  const matchedSkills = [];
  const missingSkills = [];

  for (const reqSk of requiredSkills) {
    const studentScore = scoreMap.get(reqSk.skillId) ?? 0;
    const isMatched = studentScore >= SKILL_PROFICIENCY_THRESHOLD;
    const detail = {
      skillId: reqSk.skillId,
      slug: reqSk.slug,
      name: reqSk.name,
      matchedTerm: reqSk.matchedTerm,
      studentScore,
      requiredThreshold: SKILL_PROFICIENCY_THRESHOLD
    };
    if (isMatched) {
      matchedSkills.push(detail);
    } else {
      missingSkills.push(detail);
    }
  }

  const requiredCount = requiredSkills.length;
  const matchPercentage =
    requiredCount > 0 ? Math.round((matchedSkills.length / requiredCount) * 100) : 0;
  const meetsSkillThreshold = matchPercentage >= matchThreshold;

  const eligibleYears = Array.isArray(listing.eligibleYears) ? listing.eligibleYears : [];
  const hasStudyYear = Number.isInteger(studentContext.studyYear);
  const yearEligible =
    eligibleYears.length === 0 ? true : hasStudyYear && eligibleYears.includes(studentContext.studyYear);

  const domainRestricted = Boolean(listing.domainId || listing.domainSlug);
  const domainEligible = !domainRestricted
    ? true
    : Boolean(
        (listing.domainId && studentContext.domainId === listing.domainId) ||
          (listing.domainSlug && studentContext.domainSlug === listing.domainSlug)
      );

  const eligibilityReasons = [];
  if (!yearEligible) {
    eligibilityReasons.push(
      hasStudyYear
        ? `Eligible for Year ${eligibleYears.join(', ')} (your profile is Year ${studentContext.studyYear}).`
        : `Set your study year in profile (eligible years: ${eligibleYears.join(', ')}).`
    );
  }
  if (!domainEligible) {
    eligibilityReasons.push(
      `Requires domain "${listing.domainName || listing.domainSlug}" (your current subject is ${studentContext.domainName || 'not selected'}).`
    );
  }

  const isEligible = yearEligible && domainEligible;

  return {
    ...listing,
    requiredSkillCount: requiredCount,
    matchedSkillCount: matchedSkills.length,
    matchPercentage,
    matchThreshold,
    meetsSkillThreshold,
    canContinue: meetsSkillThreshold,
    matchedSkills,
    missingSkills,
    studyPlanLink: '/study-plan',
    eligibility: {
      yearEligible,
      domainEligible,
      isEligible,
      reasons: eligibilityReasons
    },
    alertEligible: meetsSkillThreshold && isEligible
  };
}

async function loadStudentMatchingContext(userId) {
  const userRes = await query(
    `SELECT u.id, u.name, u.email, u.domain_id, u.study_year, u.target_role_id,
            u.tpo_consent, d.slug AS domain_slug, d.name AS domain_name
     FROM users u
     LEFT JOIN domains d ON d.id = u.domain_id
     WHERE u.id = $1`,
    [userId]
  );
  if (userRes.rows.length === 0) return null;
  const u = userRes.rows[0];
  const skills = await getUserSkillScores(userId);
  const skillScoreById = new Map(skills.map((s) => [s.skillId, s.score]));

  return {
    userId: u.id,
    name: u.name,
    email: u.email,
    domainId: u.domain_id,
    domainSlug: u.domain_slug,
    domainName: u.domain_name,
    studyYear: u.study_year,
    targetRoleId: u.target_role_id,
    tpoConsent: Boolean(u.tpo_consent),
    skillScoreById
  };
}

async function fetchActiveListingsWithSkills({ source, listingType, search } = {}) {
  const conditions = ['jl.is_active = TRUE'];
  const params = [];
  let idx = 1;

  if (source && ALLOWED_JOB_SOURCES.has(String(source).toLowerCase())) {
    conditions.push(`jl.source = $${idx++}`);
    params.push(String(source).toLowerCase());
  }
  if (listingType && ['job', 'internship'].includes(String(listingType).toLowerCase())) {
    conditions.push(`jl.listing_type = $${idx++}`);
    params.push(String(listingType).toLowerCase());
  }
  if (search && String(search).trim()) {
    conditions.push(
      `(LOWER(jl.title) LIKE $${idx} OR LOWER(jl.company_name) LIKE $${idx} OR LOWER(jl.description) LIKE $${idx})`
    );
    params.push(`%${String(search).trim().toLowerCase()}%`);
    idx += 1;
  }

  const jobsRes = await query(
    `SELECT
       jl.id, jl.source, jl.external_id, jl.company_name, jl.title, jl.listing_type,
       jl.location, jl.description, jl.apply_url, jl.domain_id, jl.domain_slug,
       jl.eligible_years, jl.raw_skills, jl.posted_at, jl.fetched_at, jl.is_sample,
       d.name AS domain_name
     FROM job_listings jl
     LEFT JOIN domains d ON d.id = jl.domain_id
     WHERE ${conditions.join(' AND ')}
     ORDER BY jl.posted_at DESC, jl.id ASC`,
    params
  );

  if (jobsRes.rows.length === 0) return [];

  const listingIds = jobsRes.rows.map((r) => r.id);
  const skillsRes = await query(
    `SELECT jls.job_listing_id, jls.skill_id, jls.matched_term, s.slug, s.name
     FROM job_listing_skills jls
     JOIN skills s ON s.id = jls.skill_id
     WHERE jls.job_listing_id = ANY($1::int[])
     ORDER BY jls.id ASC`,
    [listingIds]
  );

  const skillsByListing = new Map();
  for (const row of skillsRes.rows) {
    if (!skillsByListing.has(row.job_listing_id)) skillsByListing.set(row.job_listing_id, []);
    skillsByListing.get(row.job_listing_id).push({
      skillId: row.skill_id,
      slug: row.slug,
      name: row.name,
      matchedTerm: row.matched_term
    });
  }

  return jobsRes.rows.map((r) => ({
    id: r.id,
    source: r.source,
    externalId: r.external_id,
    companyName: r.company_name,
    title: r.title,
    listingType: r.listing_type,
    location: r.location,
    description: r.description,
    applyUrl: r.apply_url,
    domainId: r.domain_id,
    domainSlug: r.domain_slug,
    domainName: r.domain_name,
    eligibleYears: Array.isArray(r.eligible_years) ? r.eligible_years : [],
    rawSkills: Array.isArray(r.raw_skills) ? r.raw_skills : [],
    requiredSkills: skillsByListing.get(r.id) || [],
    postedAt: r.posted_at,
    fetchedAt: r.fetched_at,
    isSample: r.is_sample
  }));
}

export async function getJobsForStudent(userId, filters = {}) {
  const ctx = await loadStudentMatchingContext(userId);
  if (!ctx) return null;

  const listings = await fetchActiveListingsWithSkills(filters);
  let evaluated = listings.map((job) => evaluateListingForStudent(job, ctx));

  if (filters.eligibleOnly === true || filters.eligibleOnly === 'true') {
    evaluated = evaluated.filter((j) => j.eligibility.isEligible && j.meetsSkillThreshold);
  }

  // Sort ready/matched jobs first, then highest match percentage
  evaluated.sort((a, b) => {
    if (a.alertEligible !== b.alertEligible) return a.alertEligible ? -1 : 1;
    if (a.matchPercentage !== b.matchPercentage) return b.matchPercentage - a.matchPercentage;
    return a.id - b.id;
  });

  const lastRunRes = await query(
    `SELECT id, trigger_type, sources_checked, fetched_count, inserted_count, deduped_count, alerts_created, created_at
     FROM job_sync_runs
     ORDER BY created_at DESC, id DESC
     LIMIT 1`
  );

  return {
    studentProfile: {
      studyYear: ctx.studyYear,
      domainId: ctx.domainId,
      domainSlug: ctx.domainSlug,
      domainName: ctx.domainName,
      tpoConsent: ctx.tpoConsent
    },
    matchThreshold: config.jobMatchThreshold || DEFAULT_MATCH_THRESHOLD,
    sources: getJobSourceStatus(),
    lastSyncRun: lastRunRes.rows[0] || null,
    summary: {
      totalListings: evaluated.length,
      readyToContinueCount: evaluated.filter((j) => j.meetsSkillThreshold).length,
      eligibleAndMatchedCount: evaluated.filter((j) => j.alertEligible).length,
      needsStudyPlanCount: evaluated.filter((j) => !j.meetsSkillThreshold).length
    },
    listings: evaluated
  };
}

export async function listCuratedRecruiters() {
  const res = await query(
    `SELECT id, slug, name, industry, careers_url, primary_domain_slug,
            eligible_years, default_skills, is_sample
     FROM curated_recruiters
     WHERE is_active = TRUE
     ORDER BY id ASC`
  );
  return res.rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    industry: r.industry,
    careersUrl: r.careers_url,
    primaryDomainSlug: r.primary_domain_slug,
    eligibleYears: Array.isArray(r.eligible_years) ? r.eligible_years : [],
    defaultSkills: Array.isArray(r.default_skills) ? r.default_skills : [],
    isSample: r.is_sample
  }));
}

// --- Job Alerts (in-app + optional email) ---

export async function generateJobAlertsForStudent(userId, { fetchImpl = fetch } = {}) {
  const ctx = await loadStudentMatchingContext(userId);
  if (!ctx) return { alertsCreated: 0, alerts: [] };

  const listings = await fetchActiveListingsWithSkills();
  const eligibleMatches = listings
    .map((job) => evaluateListingForStudent(job, ctx))
    .filter((job) => job.alertEligible);

  const created = [];

  for (const job of eligibleMatches) {
    const existing = await query(
      `SELECT id FROM notifications
       WHERE user_id = $1 AND type = 'job_alert' AND job_listing_id = $2
       LIMIT 1`,
      [userId, job.id]
    );
    if (existing.rows.length > 0) continue;

    const missingNames = job.missingSkills.map((s) => s.name);
    const title = `Job Match (${job.matchPercentage}%): ${job.title} at ${job.companyName}`;
    const missingText =
      missingNames.length > 0
        ? `Missing skills to strengthen: ${missingNames.join(', ')}.`
        : 'All required skills matched!';
    const message = `You are eligible for ${job.title} at ${job.companyName} (${job.matchPercentage}% skill match). ${missingText} Apply directly at ${job.applyUrl}`;

    const metadata = {
      jobListingId: job.id,
      role: job.title,
      company: job.companyName,
      applyLink: job.applyUrl,
      missingSkills: missingNames,
      matchPercentage: job.matchPercentage,
      listingType: job.listingType,
      source: job.source,
      location: job.location,
      studyPlanLink: '/study-plan'
    };

    const emailResult = await sendAlertEmail(
      {
        to: ctx.email,
        subject: title,
        text: message,
        metadata
      },
      { fetchImpl }
    );

    const primaryMissingSkillId = job.missingSkills[0]?.skillId || null;

    const ins = await query(
      `INSERT INTO notifications (
         user_id, sender_user_id, type, title, message,
         skill_id, job_listing_id, metadata, is_read, email_sent
       )
       VALUES ($1, NULL, 'job_alert', $2, $3, $4, $5, $6::jsonb, FALSE, $7)
       ON CONFLICT DO NOTHING
       RETURNING *`,
      [
        userId,
        title,
        message,
        primaryMissingSkillId,
        job.id,
        JSON.stringify(metadata),
        Boolean(emailResult.sent)
      ]
    );

    if (ins.rows.length > 0) {
      created.push({
        id: ins.rows[0].id,
        jobListingId: job.id,
        role: job.title,
        company: job.companyName,
        applyLink: job.applyUrl,
        missingSkills: missingNames,
        matchPercentage: job.matchPercentage,
        emailSent: Boolean(emailResult.sent),
        createdAt: ins.rows[0].created_at
      });
    }
  }

  return {
    alertsCreated: created.length,
    emailConfigured: isEmailServiceConfigured(),
    alerts: created
  };
}

export async function generateJobAlertsForAllStudents({ fetchImpl = fetch } = {}) {
  const studentsRes = await query(
    `SELECT id FROM users WHERE role = 'student' AND email_verified = TRUE ORDER BY id ASC`
  );
  let totalAlerts = 0;
  for (const stu of studentsRes.rows) {
    const res = await generateJobAlertsForStudent(stu.id, { fetchImpl });
    totalAlerts += res.alertsCreated;
  }
  return {
    studentsChecked: studentsRes.rows.length,
    alertsCreated: totalAlerts
  };
}

export async function listJobAlertsForStudent(userId) {
  const res = await query(
    `SELECT n.id, n.title, n.message, n.is_read, n.email_sent, n.job_listing_id,
            n.metadata, n.created_at
     FROM notifications n
     WHERE n.user_id = $1 AND n.type = 'job_alert'
     ORDER BY n.created_at DESC, n.id DESC
     LIMIT 50`,
    [userId]
  );

  return res.rows.map((r) => {
    const meta = r.metadata || {};
    return {
      id: r.id,
      jobListingId: r.job_listing_id,
      title: r.title,
      message: r.message,
      role: meta.role || r.title,
      company: meta.company || '',
      applyLink: meta.applyLink || '',
      missingSkills: Array.isArray(meta.missingSkills) ? meta.missingSkills : [],
      matchPercentage: meta.matchPercentage ?? null,
      listingType: meta.listingType || 'job',
      source: meta.source || 'curated',
      location: meta.location || '',
      studyPlanLink: meta.studyPlanLink || '/study-plan',
      isRead: r.is_read,
      emailSent: r.email_sent,
      createdAt: r.created_at
    };
  });
}

let jobSyncTimer = null;

export function startJobSyncScheduler() {
  if (jobSyncTimer || process.env.NODE_ENV === 'test') {
    return null;
  }
  const intervalMs = Math.max(1, config.jobSyncIntervalHours || 12) * 60 * 60 * 1000;

  setTimeout(() => {
    syncJobListings({ triggerType: 'scheduled' }).catch((err) => {
      console.error('Initial scheduled job sync failed:', err);
    });
  }, 8000).unref();

  jobSyncTimer = setInterval(() => {
    syncJobListings({ triggerType: 'scheduled' }).catch((err) => {
      console.error('Scheduled job sync failed:', err);
    });
  }, intervalMs);
  jobSyncTimer.unref();
  return jobSyncTimer;
}
