import { config } from '../config.js';
import { query } from '../db/index.js';

const DEFAULT_APTITUDE_TOPICS = [
  'Linear Algebra',
  'Probability',
  'Calculus',
  'Discrete Mathematics',
  'Combinatorics',
  'Number Theory',
  'Series & Sequences',
  'Logarithms',
  'Matrices',
  'Vectors'
];

/**
 * Validates that a Gemini-generated aptitude MCQ is structurally sound,
 * has 4 distinct options, a valid answer index 0..3, and a non-contradictory explanation.
 */
export function validateAptitudeQuestion(raw) {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, reason: 'Question must be an object.' };
  }

  const topic = String(raw.topic || 'Engineering Maths').trim().slice(0, 120);
  const prompt = String(raw.prompt || '').trim();
  const explanation = String(raw.explanation || '').trim();
  const options = Array.isArray(raw.options)
    ? raw.options.map((o) => String(o ?? '').trim()).filter(Boolean)
    : [];
  const correctOptionIndex = Number(raw.correctOptionIndex);

  if (prompt.length < 12 || prompt.length > 600) {
    return { valid: false, reason: 'Prompt length out of bounds.' };
  }
  if (options.length !== 4) {
    return { valid: false, reason: 'Must have exactly 4 non-empty options.' };
  }
  const uniqueOpts = new Set(options.map((o) => o.toLowerCase()));
  if (uniqueOpts.size !== 4) {
    return { valid: false, reason: 'Options must be 4 distinct choices.' };
  }
  if (!Number.isInteger(correctOptionIndex) || correctOptionIndex < 0 || correctOptionIndex > 3) {
    return { valid: false, reason: 'correctOptionIndex must be an integer 0..3.' };
  }
  if (explanation.length < 10 || explanation.length > 800) {
    return { valid: false, reason: 'Explanation must be clear and concise.' };
  }

  // Consistency check: if explanation ends with an explicit "answer is <X>" and <X> matches a DIFFERENT option, reject
  const explicitMatch = explanation.match(/(?:answer|result)\s+is\s+([A-Za-z0-9./-]+)\b/i);
  if (explicitMatch) {
    const stated = explicitMatch[1].toLowerCase();
    const chosen = options[correctOptionIndex].toLowerCase();
    const matchesChosen = chosen.includes(stated);
    const matchesOther = options.some(
      (opt, idx) => idx !== correctOptionIndex && opt.toLowerCase() === stated
    );
    if (!matchesChosen && matchesOther) {
      return {
        valid: false,
        reason: 'Explanation contradicts correctOptionIndex.'
      };
    }
  }

  return {
    valid: true,
    question: {
      topic,
      prompt,
      options,
      correctOptionIndex,
      explanation
    }
  };
}

