import { execFileSync } from 'node:child_process';
import { config } from '../config.js';
import { query } from '../db/index.js';

const REQUIRED_SECTIONS_LEGACY = [
  { key: 'introduction', label: 'Introduction', pattern: /^##\s+introduction\b/im },
  { key: 'theory', label: 'Theory', pattern: /^##\s+theory\b/im },
  { key: 'howItWorks', label: 'How it works', pattern: /^##\s+how it works\b/im },
  {
    key: 'syntaxOrFormula',
    label: 'Syntax / Formula',
    pattern: /^##\s+(syntax|formula|formulas|formulas\s*(&|and)\s*shortcuts)\b/im
  },
  { key: 'examples', label: 'Examples', pattern: /^##\s+(worked\s+)?examples?\b/im },
  { key: 'commonMistakes', label: 'Common mistakes', pattern: /^##\s+common mistakes\b/im },
  {
    key: 'interviewOrExam',
    label: 'Interview / Exam questions',
    pattern: /^##\s+(interview|exam)(\s+or\s+exam|\s*&\s*interview)?\s+questions\b/im
  },
  { key: 'practice', label: 'Practice', pattern: /^##\s+practice(\s+questions)?\b/im },
  { key: 'summary', label: 'Summary', pattern: /^##\s+summary\b/im }
];

const REQUIRED_SECTIONS_FULL_LESSON = [
  { key: 'definition', label: 'Definition', pattern: /^#{2,3}\s+definition\b/im },
  { key: 'detailedTheory', label: 'Detailed Theory', pattern: /^#{2,3}\s+detailed\s+theory\b/im },
  { key: 'realLifeExample', label: 'Real-Life Example', pattern: /^#{2,3}\s+real[- ]life\s+example\b/im },
  {
    key: 'syntaxOrFormula',
    label: 'Syntax / Formulas & Shortcuts',
    pattern: /^#{2,3}\s+(syntax|formulas?\s*(&|and)\s*shortcuts)\b/im
  },
  {
    key: 'sampleProgram',
    label: 'Sample Program & Output / Solved Problems',
    pattern: /^#{2,3}\s+(sample\s+program|solved\s+problems)\b/im
  },
  {
    key: 'lineByLine',
    label: 'Line-by-Line Explanation',
    pattern: /^#{2,3}\s+line[- ]by[- ]line\s+explanation\b/im
  },
  {
    key: 'keyPoints',
    label: 'Key Points to Remember',
    pattern: /^#{2,3}\s+key\s+points\b/im
  },
  { key: 'commonMistakes', label: 'Common Mistakes', pattern: /^#{2,3}\s+common\s+mistakes\b/im },
  {
    key: 'interviewQuestions',
    label: 'Interview Questions',
    pattern: /^#{2,3}\s+(interview|exam)(\s+or\s+exam|\s*&\s*interview)?\s+questions\b/im
  },
  {
    key: 'practiceProblems',
    label: 'Practice Problems',
    pattern: /^#{2,3}\s+practice(\s+problems|\s+questions)?\b/im
  }
];

function slugify(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const defaultSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let cachedPythonBin = undefined;
function detectPythonBinary() {
  if (cachedPythonBin !== undefined) return cachedPythonBin;
  for (const bin of ['python', 'python3', 'py']) {
    try {
      execFileSync(bin, ['--version'], { stdio: 'ignore', timeout: 2500 });
      cachedPythonBin = bin;
      return bin;
    } catch {
      // try next
    }
  }
  cachedPythonBin = null;
  return null;
}

/**
 * Discovers every topic across all domains, core subjects, and aptitude sections in PostgreSQL,
 * plus explicitly lists every section that currently has NO topics yet.
 */
export async function getStudyNoteTopicInventory() {
  const [domainsRes, chaptersRes, aptitudeRes, savedRes] = await Promise.all([
    query(
      `SELECT id, slug, name, category, display_order
       FROM domains
       ORDER BY display_order ASC, id ASC`
    ),
    query(
      `SELECT c.id, c.domain_id, c.chapter_order, c.title, c.topic, c.summary,
              l.name AS level_name, l.level_order,
              d.slug AS domain_slug, d.name AS domain_name, d.category AS section_type
       FROM chapters c
       JOIN levels l ON l.id = c.level_id
       JOIN domains d ON d.id = c.domain_id
       ORDER BY d.display_order ASC, l.level_order ASC, c.chapter_order ASC`
    ),
    query(
      `SELECT topic, COUNT(*)::int AS question_count,
              ARRAY_AGG(prompt ORDER BY id ASC) AS sample_prompts
       FROM questions
       WHERE test_type = 'aptitude'
       GROUP BY topic
       ORDER BY MIN(id) ASC`
    ),
    query(
      `SELECT id, topic_key, status, model_name, source_type, lesson_format, verification_report, reviewed_at, updated_at
       FROM study_notes`
    )
  ]);

  const savedByKey = new Map(savedRes.rows.map((r) => [r.topic_key, r]));
  const chapterCountByDomain = new Map();
  const topics = [];

  for (const ch of chaptersRes.rows) {
    chapterCountByDomain.set(ch.domain_id, (chapterCountByDomain.get(ch.domain_id) || 0) + 1);
    const topicKey = `chapter:${ch.id}`;
    const existing = savedByKey.get(topicKey) || null;
    topics.push({
      topicKey,
      sectionType: ch.section_type === 'core_subject' ? 'core_subject' : 'domain',
      domainId: ch.domain_id,
      domainSlug: ch.domain_slug,
      domainName: ch.domain_name,
      chapterId: ch.id,
      levelName: ch.level_name,
      topicTitle: ch.title,
      topicName: ch.topic,
      summary: ch.summary,
      existingNoteId: existing?.id || null,
      existingStatus: existing?.status || null,
      sourceType: existing?.source_type || null,
      lessonFormat: existing?.lesson_format || null,
      verificationReport: existing?.verification_report || null
    });
  }

  for (const apt of aptitudeRes.rows) {
    const topicKey = `aptitude:${slugify(apt.topic)}`;
    const existing = savedByKey.get(topicKey) || null;
    topics.push({
      topicKey,
      sectionType: 'aptitude',
      domainId: null,
      domainSlug: 'aptitude',
      domainName: 'Engineering Maths Aptitude',
      chapterId: null,
      levelName: 'Aptitude',
      topicTitle: apt.topic,
      topicName: apt.topic,
      summary: `Engineering Maths Aptitude topic (${apt.question_count} bank questions).`,
      samplePrompts: Array.isArray(apt.sample_prompts) ? apt.sample_prompts.slice(0, 3) : [],
      existingNoteId: existing?.id || null,
      existingStatus: existing?.status || null,
      sourceType: existing?.source_type || null,
      lessonFormat: existing?.lesson_format || null,
      verificationReport: existing?.verification_report || null
    });
  }

  const sectionsWithoutTopics = [];
  for (const dom of domainsRes.rows) {
    if ((chapterCountByDomain.get(dom.id) || 0) === 0) {
      sectionsWithoutTopics.push({
        sectionType: dom.category === 'core_subject' ? 'core_subject' : 'domain',
        domainId: dom.id,
        slug: dom.slug,
        name: dom.name,
        reason: 'No chapters/topics seeded yet.'
      });
    }
  }
  if (aptitudeRes.rows.length === 0) {
    sectionsWithoutTopics.push({
      sectionType: 'aptitude',
      domainId: null,
      slug: 'aptitude',
      name: 'Engineering Maths Aptitude',
      reason: 'No aptitude questions/topics seeded yet.'
    });
  }

  const savedCount = topics.filter((t) => Boolean(t.existingNoteId)).length;
  return {
    topics,
    sectionsWithoutTopics,
    summary: {
      totalTopics: topics.length,
      savedNotesCount: savedCount,
      pendingTopicsCount: topics.length - savedCount,
      draftCount: topics.filter((t) => t.existingStatus === 'draft').length,
      approvedCount: topics.filter((t) => t.existingStatus === 'approved').length,
      rejectedCount: topics.filter((t) => t.existingStatus === 'rejected').length,
      emptySectionsCount: sectionsWithoutTopics.length
    }
  };
}

export function buildStudyNotePrompt(topic) {
  const isAptitude = topic.sectionType === 'aptitude';
  const isCoreSubject = topic.sectionType === 'core_subject';
  const systemInstruction = [
    'You are an engineering educator writing original, comprehensive full-lesson study notes for undergraduate engineering students on SkillnaviX.',
    'Write 100% original explanations and examples. NEVER copy, paraphrase closely, or scrape GeeksforGeeks, W3Schools, Sanfoundry, or any external site.',
    'Use simple, clear English and clean Markdown headings so a Table of Contents can be built automatically.',
    'For every core concept in the topic, include ALL 10 sections using ### subheadings under numbered ## concept headings:',
    '1. ### Definition (in simple English)',
    '2. ### Detailed Theory: What, Why & How It Works (step-by-step explanation' +
      (isCoreSubject
        ? ', with ASCII diagrams in ```diagram fences and Markdown comparison tables'
        : ', with diagrams or comparison tables where helpful') +
      ')',
    '3. ### Real-Life Example',
    isAptitude
      ? '4. ### Formulas & Shortcuts (core mathematical formulas AND fast exam shortcuts)'
      : '4. ### Syntax (clean, minimal syntax template in fenced code block)',
    isAptitude
      ? '5. ### Solved Problems (2 to 3 solved aptitude problems with verified final answers)'
      : '5. ### Sample Program & Output (complete runnable code block followed by **Output:** and an exact ```output block; avoid input() so examples run non-interactively)',
    '6. ### Line-by-Line Explanation',
    '7. ### Key Points to Remember',
    '8. ### Common Mistakes',
    isAptitude
      ? '9. ### Exam & Interview Questions (conceptual Q&A with concise answers)'
      : '9. ### Interview Questions & Answers (2 to 3 interview/exam questions with concise answers)',
    '10. ### Practice Problems (at least 2 problems per concept, each with collapsible <details><summary>Show Hint</summary>...</details> and <details><summary>Show Solution</summary>...</details> blocks)'
  ].join('\n');

  const userLines = [
    `Generate an original full-lesson SkillnaviX study note for:`,
    `- Section: ${topic.domainName} (${topic.sectionType})`,
    `- Level: ${topic.levelName || 'Core'}`,
    `- Topic Title: ${topic.topicTitle}`,
    topic.topicName && topic.topicName !== topic.topicTitle ? `- Focus Topic: ${topic.topicName}` : '',
    topic.summary ? `- Curriculum Summary: ${topic.summary}` : '',
    Array.isArray(topic.samplePrompts) && topic.samplePrompts.length > 0
      ? `- Representative exam scope (do not copy verbatim; write fresh original problems): ${topic.samplePrompts.join(' | ')}`
      : '',
    `Start the document with "# ${topic.topicTitle}" followed by structured ## concept sections containing all 10 ### subsections.`
  ].filter(Boolean);

  return {
    systemInstruction,
    userPrompt: userLines.join('\n')
  };
}

/**
 * Calls Google's official Gemini API (REST v1beta with x-goog-api-key header, per current Google docs).
 * Automatically waits and retries on HTTP 429 / 503 rate-limit responses.
 */
export async function callGeminiForStudyNote(
  topic,
  { fetchImpl = fetch, sleepImpl = defaultSleep, maxRetries = 4, baseBackoffMs = 4000 } = {}
) {
  const apiKey = (
    process.env.NODE_ENV === 'test'
      ? process.env.GEMINI_API_KEY || ''
      : process.env.GEMINI_API_KEY || config.geminiApiKey || ''
  ).trim();
  if (!apiKey) {
    const err = new Error(
      'GEMINI_API_KEY is not configured in server/.env. Set GEMINI_API_KEY on the server before generating notes.'
    );
    err.status = 503;
    err.code = 'GEMINI_API_KEY_MISSING';
    throw err;
  }

  const model = (process.env.GEMINI_MODEL || config.geminiModel || 'gemini-2.5-flash').trim();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const { systemInstruction, userPrompt } = buildStudyNotePrompt(topic);

  let lastError = null;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 35000);
    try {
      const res = await fetchImpl(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        signal: controller.signal,
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: systemInstruction }]
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: userPrompt }]
            }
          ],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 3200
          }
        })
      });

      if (res.status === 429 || res.status === 503) {
        if (attempt < maxRetries) {
          const retryAfterSec = Number(res.headers?.get?.('retry-after') || 0);
          const waitMs =
            retryAfterSec > 0
              ? retryAfterSec * 1000
              : Math.min(60000, baseBackoffMs * 2 ** attempt);
          await sleepImpl(waitMs);
          continue;
        }
        const err = new Error('Gemini API rate limit reached. Re-run later to resume automatically.');
        err.status = 429;
        err.code = 'GEMINI_RATE_LIMITED';
        throw err;
      }

      if (!res.ok) {
        const err = new Error(`Gemini API request failed (HTTP ${res.status}).`);
        err.status = 502;
        err.code = 'GEMINI_UPSTREAM_ERROR';
        throw err;
      }

      const data = await res.json();
      const text = (data?.candidates?.[0]?.content?.parts || [])
        .map((p) => p.text || '')
        .join('')
        .trim();

      if (!text) {
        const err = new Error('Gemini API returned an empty study note.');
        err.status = 502;
        err.code = 'GEMINI_EMPTY_RESPONSE';
        throw err;
      }

      return {
        modelName: model,
        contentMarkdown: text
      };
    } catch (err) {
      lastError = err;
      if (err.code === 'GEMINI_RATE_LIMITED' || err.code === 'GEMINI_API_KEY_MISSING') {
        throw err;
      }
      if (attempt < maxRetries && (err.name === 'AbortError' || !err.status)) {
        await sleepImpl(Math.min(30000, baseBackoffMs * 2 ** attempt));
        continue;
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError || new Error('Gemini API failed after retries.');
}

function extractCodeBlocksWithContext(markdown) {
  const text = String(markdown || '');
  const blocks = [];
  const regex = /```([a-zA-Z0-9_-]*)\r?\n((?:(?!```)[\s\S])*?)```/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    const startIdx = match.index;
    const endIdx = regex.lastIndex;
    const before = text.slice(0, startIdx);
    const headings = before.match(/^#{2,3}\s+[^\r\n]+/gm) || [];
    const lastHeading = headings.length > 0 ? headings[headings.length - 1] : '';
    const isSyntaxTemplate = /^#{2,3}\s+syntax\b/i.test(lastHeading);

    // Check if immediately followed by **Output:** ```output ... ```
    const after = text.slice(endIdx);
    const outputMatch = after.match(/^\s*\*\*Output:\*\*\s*```(?:output|text)\r?\n((?:(?!```)[\s\S])*?)```/);
    const expectedOutput = outputMatch ? outputMatch[1].replace(/\r\n/g, '\n').trim() : null;

    blocks.push({
      language: (match[1] || '').toLowerCase(),
      code: match[2].trim(),
      isSyntaxTemplate,
      expectedOutput
    });
  }
  return blocks;
}

function countPracticeProblems(markdown, isFullLesson) {
  const text = String(markdown || '');
  if (isFullLesson) {
    const problemMatches = text.match(/^\*\*Problem\s+\d+:/gm) || [];
    const numberedInPractice = countNumberedPracticeItems(text);
    return Math.max(problemMatches.length, numberedInPractice);
  }
  return countNumberedPracticeItems(text);
}

function countNumberedPracticeItems(markdown) {
  const lines = String(markdown || '').split(/\r?\n/);
  let inPractice = false;
  let count = 0;
  for (const line of lines) {
    if (/^#{2,3}\s+practice\b/i.test(line)) {
      inPractice = true;
      continue;
    }
    if (inPractice && /^#{2,3}\s+/.test(line)) {
      inPractice = false;
      continue;
    }
    if (inPractice && /^\s*\d+\.\s+\S+/.test(line)) {
      count += 1;
    }
  }
  return count;
}

function runPythonVerification(code, { syntaxOnly = false, expectedOutput = null } = {}) {
  const pyBin = detectPythonBinary();
  if (!pyBin) {
    return { executed: false, ok: true, mode: 'skipped_no_python', stdout: '' };
  }

  // Interactive snippets with input() or Syntax template blocks are syntax-compiled safely
  if (syntaxOnly || /\binput\s*\(/.test(code)) {
    try {
      execFileSync(
        pyBin,
        ['-I', '-c', 'import sys; compile(sys.stdin.read(), "<study_note>", "exec")'],
        { input: code, timeout: 3000, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }
      );
      return { executed: true, ok: true, mode: 'syntax_checked', stdout: '' };
    } catch (err) {
      return {
        executed: true,
        ok: false,
        mode: 'syntax_checked',
        error: String(err.stderr || err.message).slice(0, 240)
      };
    }
  }

  try {
    const stdout = execFileSync(pyBin, ['-I', '-c', code], {
      timeout: 3000,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe']
    })
      .replace(/\r\n/g, '\n')
      .trim();

    if (expectedOutput !== null && stdout !== expectedOutput) {
      return {
        executed: true,
        ok: false,
        mode: 'output_mismatch',
        stdout: stdout.slice(0, 300),
        expectedOutput: expectedOutput.slice(0, 300),
        error: 'Actual Python output did not match documented Output block.'
      };
    }

    return {
      executed: true,
      ok: true,
      mode: expectedOutput !== null ? 'executed_and_matched' : 'executed',
      stdout: stdout.slice(0, 300)
    };
  } catch (err) {
    return {
      executed: true,
      ok: false,
      mode: 'executed',
      error: String(err.stderr || err.message).slice(0, 240)
    };
  }
}

/**
 * Verifies full-lesson (10-section) or legacy (9-section) structure, practice problems,
 * runnable Python code blocks (including exact output matching), and aptitude formulas/shortcuts.
 */
export function verifyStudyNote(markdown, { sectionType = 'domain' } = {}) {
  const text = String(markdown || '');
  const isFullLesson = /^#{2,3}\s+definition\b/im.test(text);
  const required = isFullLesson ? REQUIRED_SECTIONS_FULL_LESSON : REQUIRED_SECTIONS_LEGACY;
  const missingSections = required.filter((s) => !s.pattern.test(text)).map((s) => s.label);
  const practiceCount = countPracticeProblems(text, isFullLesson);
  const minPractice = isFullLesson ? 2 : 5;
  const hasHintsAndSolutions = isFullLesson
    ? /<details>[\s\S]*?<summary>[^<]*hint[^<]*<\/summary>/i.test(text) &&
      /<details>[\s\S]*?<summary>[^<]*solution[^<]*<\/summary>/i.test(text)
    : true;

  const codeBlocks = extractCodeBlocksWithContext(text);
  const pythonBlocks = codeBlocks.filter((b) => b.language === 'python' || b.language === 'py');
  const codeResults = pythonBlocks.map((block, index) => ({
    index: index + 1,
    language: 'python',
    ...runPythonVerification(block.code, {
      syntaxOnly: block.isSyntaxTemplate,
      expectedOutput: block.expectedOutput
    })
  }));

  const codeBlocksPassed = codeResults.filter((r) => r.ok).length;
  const allCodeOk = codeResults.every((r) => r.ok);

  let aptitudeChecks = null;
  let aptitudeOk = true;
  if (sectionType === 'aptitude') {
    const hasFormulas = /\bformula|=/i.test(text);
    const hasShortcuts = /\bshortcut|trick|quick/i.test(text);
    const hasSolvedProblems = (text.match(/=/g) || []).length >= 2;
    aptitudeOk = hasFormulas && hasShortcuts && hasSolvedProblems;
    aptitudeChecks = {
      hasFormulas,
      hasShortcuts,
      hasSolvedProblems
    };
  }

  const passed =
    missingSections.length === 0 &&
    practiceCount >= minPractice &&
    hasHintsAndSolutions &&
    allCodeOk &&
    aptitudeOk;

  return {
    passed,
    lessonFormat: isFullLesson ? 'full_lesson' : 'legacy',
    missingSections,
    practiceCount,
    hasHintsAndSolutions,
    codeBlocksChecked: codeResults.length,
    codeBlocksPassed,
    codeResults,
    aptitudeChecks
  };
}

/**
 * Generates and saves a single study note as 'draft'.
 * Skips already-saved notes unless force=true.
 */
export async function generateAndSaveNoteForTopic(
  topic,
  { force = false, fetchImpl = fetch, sleepImpl = defaultSleep } = {}
) {
  if (!force) {
    const existing = await query('SELECT * FROM study_notes WHERE topic_key = $1 LIMIT 1', [
      topic.topicKey
    ]);
    if (existing.rows.length > 0) {
      return { skipped: true, note: formatStudyNoteRow(existing.rows[0]) };
    }
  }

  const generated = await callGeminiForStudyNote(topic, { fetchImpl, sleepImpl });
  const verification = verifyStudyNote(generated.contentMarkdown, {
    sectionType: topic.sectionType
  });

  const saved = await query(
    `INSERT INTO study_notes (
       section_type, domain_id, chapter_id, topic_key, topic_title,
       status, content_markdown, verification_report, model_name,
       source_type, lesson_format, is_original, updated_at
     )
     VALUES ($1, $2, $3, $4, $5, 'draft', $6, $7::jsonb, $8, 'ai', $9, TRUE, NOW())
     ON CONFLICT (topic_key) DO UPDATE SET
       topic_title = EXCLUDED.topic_title,
       status = 'draft',
       content_markdown = EXCLUDED.content_markdown,
       verification_report = EXCLUDED.verification_report,
       model_name = EXCLUDED.model_name,
       source_type = 'ai',
       lesson_format = EXCLUDED.lesson_format,
       reviewed_by = NULL,
       reviewed_at = NULL,
       updated_at = NOW()
     RETURNING *`,
    [
      topic.sectionType,
      topic.domainId || null,
      topic.chapterId || null,
      topic.topicKey,
      topic.topicTitle,
      generated.contentMarkdown,
      JSON.stringify(verification),
      generated.modelName,
      verification.lessonFormat || 'full_lesson'
    ]
  );

  return { skipped: false, note: formatStudyNoteRow(saved.rows[0]) };
}

/**
 * Resumable batch generator across all topics in every domain, core subject, and aptitude section.
 */
export async function generateAllPendingStudyNotes({
  limit = null,
  delayMs = 1500,
  force = false,
  topicKeyFilter = null,
  fetchImpl = fetch,
  sleepImpl = defaultSleep,
  onProgress = null
} = {}) {
  const inventory = await getStudyNoteTopicInventory();
  const targets = topicKeyFilter
    ? inventory.topics.filter((t) => t.topicKey === topicKeyFilter)
    : inventory.topics;

  let generatedCount = 0;
  let skippedCount = 0;
  const failures = [];
  const generatedNotes = [];

  for (const topic of targets) {
    if (limit !== null && generatedCount >= limit) break;

    if (!force && topic.existingNoteId) {
      skippedCount += 1;
      onProgress?.({ event: 'skipped', topic });
      continue;
    }

    onProgress?.({ event: 'generating', topic });
    try {
      const res = await generateAndSaveNoteForTopic(topic, { force, fetchImpl, sleepImpl });
      if (res.skipped) {
        skippedCount += 1;
      } else {
        generatedCount += 1;
        generatedNotes.push(res.note);
        onProgress?.({ event: 'saved', topic, note: res.note });
        if (delayMs > 0) {
          await sleepImpl(delayMs);
        }
      }
    } catch (err) {
      failures.push({ topicKey: topic.topicKey, topicTitle: topic.topicTitle, error: err.message });
      onProgress?.({ event: 'failed', topic, error: err.message });
      if (err.code === 'GEMINI_API_KEY_MISSING' || err.code === 'GEMINI_RATE_LIMITED') {
        break;
      }
    }
  }

  return {
    totalTopics: targets.length,
    generatedCount,
    skippedCount,
    failedCount: failures.length,
    failures,
    generatedNotes,
    sectionsWithoutTopics: inventory.sectionsWithoutTopics
  };
}

export function formatStudyNoteRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    sectionType: row.section_type,
    domainId: row.domain_id,
    domainName: row.domain_name || null,
    chapterId: row.chapter_id,
    topicKey: row.topic_key,
    topicTitle: row.topic_title,
    status: row.status,
    contentMarkdown: row.content_markdown,
    verificationReport: row.verification_report || {},
    modelName: row.model_name,
    sourceType: row.source_type || (row.model_name === 'handwritten' ? 'handwritten' : 'ai'),
    lessonFormat: row.lesson_format || 'full_lesson',
    isOriginal: Boolean(row.is_original),
    reviewedBy: row.reviewed_by,
    reviewerName: row.reviewer_name || null,
    reviewedAt: row.reviewed_at,
    reviewNotes: row.review_notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

// --- Student-Safe Queries (ONLY status = 'approved' is EVER returned to students!) ---

export async function getApprovedStudyNoteForChapter(chapterId) {
  const res = await query(
    `SELECT sn.*, d.name AS domain_name
     FROM study_notes sn
     LEFT JOIN domains d ON d.id = sn.domain_id
     WHERE sn.chapter_id = $1 AND sn.status = 'approved'
     LIMIT 1`,
    [chapterId]
  );
  return res.rows.length > 0 ? formatStudyNoteRow(res.rows[0]) : null;
}

export async function listApprovedAptitudeStudyNotes() {
  const res = await query(
    `SELECT sn.*
     FROM study_notes sn
     WHERE sn.section_type = 'aptitude' AND sn.status = 'approved'
     ORDER BY sn.id ASC`
  );
  return res.rows.map(formatStudyNoteRow);
}

// --- Reviewer Queries & Actions (Mentor / TPO / Admin only) ---

export async function listStudyNotesForReview({ status = null, sectionType = null } = {}) {
  const conditions = [];
  const params = [];
  let idx = 1;

  if (status && ['draft', 'approved', 'rejected'].includes(status)) {
    conditions.push(`sn.status = $${idx++}`);
    params.push(status);
  }
  if (sectionType && ['domain', 'core_subject', 'aptitude'].includes(sectionType)) {
    conditions.push(`sn.section_type = $${idx++}`);
    params.push(sectionType);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const res = await query(
    `SELECT sn.*, d.name AS domain_name, u.name AS reviewer_name
     FROM study_notes sn
     LEFT JOIN domains d ON d.id = sn.domain_id
     LEFT JOIN users u ON u.id = sn.reviewed_by
     ${whereClause}
     ORDER BY
       CASE sn.status WHEN 'draft' THEN 0 WHEN 'rejected' THEN 1 ELSE 2 END,
       sn.updated_at DESC,
       sn.id ASC`,
    params
  );
  return res.rows.map(formatStudyNoteRow);
}

export async function reviewStudyNote(
  noteId,
  reviewerId,
  { status, reviewNotes = '', contentMarkdown = null }
) {
  const existing = await query('SELECT * FROM study_notes WHERE id = $1', [noteId]);
  if (existing.rows.length === 0) return null;

  const row = existing.rows[0];
  const nextMarkdown =
    typeof contentMarkdown === 'string' && contentMarkdown.trim().length > 0
      ? contentMarkdown.trim()
      : row.content_markdown;
  const verification =
    nextMarkdown !== row.content_markdown
      ? verifyStudyNote(nextMarkdown, { sectionType: row.section_type })
      : row.verification_report;

  const upd = await query(
    `UPDATE study_notes
     SET status = $1,
         content_markdown = $2,
         verification_report = $3::jsonb,
         reviewed_by = $4,
         reviewed_at = NOW(),
         review_notes = $5,
         updated_at = NOW()
     WHERE id = $6
     RETURNING *`,
    [status, nextMarkdown, JSON.stringify(verification), reviewerId, reviewNotes, noteId]
  );

  return formatStudyNoteRow(upd.rows[0]);
}
