import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.DB_DRIVER = 'pglite';
process.env.PGLITE_MEMORY = 'true';
process.env.AI_MODE = 'mock';

import { closeDb, query } from '../src/db/index.js';
import { seedDatabase } from '../src/db/seed.js';
import { createApp } from '../src/app.js';
import { getTopicYoutubeVideos } from '../src/services/youtubeService.js';
import {
  generateAndSaveAptitudeQuestions,
  validateAptitudeQuestion
} from '../src/services/aptitudeAiService.js';

let app;
let studentToken;

describe('YouTube Data API v3 Caching & Gemini Timed Aptitude Tests', () => {
  before(async () => {
    await seedDatabase({ reset: true });
    app = createApp({
      rateLimitOverrides: {
        loginMax: 100,
        otpMax: 100,
        aiMax: 100,
        chatMax: 100,
        generalMax: 500
      }
    });

    const signin = await request(app).post('/api/auth/signin').send({
      identifier: 'aarav.sample@skillnavix.local',
      password: 'Student@Sample1'
    });
    assert.equal(signin.status, 200);
    studentToken = signin.body.token;
  });

  after(async () => {
    await closeDb();
  });

  it('fetches >=3 real YouTube Data API v3 videos in chosen language, caches them in DB, and handles quota limits cleanly', async () => {
    const prevKey = process.env.YOUTUBE_API_KEY;
    process.env.YOUTUBE_API_KEY = 'test-youtube-secret-key';

    const fetchedUrls = [];
    const mockFetch = async (url) => {
      fetchedUrls.push(url);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          items: [
            {
              id: { videoId: 'AbCdEfGhIj1' },
              snippet: {
                title: 'Pointers in C Explained in Hindi',
                channelTitle: 'Code Academy Hindi',
                thumbnails: { medium: { url: 'https://i.ytimg.com/vi/AbCdEfGhIj1/mqdefault.jpg' } },
                publishedAt: '2025-01-10T10:00:00Z'
              }
            },
            {
              id: { videoId: 'AbCdEfGhIj2' },
              snippet: {
                title: 'C Pointers Full Tutorial Hindi',
                channelTitle: 'CS Pathshala',
                thumbnails: { medium: { url: 'https://i.ytimg.com/vi/AbCdEfGhIj2/mqdefault.jpg' } },
                publishedAt: '2025-02-12T10:00:00Z'
              }
            },
            {
              id: { videoId: 'AbCdEfGhIj3' },
              snippet: {
                title: 'Memory & Pointers in C',
                channelTitle: 'Engineering Hindi',
                thumbnails: { medium: { url: 'https://i.ytimg.com/vi/AbCdEfGhIj3/mqdefault.jpg' } },
                publishedAt: '2025-03-14T10:00:00Z'
              }
            }
          ]
        })
      };
    };

    try {
      // 1. Live fetch in Hindi -> saves to topic_youtube_videos
      const first = await getTopicYoutubeVideos({
        topicKey: 'test:c-pointers',
        searchQuery: 'C Pointers & Dynamic Memory',
        language: 'hi',
        fetchImpl: mockFetch
      });

      assert.equal(first.apiUsed, true);
      assert.equal(first.fromCache, false);
      assert.equal(first.language, 'hi');
      assert.equal(first.videos.length, 3);
      assert.equal(fetchedUrls.length, 1);
      assert.ok(fetchedUrls[0].includes('relevanceLanguage=hi'));
      assert.equal(first.videos[0].url, 'https://www.youtube.com/watch?v=AbCdEfGhIj1');

      // 2. Second call MUST come from PostgreSQL cache without calling fetch again
      const second = await getTopicYoutubeVideos({
        topicKey: 'test:c-pointers',
        searchQuery: 'C Pointers & Dynamic Memory',
        language: 'hi',
        fetchImpl: async () => {
          throw new Error('Should not call YouTube API when cached!');
        }
      });

      assert.equal(second.fromCache, true);
      assert.equal(second.apiUsed, false);
      assert.equal(second.videos.length, 3);
      assert.equal(second.videos[0].videoId, 'AbCdEfGhIj1');

      // 3. Quota limit (HTTP 403 quotaExceeded) returns clear notice + saved content and never leaks API key
      const quotaRes = await getTopicYoutubeVideos({
        topicKey: 'test:c-pointers',
        searchQuery: 'C Pointers & Dynamic Memory',
        language: 'kn',
        fetchImpl: async () => ({
          ok: false,
          status: 403,
          json: async () => ({
            error: {
              message: 'The request cannot be completed because you have exceeded your quota.',
              errors: [{ reason: 'quotaExceeded' }]
            }
          })
        })
      });

      assert.equal(quotaRes.quotaLimited, true);
      assert.match(quotaRes.notice, /quota/i);
      assert.equal(JSON.stringify(quotaRes).includes('test-youtube-secret-key'), false);
      assert.equal(quotaRes.videos.length, 3);
    } finally {
      if (prevKey === undefined) delete process.env.YOUTUBE_API_KEY;
      else process.env.YOUTUBE_API_KEY = prevKey;
    }
  });

  it('serves chapter videos via GET /api/chapters/:chapterId/videos with saved fallback when key is unset', async () => {
    const chRes = await query(`SELECT id FROM chapters WHERE topic = 'Python Fundamentals' LIMIT 1`);
    assert.equal(chRes.rows.length, 1);
    const chapterId = chRes.rows[0].id;

    const res = await request(app)
      .get(`/api/chapters/${chapterId}/videos?lang=en`)
      .set('Authorization', `Bearer ${studentToken}`);

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.videos));
    assert.ok(res.body.videos.length >= 3);
    assert.ok(Array.isArray(res.body.supportedLanguages));
    assert.equal(res.body.language, 'en');
  });

  it('validates Gemini aptitude questions, rejects contradictory answers, saves valid ones to DB, and handles 429 limits', async () => {
    // Direct validator tests
    const good = validateAptitudeQuestion({
      topic: 'Probability',
      prompt: 'A fair die is rolled once. What is the probability of rolling a number greater than 4?',
      options: ['1/6', '1/3', '1/2', '2/3'],
      correctOptionIndex: 1,
      explanation: 'Numbers greater than 4 are {5, 6}, which is 2 out of 6 outcomes, so the answer is 1/3.'
    });
    assert.equal(good.valid, true);

    const contradictory = validateAptitudeQuestion({
      topic: 'Probability',
      prompt: 'What is 6 + 6 in standard base-10 arithmetic?',
      options: ['10', '12', '14', '16'],
      correctOptionIndex: 0,
      explanation: 'Adding 6 and 6 gives 12, so the answer is 12.'
    });
    assert.equal(contradictory.valid, false);
    assert.match(contradictory.reason, /contradicts/i);

    const dupOptions = validateAptitudeQuestion({
      topic: 'Matrices',
      prompt: 'What is the trace of a 3x3 identity matrix?',
      options: ['3', '3', '1', '0'],
      correctOptionIndex: 0,
      explanation: 'The sum of diagonal entries is 1 + 1 + 1 = 3.'
    });
    assert.equal(dupOptions.valid, false);

    // Service test with mock Gemini response (1 valid + 1 invalid)
    const prevKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = 'test-gemini-apt-key';
    try {
      const gen = await generateAndSaveAptitudeQuestions({
        topics: ['Linear Algebra', 'Probability'],
        count: 2,
        fetchImpl: async () => ({
          ok: true,
          status: 200,
          json: async () => ({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        questions: [
                          {
                            topic: 'Linear Algebra',
                            prompt: 'What is the determinant of the 2x2 matrix [[5, 2], [3, 4]]?',
                            options: ['14', '20', '26', '8'],
                            correctOptionIndex: 0,
                            explanation: 'det = 5*4 - 2*3 = 20 - 6 = 14.'
                          },
                          {
                            topic: 'Probability',
                            prompt: 'Broken question with only 2 options?',
                            options: ['1/2', '1/4'],
                            correctOptionIndex: 0,
                            explanation: 'Invalid because fewer than 4 options.'
                          }
                        ]
                      })
                    }
                  ]
                }
              }
            ]
          })
        })
      });

      assert.equal(gen.generatedCount, 1);
      assert.equal(gen.rejectedCount, 1);
      assert.equal(gen.fallbackUsed, false);

      const savedRow = await query(
        `SELECT source, is_verified, correct_option_index FROM questions WHERE id = $1`,
        [gen.savedQuestions[0].id]
      );
      assert.equal(savedRow.rows[0].source, 'gemini');
      assert.equal(savedRow.rows[0].is_verified, true);
      assert.equal(savedRow.rows[0].correct_option_index, 0);

      // Rate limit (HTTP 429) must return clear notice and fallbackUsed = true without leaking key
      const limited = await generateAndSaveAptitudeQuestions({
        count: 5,
        fetchImpl: async () => ({ ok: false, status: 429 })
      });
      assert.equal(limited.rateLimited, true);
      assert.equal(limited.fallbackUsed, true);
      assert.match(limited.notice, /rate limit/i);
      assert.equal(JSON.stringify(limited).includes('test-gemini-apt-key'), false);
    } finally {
      if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
      else process.env.GEMINI_API_KEY = prevKey;
    }
  });

  it('starts a timed AI aptitude test, falls back cleanly when key is unset, scores on the server, and returns explanations', async () => {
    const startRes = await request(app)
      .post('/api/tests/aptitude/ai-start')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ count: 5, timeLimitSeconds: 600 });

    assert.equal(startRes.status, 201);
    assert.equal(startRes.body.attempt.testType, 'aptitude');
    assert.equal(startRes.body.attempt.timeLimitSeconds, 600);
    assert.ok(startRes.body.attempt.expiresAt);
    assert.equal(startRes.body.questions.length, 5);
    assert.equal(startRes.body.aiGeneration.fallbackUsed, true);
    assert.ok(startRes.body.aiGeneration.notice);
    // Must NEVER expose correct_option_index to client during active test
    assert.equal('correct_option_index' in startRes.body.questions[0], false);
    assert.equal('correctOptionIndex' in startRes.body.questions[0], false);

    // Look up actual answers in DB to verify server-side scoring + explanations on submit
    const qIds = startRes.body.questions.map((q) => q.id);
    const keyRows = await query(
      `SELECT id, correct_option_index FROM questions WHERE id = ANY($1::int[])`,
      [qIds]
    );
    const answers = {};
    for (const r of keyRows.rows) {
      answers[String(r.id)] = r.correct_option_index;
    }

    const submitRes = await request(app)
      .post(`/api/tests/${startRes.body.attempt.id}/submit`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ answers });

    assert.equal(submitRes.status, 200);
    assert.equal(submitRes.body.attempt.scorePercentage, 100);
    assert.equal(submitRes.body.attempt.passed, true);
    assert.equal(submitRes.body.breakdown.length, 5);
    for (const item of submitRes.body.breakdown) {
      assert.equal(item.isCorrect, true);
      assert.ok(item.explanation && item.explanation.length > 5);
    }
  });
});