function parseJsonQuestions(text) {
  const cleaned = String(text || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const parsed = JSON.parse(cleaned);
  if (Array.isArray(parsed)) return parsed;
  if (Array.isArray(parsed?.questions)) return parsed.questions;
  return [];
}

/**
 * Generates original Engineering Maths Aptitude MCQs via Gemini API on the server,
 * validates every question & answer before saving into PostgreSQL (`questions`),
 * and gracefully reports API limits while allowing fallback to saved questions.
 */
export async function generateAndSaveAptitudeQuestions({
  topics = DEFAULT_APTITUDE_TOPICS,
  count = 6,
  fetchImpl = fetch
} = {}) {
  const safeCount = Math.max(1, Math.min(12, Number(count) || 6));
  const targetTopics =
    Array.isArray(topics) && topics.length > 0 ? topics.slice(0, 8) : DEFAULT_APTITUDE_TOPICS.slice(0, 6);

  const apiKey = (
    process.env.NODE_ENV === 'test'
      ? process.env.GEMINI_API_KEY || ''
      : process.env.GEMINI_API_KEY || config.geminiApiKey || ''
  ).trim();

  if (!apiKey) {
    return {
      generatedCount: 0,
      savedQuestions: [],
      rejectedCount: 0,
      rateLimited: false,
      fallbackUsed: true,
      notice:
        'Gemini API key is not configured on the server. Using saved verified aptitude questions.'
    };
  }

  const model = (process.env.GEMINI_MODEL || config.geminiModel || 'gemini-2.5-flash').trim();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const systemInstruction = [
    'You are an Engineering Mathematics exam author for SkillnaviX.',
    'Generate 100% original placement-style multiple-choice aptitude questions with exact, double-checked arithmetic.',
    'Return ONLY valid JSON matching: { "questions": [ { "topic": string, "prompt": string, "options": [string, string, string, string], "correctOptionIndex": 0|1|2|3, "explanation": string } ] }.',
    'Every question must have 4 distinct options, exactly one unambiguous mathematically verified correct answer, and a concise step-by-step explanation.'
  ].join(' ');

  const userPrompt = `Create ${safeCount} original engineering aptitude MCQs across these topics: ${targetTopics.join(', ')}. Double-check every calculation so options[correctOptionIndex] matches your explanation exactly.`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);

  try {
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      signal: controller.signal,
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
          maxOutputTokens: 2500
        }
      })
    });

    if (res.status === 429 || res.status === 503) {
      return {
        generatedCount: 0,
        savedQuestions: [],
        rejectedCount: 0,
        rateLimited: true,
        fallbackUsed: true,
        notice:
          'Gemini API rate limit reached. Starting your test with saved verified aptitude questions instead.'
      };
    }

    if (!res.ok) {
      return {
        generatedCount: 0,
        savedQuestions: [],
        rejectedCount: 0,
        rateLimited: false,
        fallbackUsed: true,
        notice: `Gemini API returned HTTP ${res.status}. Starting your test with saved verified aptitude questions instead.`
      };
    }

    const data = await res.json();
    const rawText = (data?.candidates?.[0]?.content?.parts || [])
      .map((p) => p.text || '')
      .join('')
      .trim();

    let rawList = [];
    try {
      rawList = parseJsonQuestions(rawText);
    } catch {
      return {
        generatedCount: 0,
        savedQuestions: [],
        rejectedCount: 0,
        rateLimited: false,
        fallbackUsed: true,
        notice:
          'Gemini returned an unreadable format. Using saved verified aptitude questions instead.'
      };
    }

    const savedQuestions = [];
    let rejectedCount = 0;

    for (const item of rawList) {
      const checked = validateAptitudeQuestion(item);
      if (!checked.valid) {
        rejectedCount += 1;
        continue;
      }
      const q = checked.question;

      // Deduplicate by prompt so re-generations never duplicate questions
      const existing = await query(
        `SELECT id, topic, prompt, options
         FROM questions
         WHERE test_type = 'aptitude' AND LOWER(prompt) = LOWER($1)
         LIMIT 1`,
        [q.prompt]
      );
      if (existing.rows.length > 0) {
        savedQuestions.push(existing.rows[0]);
        continue;
      }

      const inserted = await query(
        `INSERT INTO questions (
           test_type, chapter_id, topic, prompt, options,
           correct_option_index, explanation, source, is_verified
         )
         VALUES ('aptitude', NULL, $1, $2, $3::jsonb, $4, $5, 'gemini', TRUE)
         RETURNING id, topic, prompt, options`,
        [q.topic, q.prompt, JSON.stringify(q.options), q.correctOptionIndex, q.explanation]
      );
      savedQuestions.push(inserted.rows[0]);
    }

    if (savedQuestions.length === 0) {
      return {
        generatedCount: 0,
        savedQuestions: [],
        rejectedCount,
        rateLimited: false,
        fallbackUsed: true,
        notice:
          'No generated aptitude questions passed answer validation. Using saved verified aptitude questions instead.'
      };
    }

    return {
      generatedCount: savedQuestions.length,
      savedQuestions,
      rejectedCount,
      rateLimited: false,
      fallbackUsed: false,
      notice: null
    };
  } catch {
    return {
      generatedCount: 0,
      savedQuestions: [],
      rejectedCount: 0,
      rateLimited: false,
      fallbackUsed: true,
      notice:
        'Could not reach Gemini API right now. Starting your test with saved verified aptitude questions instead.'
    };
  } finally {
    clearTimeout(timer);
  }
}
