import zlib from 'node:zlib';
import { query } from '../db/index.js';
import { encryptBuffer, encryptJson } from '../utils/crypto.js';
import { getMasterSkillsWithSynonyms } from './skillService.js';
import { extractCanonicalSkills } from './jobService.js';

const MAX_RESUME_BYTES = 2 * 1024 * 1024; // 2 MB
const GITHUB_USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

const GITHUB_LANGUAGE_HINTS = {
  python: ['Python Fundamentals', 'Functions & Collections'],
  javascript: ['JavaScript'],
  typescript: ['JavaScript'],
  sql: ['SQL & Databases'],
  plpgsql: ['SQL & Databases'],
  tsql: ['SQL & Databases'],
  'jupyter notebook': ['Python Fundamentals', 'Probability & Statistics']
};

/**
 * Extracts readable text from plain text, PDF, or DOCX buffers without external native binaries.
 */
export function extractTextFromResumeBuffer(buffer, filename = '', mimeType = '') {
  const lowerName = String(filename || '').toLowerCase();
  const lowerMime = String(mimeType || '').toLowerCase();

  // 1. DOCX (ZIP archive containing word/document.xml)
  if (lowerName.endsWith('.docx') || lowerMime.includes('wordprocessingml')) {
    const xmlText = extractDocxXmlText(buffer);
    if (xmlText) return xmlText;
  }

  // 2. PDF (scan literal text operators & FlateDecode streams)
  if (lowerName.endsWith('.pdf') || lowerMime.includes('pdf')) {
    const pdfText = extractPdfText(buffer);
    if (pdfText) return pdfText;
  }

  // 3. Plain text / Markdown / RTF fallback
  return buffer
    .toString('utf8')
    .replace(/\u0000/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractPdfText(buffer) {
  const chunks = [];
  const latin1 = buffer.toString('latin1');

  // Collect literal strings inside PDF content
  const pushLiterals = (sourceStr) => {
    const regex = /\(([^()\\]{2,}|\\.)*\)/g;
    let match;
    while ((match = regex.exec(sourceStr)) !== null) {
      const cleaned = match[0]
        .slice(1, -1)
        .replace(/\\([()\\])/g, '$1')
        .replace(/[^\x20-\x7E]/g, ' ')
        .trim();
      if (cleaned.length >= 2) chunks.push(cleaned);
    }
  };

  pushLiterals(latin1);

  // Inflate FlateDecode streams if present
  let cursor = 0;
  while (cursor < buffer.length) {
    const startIdx = buffer.indexOf('stream', cursor, 'latin1');
    if (startIdx === -1) break;
    let dataStart = startIdx + 6;
    if (buffer[dataStart] === 0x0d && buffer[dataStart + 1] === 0x0a) dataStart += 2;
    else if (buffer[dataStart] === 0x0a) dataStart += 1;
    const endIdx = buffer.indexOf('endstream', dataStart, 'latin1');
    if (endIdx === -1) break;

    const streamSlice = buffer.subarray(dataStart, endIdx);
    try {
      const inflated = zlib.inflateSync(streamSlice).toString('latin1');
      pushLiterals(inflated);
    } catch {
      // ignore non-zlib streams
    }
    cursor = endIdx + 9;
  }

  if (chunks.length > 0) {
    return chunks.join(' ').replace(/\s+/g, ' ').trim();
  }

  // Fallback to printable ASCII sequences
  const printable = latin1.match(/[A-Za-z0-9+#._-]{2,}/g) || [];
  return printable.join(' ');
}

function extractDocxXmlText(buffer) {
  // Minimal local-file-header ZIP reader for word/document.xml
  let offset = 0;
  while (offset + 30 < buffer.length) {
    if (buffer.readUInt32LE(offset) !== 0x04034b50) break;
    const compressionMethod = buffer.readUInt16LE(offset + 8);
    const compressedSize = buffer.readUInt32LE(offset + 18);
    const fileNameLen = buffer.readUInt16LE(offset + 26);
    const extraLen = buffer.readUInt16LE(offset + 28);
    const nameStart = offset + 30;
    const nameEnd = nameStart + fileNameLen;
    const entryName = buffer.subarray(nameStart, nameEnd).toString('utf8');
    const dataStart = nameEnd + extraLen;
    const dataEnd = dataStart + compressedSize;

    if (entryName === 'word/document.xml' && compressedSize > 0 && dataEnd <= buffer.length) {
      try {
        const raw = buffer.subarray(dataStart, dataEnd);
        const xml =
          compressionMethod === 8
            ? zlib.inflateRawSync(raw).toString('utf8')
            : raw.toString('utf8');
        return xml
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
      } catch {
        return '';
      }
    }
    if (compressedSize === 0) break;
    offset = dataEnd;
  }
  return '';
}

export async function fetchGitHubPublicSkills(githubUsername, masterSkills, { fetchImpl = fetch } = {}) {
  const cleanUser = String(githubUsername || '').trim().replace(/^@/, '');
  if (!cleanUser) {
    return { username: null, reposAnalyzed: 0, fetchedOk: false, skills: [], note: '' };
  }
  if (!GITHUB_USERNAME_RE.test(cleanUser)) {
    const err = new Error('Invalid GitHub username format.');
    err.status = 400;
    err.code = 'INVALID_GITHUB_USERNAME';
    throw err;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetchImpl(
      `https://api.github.com/users/${encodeURIComponent(cleanUser)}/repos?per_page=30&sort=updated`,
      {
        method: 'GET',
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'SkillnaviX-Phase5-Analyzer'
        },
        signal: controller.signal
      }
    );
    if (!res.ok) {
      return {
        username: cleanUser,
        reposAnalyzed: 0,
        fetchedOk: false,
        skills: [],
        note: `Could not fetch public GitHub repos for "${cleanUser}" (HTTP ${res.status}). Resume skills were still analyzed.`
      };
    }

    const repos = await res.json();
    if (!Array.isArray(repos)) {
      return {
        username: cleanUser,
        reposAnalyzed: 0,
        fetchedOk: false,
        skills: [],
        note: 'Unexpected GitHub response format.'
      };
    }

    const rawHints = [];
    const textPieces = [];
    for (const repo of repos) {
      if (repo.language) {
        rawHints.push(String(repo.language));
        const mappedHints = GITHUB_LANGUAGE_HINTS[String(repo.language).toLowerCase()] || [];
        rawHints.push(...mappedHints);
      }
      if (Array.isArray(repo.topics)) {
        rawHints.push(...repo.topics.map(String));
      }
      if (repo.name) textPieces.push(String(repo.name).replace(/[-_]+/g, ' '));
      if (repo.description) textPieces.push(String(repo.description));
    }

    const skills = extractCanonicalSkills(
      {
        title: '',
        description: textPieces.join(' '),
        rawSkills: rawHints
      },
      masterSkills
    );

    return {
      username: cleanUser,
      reposAnalyzed: repos.length,
      fetchedOk: true,
      skills,
      note:
        repos.length > 0
          ? `Analyzed ${repos.length} public GitHub repository(ies) for @${cleanUser}.`
          : `No public repositories found for @${cleanUser}.`
    };
  } catch {
    return {
      username: cleanUser,
      reposAnalyzed: 0,
      fetchedOk: false,
      skills: [],
      note: `GitHub API unreachable for @${cleanUser}; resume analysis completed without GitHub data.`
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function analyzeAndStoreResume(
  userId,
  { filename, mimeType = 'text/plain', fileBase64 = null, resumeText = null, githubUsername = null, consentGiven = false },
  { fetchImpl = fetch } = {}
) {
  if (!consentGiven) {
    const err = new Error('Explicit consent is required before uploading and analyzing your resume.');
    err.status = 400;
    err.code = 'CONSENT_REQUIRED';
    throw err;
  }

  let fileBuffer;
  if (fileBase64) {
    const cleaned = String(fileBase64).replace(/^data:[^;]+;base64,/, '');
    fileBuffer = Buffer.from(cleaned, 'base64');
  } else if (resumeText) {
    fileBuffer = Buffer.from(String(resumeText), 'utf8');
  } else {
    const err = new Error('Please upload a resume file or provide resume text.');
    err.status = 400;
    err.code = 'RESUME_REQUIRED';
    throw err;
  }

  if (fileBuffer.length === 0) {
    const err = new Error('Uploaded resume file is empty.');
    err.status = 400;
    err.code = 'EMPTY_FILE';
    throw err;
  }
  if (fileBuffer.length > MAX_RESUME_BYTES) {
    const err = new Error('Resume file exceeds the 2 MB maximum limit.');
    err.status = 400;
    err.code = 'FILE_TOO_LARGE';
    throw err;
  }

  const safeFilename = String(filename || 'resume.txt').trim().slice(0, 250);
  const extractedText = extractTextFromResumeBuffer(fileBuffer, safeFilename, mimeType);
  const masterSkills = await getMasterSkillsWithSynonyms();

  const resumeSkills = extractCanonicalSkills(
    { title: safeFilename, description: extractedText, rawSkills: [] },
    masterSkills
  );

  const githubResult = await fetchGitHubPublicSkills(githubUsername, masterSkills, { fetchImpl });

  // Merge canonical skills from resume + GitHub
  const mergedMap = new Map();
  for (const sk of resumeSkills) {
    mergedMap.set(sk.skillId, {
      skillId: sk.skillId,
      slug: sk.slug,
      name: sk.name,
      matchedTerm: sk.matchedTerm,
      fromResume: true,
      fromGitHub: false
    });
  }
  for (const sk of githubResult.skills) {
    if (mergedMap.has(sk.skillId)) {
      mergedMap.get(sk.skillId).fromGitHub = true;
    } else {
      mergedMap.set(sk.skillId, {
        skillId: sk.skillId,
        slug: sk.slug,
        name: sk.name,
        matchedTerm: sk.matchedTerm,
        fromResume: false,
        fromGitHub: true
      });
    }
  }

  // Load existing user_skills so we NEVER overwrite verified test scores
  const existingRes = await query(
    `SELECT skill_id, score, is_verified, source
     FROM user_skills
     WHERE user_id = $1`,
    [userId]
  );
  const existingBySkill = new Map(existingRes.rows.map((r) => [r.skill_id, r]));

  const prefilledSkills = [];
  for (const entry of mergedMap.values()) {
    const source =
      entry.fromResume && entry.fromGitHub
        ? 'resume_github'
        : entry.fromGitHub
          ? 'github'
          : 'resume';
    const suggestedScore = entry.fromResume && entry.fromGitHub ? 65 : 55;
    const existing = existingBySkill.get(entry.skillId);

    if (existing && Boolean(existing.is_verified) && Number(existing.score) > 0) {
      prefilledSkills.push({
        skillId: entry.skillId,
        slug: entry.slug,
        name: entry.name,
        matchedTerm: entry.matchedTerm,
        source,
        score: Number(existing.score),
        isVerified: true,
        verificationStatus: 'already_verified_by_test'
      });
      continue;
    }

    await query(
      `INSERT INTO user_skills (user_id, skill_id, status, score, attempts_count, is_verified, source, updated_at)
       VALUES ($1, $2, 'in_progress', $3, 0, FALSE, $4, NOW())
       ON CONFLICT (user_id, skill_id) DO UPDATE SET
         score = GREATEST(user_skills.score, EXCLUDED.score),
         status = CASE WHEN user_skills.is_verified THEN user_skills.status ELSE 'in_progress' END,
         is_verified = CASE WHEN user_skills.is_verified THEN TRUE ELSE FALSE END,
         source = CASE WHEN user_skills.is_verified THEN user_skills.source ELSE EXCLUDED.source END,
         updated_at = NOW()`,
      [userId, entry.skillId, suggestedScore, source]
    );

    prefilledSkills.push({
      skillId: entry.skillId,
      slug: entry.slug,
      name: entry.name,
      matchedTerm: entry.matchedTerm,
      source,
      score: Math.max(Number(existing?.score || 0), suggestedScore),
      isVerified: false,
      verificationStatus: 'unverified_until_test_pass'
    });
  }

  // Encrypt raw resume file bytes and analysis details at rest using AES-256-GCM
  const encryptedFile = encryptBuffer(fileBuffer);
  const encryptedAnalysis = encryptJson({
    filename: safeFilename,
    githubUsername: githubResult.username,
    reposAnalyzed: githubResult.reposAnalyzed,
    extractedCharCount: extractedText.length,
    extractedSkillCount: prefilledSkills.length
  });

  const ins = await query(
    `INSERT INTO student_resumes (
       user_id, original_filename, mime_type, file_size_bytes,
       consent_given, consent_at, github_username,
       encrypted_file, encrypted_analysis, extracted_skills
     )
     VALUES ($1, $2, $3, $4, TRUE, NOW(), $5, $6, $7, $8::jsonb)
     RETURNING id, original_filename, mime_type, file_size_bytes, consent_given, consent_at,
               github_username, extracted_skills, created_at`,
    [
      userId,
      safeFilename,
      mimeType,
      fileBuffer.length,
      githubResult.username,
      encryptedFile,
      encryptedAnalysis,
      JSON.stringify(prefilledSkills)
    ]
  );

  const row = ins.rows[0];
  return {
    resume: {
      id: row.id,
      filename: row.original_filename,
      mimeType: row.mime_type,
      fileSizeBytes: row.file_size_bytes,
      consentGiven: row.consent_given,
      consentAt: row.consent_at,
      githubUsername: row.github_username,
      encryptedAtRest: true,
      extractedSkills: row.extracted_skills || [],
      createdAt: row.created_at
    },
    github: {
      username: githubResult.username,
      reposAnalyzed: githubResult.reposAnalyzed,
      fetchedOk: githubResult.fetchedOk,
      note: githubResult.note
    },
    verificationNotice:
      'Extracted skills have been pre-filled and marked UNVERIFIED until you pass a SkillnaviX chapter or aptitude test.'
  };
}

export async function listStudentResumes(userId) {
  const res = await query(
    `SELECT id, original_filename, mime_type, file_size_bytes, consent_given, consent_at,
            github_username, extracted_skills, created_at
     FROM student_resumes
     WHERE user_id = $1
     ORDER BY created_at DESC, id DESC`,
    [userId]
  );

  return res.rows.map((row) => ({
    id: row.id,
    filename: row.original_filename,
    mimeType: row.mime_type,
    fileSizeBytes: row.file_size_bytes,
    consentGiven: row.consent_given,
    consentAt: row.consent_at,
    githubUsername: row.github_username,
    encryptedAtRest: true,
    extractedSkills: Array.isArray(row.extracted_skills) ? row.extracted_skills : [],
    createdAt: row.created_at
  }));
}

export async function deleteStudentResume(userId, resumeId, { clearUnverifiedSkills = true } = {}) {
  const del = await query(
    `DELETE FROM student_resumes WHERE id = $1 AND user_id = $2 RETURNING id`,
    [resumeId, userId]
  );
  if (del.rows.length === 0) return null;

  let clearedUnverifiedCount = 0;
  if (clearUnverifiedSkills) {
    const remaining = await query(
      `SELECT COUNT(*)::int AS cnt FROM student_resumes WHERE user_id = $1`,
      [userId]
    );
    if (remaining.rows[0].cnt === 0) {
      const removedSkills = await query(
        `DELETE FROM user_skills
         WHERE user_id = $1
           AND is_verified = FALSE
           AND source IN ('resume', 'github', 'resume_github')
         RETURNING skill_id`,
        [userId]
      );
      clearedUnverifiedCount = removedSkills.rows.length;
    }
  }

  return { deletedId: resumeId, clearedUnverifiedCount };
}
