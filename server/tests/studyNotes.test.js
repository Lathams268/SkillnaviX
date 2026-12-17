import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.DB_DRIVER = 'pglite';
process.env.PGLITE_MEMORY = 'true';
process.env.AI_MODE = 'mock';

import { closeDb } from '../src/db/index.js';
import { seedDatabase } from '../src/db/seed.js';
import { createApp } from '../src/app.js';
import {
  buildStudyNotePrompt,
  callGeminiForStudyNote,
  generateAllPendingStudyNotes,
  getStudyNoteTopicInventory,
  verifyStudyNote
} from '../src/services/studyNoteService.js';
import { PYTHON_FUNDAMENTALS_LESSON } from '../src/content/pythonFundamentalsLesson.js';

const VALID_PYTHON_NOTE = `# Python Introduction

## Introduction
Python is a high-level, general-purpose programming language known for short, readable syntax. It is widely used in backend services, data science, automation, and AI.

## Theory
- **High-level:** memory management is handled automatically.
- **Interpreted:** source files run directly without a manual compile step.
- **Dynamically typed:** variables take the type of the value assigned at runtime.
- **Indentation:** spaces define code blocks instead of curly braces.

## How it works
Source code (.py) -> compiled to bytecode -> executed by the Python Virtual Machine -> output.

## Syntax
\`\`\`python
name = input("Enter your name: ")
print("Hello,", name)
\`\`\`

## Examples
**1. Add two numbers**
\`\`\`python
a = 5
b = 3
print(a + b)  # 8
\`\`\`

**2. Even or odd**
\`\`\`python
n = 7
if n % 2 == 0:
    print("Even")
else:
    print("Odd")  # Odd
\`\`\`

## Common mistakes
- \`input()\` returns text; wrap with \`int()\` for whole numbers.
- Using \`=\` instead of \`==\` inside \`if\` conditions.
- Mixing tabs and spaces in indentation.

## Interview questions
**Is Python compiled or interpreted?** Both: CPython compiles source to bytecode and interprets that bytecode on the Python Virtual Machine.

**What is dynamic typing?** Types belong to values at runtime rather than fixed variable declarations.

## Practice
1. Print your name and engineering branch.
2. Compute the area of a rectangle.
3. Swap two numbers without a third variable.
4. Check whether a number is positive, negative, or zero.
5. Convert Celsius to Fahrenheit.

## Summary
Python is readable and dynamically typed. It compiles to bytecode and runs on a virtual machine.
`;

const VALID_APTITUDE_NOTE = `# Probability

## Introduction
Probability measures how likely an event is to occur on a scale from 0 to 1. It appears frequently in placement aptitude tests and engineering reliability analysis.

## Theory
- A **sample space (S)** is the set of all possible outcomes.
- An **event (E)** is a subset of outcomes from S.
- Complementary events satisfy P(E) + P(not E) = 1.

## How it works
Identify total outcomes n(S) -> count favorable outcomes n(E) -> compute P(E) = n(E) / n(S) -> simplify fraction.

## Formulas & Shortcuts
- Core formula: P(E) = n(E) / n(S)
- Addition rule: P(A or B) = P(A) + P(B) - P(A and B)
- Shortcut for "at least one": P(at least one) = 1 - P(none), which is much faster than summing cases.

## Examples
**1. Rolling an even number on a fair die**
- S = {1, 2, 3, 4, 5, 6}, so n(S) = 6.
- Even outcomes E = {2, 4, 6}, so n(E) = 3.
- P(E) = 3 / 6 = 1/2 = 0.5.

**2. At least one head in two fair coin tosses**
- Shortcut: P(no heads) = (1/2) * (1/2) = 1/4.
- P(at least one head) = 1 - 1/4 = 3/4 = 0.75.

## Common mistakes
- Adding probabilities of overlapping events without subtracting P(A and B).
- Confusing independent events with mutually exclusive events.

## Exam & interview questions
**When are two events independent?** When P(A and B) = P(A) * P(B), meaning one outcome does not change the other's probability.

**Can probability ever exceed 1?** No; 0 <= P(E) <= 1 always.

## Practice
1. Find the probability of drawing a red card from a standard 52-card deck.
2. Two dice are thrown. What is the probability that their sum is 9?
3. A bag has 4 red and 6 blue balls. Find the probability of picking 2 blue balls without replacement.
4. Three fair coins are tossed. Find the probability of getting at least one tail.
5. If P(A) = 0.4, P(B) = 0.5, and A, B are independent, find P(A or B).

## Summary
Probability is favorable outcomes divided by total equally likely outcomes. Use the complement shortcut 1 - P(none) for "at least one" aptitude problems.
`;

let app;

describe('SkillnaviX AI Study Notes (Gemini + Verification + Review Gate)', () => {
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
  });

  after(async () => {
    await closeDb();
  });

  it('discovers all seeded topics across all 11 domains/languages, DSA, 3 core subjects, and 13 aptitude topics with 0 empty sections', async () => {
    const inventory = await getStudyNoteTopicInventory();

    // 11 domains/languages (Python, Java, C, C++, JS, Full Stack, DS, AI/ML, Cloud, Security, Embedded) * 6 = 66
    // 4 core subjects (DSA, OS, DBMS, CN) * 6 = 24, 13 aptitude = 103 total
    assert.equal(inventory.topics.filter((t) => t.sectionType === 'domain').length, 66);
    assert.equal(inventory.topics.filter((t) => t.sectionType === 'core_subject').length, 24);
    assert.equal(inventory.topics.filter((t) => t.sectionType === 'aptitude').length, 13);
    assert.equal(inventory.summary.totalTopics, 103);
    assert.equal(inventory.summary.savedNotesCount, 103);
    assert.equal(inventory.summary.approvedCount, 103);
    assert.equal(inventory.summary.pendingTopicsCount, 0);
    assert.equal(inventory.sectionsWithoutTopics.length, 0);

    const pyFundamentals = inventory.topics.find((t) => t.topicName === 'Python Fundamentals');
    const javaFundamentals = inventory.topics.find((t) => t.topicName === 'Java Fundamentals');
    const cFundamentals = inventory.topics.find((t) => t.topicName === 'C Fundamentals');
    const cppFundamentals = inventory.topics.find((t) => t.topicName === 'C++ Fundamentals');
    const jsFundamentals = inventory.topics.find((t) => t.topicName === 'JS Fundamentals');
    const dsaArrays = inventory.topics.find((t) => t.topicName === 'DSA Arrays & Complexity');
    assert.ok(pyFundamentals && pyFundamentals.sourceType === 'handwritten');
    assert.ok(javaFundamentals && javaFundamentals.sourceType === 'handwritten');
    assert.ok(cFundamentals && cFundamentals.sourceType === 'handwritten');
    assert.ok(cppFundamentals && cppFundamentals.sourceType === 'handwritten');
    assert.ok(jsFundamentals && jsFundamentals.sourceType === 'handwritten');
    assert.ok(dsaArrays && dsaArrays.sourceType === 'handwritten');
  });

  it('verifies the hand-written Python Fundamentals full lesson (all 10 sections + live Python output match) and catches broken code/output', () => {
    const fullCheck = verifyStudyNote(PYTHON_FUNDAMENTALS_LESSON, { sectionType: 'domain' });
    assert.equal(fullCheck.passed, true);
    assert.equal(fullCheck.lessonFormat, 'full_lesson');
    assert.deepEqual(fullCheck.missingSections, []);
    assert.equal(fullCheck.hasHintsAndSolutions, true);
    assert.equal(fullCheck.practiceCount, 8);
    assert.equal(fullCheck.codeBlocksChecked, 16);
    assert.equal(fullCheck.codeBlocksPassed, 16);

    // Output mismatch must be caught
    const wrongOutputLesson = PYTHON_FUNDAMENTALS_LESSON.replace('2 ** 3 ** 2 = 512', '2 ** 3 ** 2 = 64');
    const wrongOutputCheck = verifyStudyNote(wrongOutputLesson, { sectionType: 'domain' });
    assert.equal(wrongOutputCheck.passed, false);
    assert.ok(wrongOutputCheck.codeBlocksPassed < wrongOutputCheck.codeBlocksChecked);

    // Legacy 9-section Python & Aptitude notes still pass
    const pyCheck = verifyStudyNote(VALID_PYTHON_NOTE, { sectionType: 'domain' });
    assert.equal(pyCheck.passed, true);
    assert.deepEqual(pyCheck.missingSections, []);
    assert.equal(pyCheck.practiceCount, 5);
    assert.equal(pyCheck.codeBlocksChecked, 3);
    assert.equal(pyCheck.codeBlocksPassed, 3);

    // Broken Python code must be caught
    const brokenPython = VALID_PYTHON_NOTE.replace('print(a + b)', 'print(1 / 0)');
    const brokenCheck = verifyStudyNote(brokenPython, { sectionType: 'domain' });
    assert.equal(brokenCheck.passed, false);
    assert.ok(brokenCheck.codeBlocksPassed < brokenCheck.codeBlocksChecked);

    // Aptitude note checks formulas, shortcuts, solved problems, and 5 practice questions
    const aptCheck = verifyStudyNote(VALID_APTITUDE_NOTE, { sectionType: 'aptitude' });
    assert.equal(aptCheck.passed, true);
    assert.deepEqual(aptCheck.missingSections, []);
    assert.equal(aptCheck.practiceCount, 5);
    assert.equal(aptCheck.aptitudeChecks.hasFormulas, true);
    assert.equal(aptCheck.aptitudeChecks.hasShortcuts, true);
    assert.equal(aptCheck.aptitudeChecks.hasSolvedProblems, true);

    // Prompt explicitly forbids copying/scraping GeeksforGeeks and enforces 10 full-lesson sections
    const prompt = buildStudyNotePrompt({
      sectionType: 'aptitude',
      domainName: 'Engineering Maths Aptitude',
      levelName: 'Aptitude',
      topicTitle: 'Probability'
    });
    assert.match(prompt.systemInstruction, /NEVER copy/i);
    assert.match(prompt.systemInstruction, /GeeksforGeeks/i);
    assert.match(prompt.systemInstruction, /Formulas & Shortcuts/i);
    assert.match(prompt.systemInstruction, /Show Hint/i);
    assert.match(prompt.systemInstruction, /Show Solution/i);
  });

  it('calls official Gemini API with x-goog-api-key header, retries on 429 rate limit, and fails safely when key is missing', async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    const prevModel = process.env.GEMINI_MODEL;

    try {
      delete process.env.GEMINI_API_KEY;
      await assert.rejects(
        () =>
          callGeminiForStudyNote(
            { sectionType: 'domain', domainName: 'Python', topicTitle: 'Python Intro' },
            { fetchImpl: async () => ({ ok: true }) }
          ),
        (err) => err.code === 'GEMINI_API_KEY_MISSING' && err.status === 503
      );

      process.env.GEMINI_API_KEY = 'test-gemini-secret-key';
      process.env.GEMINI_MODEL = 'gemini-2.5-flash';

      const calls = [];
      const sleeps = [];
      let attempt = 0;

      const mockFetch = async (url, init) => {
        attempt += 1;
        calls.push({ url, headers: init.headers, body: JSON.parse(init.body) });
        if (attempt === 1) {
          return {
            ok: false,
            status: 429,
            headers: { get: (k) => (k.toLowerCase() === 'retry-after' ? '2' : null) }
          };
        }
        return {
          ok: true,
          status: 200,
          json: async () => ({
            candidates: [{ content: { parts: [{ text: VALID_PYTHON_NOTE }] } }]
          })
        };
      };

      const res = await callGeminiForStudyNote(
        { sectionType: 'domain', domainName: 'Python', topicTitle: 'Python Intro' },
        {
          fetchImpl: mockFetch,
          sleepImpl: async (ms) => {
            sleeps.push(ms);
          }
        }
      );

      assert.equal(calls.length, 2);
      assert.equal(sleeps.length, 1);
      assert.equal(sleeps[0], 2000);
      assert.ok(calls[0].url.includes('generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'));
      // Key MUST be in header, never in URL
      assert.equal(calls[0].url.includes('test-gemini-secret-key'), false);
      assert.equal(calls[0].headers['x-goog-api-key'], 'test-gemini-secret-key');
      assert.equal(res.modelName, 'gemini-2.5-flash');
      assert.equal(res.contentMarkdown.trim(), VALID_PYTHON_NOTE.trim());
    } finally {
      if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
      else process.env.GEMINI_API_KEY = prevKey;
      if (prevModel === undefined) delete process.env.GEMINI_MODEL;
      else process.env.GEMINI_MODEL = prevModel;
    }
  });

  it('generates resumable draft notes in PostgreSQL, hides drafts from students, and reveals only approved notes after review', async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = 'test-gemini-secret-key';

    const inventory = await getStudyNoteTopicInventory();
    const handwrittenChapterTopic = inventory.topics.find((t) => t.topicName === 'Python Fundamentals');
    const targetChapterTopic = inventory.topics.find((t) => t.topicName === 'Functions & Collections');
    const firstAptitudeTopic = inventory.topics.find((t) => t.sectionType === 'aptitude');
    assert.ok(handwrittenChapterTopic);
    assert.ok(targetChapterTopic);
    assert.ok(firstAptitudeTopic);

    let fetchCalls = 0;
    const mockFetch = async (_url, init) => {
      fetchCalls += 1;
      const body = JSON.parse(init.body);
      const isApt = body.contents[0].parts[0].text.includes('(aptitude)');
      return {
        ok: true,
        status: 200,
        json: async () => ({
          candidates: [
            {
              content: {
                parts: [{ text: isApt ? VALID_APTITUDE_NOTE : VALID_PYTHON_NOTE }]
              }
            }
          ]
        })
      };
    };

    try {
      // 1. Resumability: already-saved hand-written topic is skipped without calling Gemini when force=false
      const runSkip = await generateAllPendingStudyNotes({
        topicKeyFilter: targetChapterTopic.topicKey,
        force: false,
        delayMs: 0,
        fetchImpl: mockFetch,
        sleepImpl: async () => {}
      });
      assert.equal(runSkip.generatedCount, 0);
      assert.equal(runSkip.skippedCount, 1);
      assert.equal(fetchCalls, 0);

      // 2. Generating with force=true creates a 'draft' that is hidden from students until approved
      const run1 = await generateAllPendingStudyNotes({
        topicKeyFilter: targetChapterTopic.topicKey,
        force: true,
        delayMs: 0,
        fetchImpl: mockFetch,
        sleepImpl: async () => {}
      });
      assert.equal(run1.generatedCount, 1);
      assert.equal(run1.generatedNotes[0].status, 'draft');
      assert.equal(run1.generatedNotes[0].verificationReport.passed, true);

      const runApt = await generateAllPendingStudyNotes({
        topicKeyFilter: firstAptitudeTopic.topicKey,
        force: true,
        delayMs: 0,
        fetchImpl: mockFetch,
        sleepImpl: async () => {}
      });
      assert.equal(runApt.generatedCount, 1);
      assert.equal(runApt.generatedNotes[0].status, 'draft');

      // 3. Sign in as student & TPO
      const stuSignin = await request(app).post('/api/auth/signin').send({
        identifier: 'aarav.sample@skillnavix.local',
        password: 'Student@Sample1'
      });
      assert.equal(stuSignin.status, 200);
      const stuToken = stuSignin.body.token;

      // Student immediately sees the hand-written Python Fundamentals full lesson on Chapter 1
      const handwrittenRes = await request(app)
        .get(`/api/chapters/${handwrittenChapterTopic.chapterId}`)
        .set('Authorization', `Bearer ${stuToken}`);
      assert.equal(handwrittenRes.status, 200);
      assert.equal(handwrittenRes.body.chapter.approvedStudyNote.sourceType, 'handwritten');
      assert.ok(handwrittenRes.body.chapter.notesMarkdown.includes('### Line-by-Line Explanation'));
      assert.ok(handwrittenRes.body.chapter.notesMarkdown.includes('### Tricks & Shortcuts'));
      assert.ok(handwrittenRes.body.chapter.notesMarkdown.includes('<summary>Show Solution</summary>'));

      const tpoSignin = await request(app).post('/api/auth/signin').send({
        identifier: 'tpo.sample@skillnavix.local',
        password: 'Tpo@Sample1'
      });
      assert.equal(tpoSignin.status, 200);
      const tpoToken = tpoSignin.body.token;

      // 4. Student cannot access reviewer/generator endpoints
      const stuForbiddenInv = await request(app)
        .get('/api/notes/inventory')
        .set('Authorization', `Bearer ${stuToken}`);
      assert.equal(stuForbiddenInv.status, 403);

      const stuForbiddenReview = await request(app)
        .get('/api/notes/review')
        .set('Authorization', `Bearer ${stuToken}`);
      assert.equal(stuForbiddenReview.status, 403);

      const stuForbiddenGen = await request(app)
        .post('/api/notes/generate')
        .set('Authorization', `Bearer ${stuToken}`)
        .send({ limit: 1 });
      assert.equal(stuForbiddenGen.status, 403);

      // 5. Draft notes MUST NOT be visible to students
      const draftChapterNote = await request(app)
        .get(`/api/notes/chapter/${targetChapterTopic.chapterId}`)
        .set('Authorization', `Bearer ${stuToken}`);
      assert.equal(draftChapterNote.status, 200);
      assert.equal(draftChapterNote.body.note, null);

      const draftChapterView = await request(app)
        .get(`/api/chapters/${targetChapterTopic.chapterId}`)
        .set('Authorization', `Bearer ${stuToken}`);
      assert.equal(draftChapterView.status, 200);
      assert.equal(draftChapterView.body.chapter.approvedStudyNote, null);

      const draftAptList = await request(app)
        .get('/api/notes/aptitude')
        .set('Authorization', `Bearer ${stuToken}`);
      assert.equal(draftAptList.status, 200);
      // 12 other approved aptitude notes remain visible, while the drafted one is excluded!
      assert.equal(draftAptList.body.notes.length, 12);
      assert.equal(
        draftAptList.body.notes.some((n) => n.topicKey === firstAptitudeTopic.topicKey),
        false
      );

      // 6. Reviewer inspects draft queue & approves both notes
      const reviewQueue = await request(app)
        .get('/api/notes/review?status=draft')
        .set('Authorization', `Bearer ${tpoToken}`);
      assert.equal(reviewQueue.status, 200);
      assert.equal(reviewQueue.body.notes.length, 2);
      assert.equal(reviewQueue.body.sectionsWithoutTopics.length, 0);

      const chapterNoteId = run1.generatedNotes[0].id;
      const aptNoteId = runApt.generatedNotes[0].id;

      const approveChapter = await request(app)
        .patch(`/api/notes/${chapterNoteId}/review`)
        .set('Authorization', `Bearer ${tpoToken}`)
        .send({ status: 'approved', reviewNotes: 'Verified code examples and clarity.' });
      assert.equal(approveChapter.status, 200);
      assert.equal(approveChapter.body.note.status, 'approved');

      const approveApt = await request(app)
        .patch(`/api/notes/${aptNoteId}/review`)
        .set('Authorization', `Bearer ${tpoToken}`)
        .send({ status: 'approved', reviewNotes: 'Verified aptitude formulas & answers.' });
      assert.equal(approveApt.status, 200);
      assert.equal(approveApt.body.note.status, 'approved');

      // 7. After approval, students immediately see the saved approved notes!
      const approvedChapterNote = await request(app)
        .get(`/api/notes/chapter/${targetChapterTopic.chapterId}`)
        .set('Authorization', `Bearer ${stuToken}`);
      assert.equal(approvedChapterNote.status, 200);
      assert.equal(approvedChapterNote.body.note.id, chapterNoteId);
      assert.equal(approvedChapterNote.body.note.status, 'approved');

      const approvedChapterView = await request(app)
        .get(`/api/chapters/${targetChapterTopic.chapterId}`)
        .set('Authorization', `Bearer ${stuToken}`);
      assert.equal(approvedChapterView.status, 200);
      assert.equal(approvedChapterView.body.chapter.approvedStudyNote.id, chapterNoteId);
      assert.ok(approvedChapterView.body.chapter.notesMarkdown.includes('## Practice'));

      const approvedAptList = await request(app)
        .get('/api/notes/aptitude')
        .set('Authorization', `Bearer ${stuToken}`);
      assert.equal(approvedAptList.status, 200);
      assert.equal(approvedAptList.body.notes.length, 13);
      assert.equal(
        approvedAptList.body.notes.some((n) => n.id === aptNoteId),
        true
      );
    } finally {
      if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
      else process.env.GEMINI_API_KEY = prevKey;
    }
  });
});
