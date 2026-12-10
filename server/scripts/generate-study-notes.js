#!/usr/bin/env node
/**
 * Resumable AI Study Notes Generator for SkillnaviX (Gemini API).
 *
 * Usage:
 *   npm --prefix server run generate:notes -- --dry-run
 *   npm --prefix server run generate:notes
 *   npm --prefix server run generate:notes -- --limit=5 --delay-ms=2500
 *   npm --prefix server run generate:notes -- --topic=chapter:1
 *
 * Rules enforced:
 * - Reads GEMINI_API_KEY only on the server from .env / server/.env.
 * - Lists all domains, core subjects, and aptitude sections that have no topics yet.
 * - Resumable: skips any topic already saved in PostgreSQL and waits/retries on 429 rate limits.
 * - Saves every generated note as status = 'draft' until reviewed and approved.
 */
import '../src/config.js';
import { closeDb, initSchema } from '../src/db/index.js';
import {
  generateAllPendingStudyNotes,
  getStudyNoteTopicInventory
} from '../src/services/studyNoteService.js';

function parseArgValue(prefix) {
  const arg = process.argv.find((a) => a.startsWith(prefix));
  return arg ? arg.slice(prefix.length) : null;
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const force = process.argv.includes('--force');
  const limitRaw = parseArgValue('--limit=');
  const delayRaw = parseArgValue('--delay-ms=');
  const topicFilter = parseArgValue('--topic=');

  const limit = limitRaw ? Number(limitRaw) : null;
  const delayMs = delayRaw ? Number(delayRaw) : 2000;

  await initSchema();
  const inventory = await getStudyNoteTopicInventory();

  console.log('\n=== SkillnaviX AI Study Notes Inventory ===');
  console.log(`Total topics found: ${inventory.summary.totalTopics}`);
  console.log(
    `Already saved: ${inventory.summary.savedNotesCount} (draft: ${inventory.summary.draftCount}, approved: ${inventory.summary.approvedCount}, rejected: ${inventory.summary.rejectedCount})`
  );
  console.log(`Pending to generate: ${inventory.summary.pendingTopicsCount}`);

  if (inventory.sectionsWithoutTopics.length > 0) {
    console.log('\nSections with NO topics yet:');
    for (const sec of inventory.sectionsWithoutTopics) {
      console.log(`  - [${sec.sectionType}] ${sec.name} (${sec.slug}): ${sec.reason}`);
    }
  } else {
    console.log('\nAll sections currently have topics.');
  }

  if (dryRun) {
    console.log('\nPending topics (--dry-run):');
    for (const t of inventory.topics.filter((x) => force || !x.existingNoteId)) {
      console.log(`  - ${t.topicKey} | ${t.domainName} | ${t.topicTitle}`);
    }
    await closeDb();
    return;
  }

  console.log('\nStarting resumable Gemini generation (new notes saved as "draft")...');
  const result = await generateAllPendingStudyNotes({
    limit,
    delayMs,
    force,
    topicKeyFilter: topicFilter,
    onProgress: (ev) => {
      if (ev.event === 'skipped') {
        console.log(`[SKIP] ${ev.topic.topicKey} (${ev.topic.topicTitle}) — already saved`);
      } else if (ev.event === 'generating') {
        console.log(`[GEN ] ${ev.topic.topicKey} (${ev.topic.topicTitle})...`);
      } else if (ev.event === 'saved') {
        const v = ev.note.verificationReport || {};
        console.log(
          `[DONE] ${ev.topic.topicKey} -> saved as draft (checks: ${v.passed ? 'PASS' : 'NEEDS REVIEW'}, code: ${v.codeBlocksPassed || 0}/${v.codeBlocksChecked || 0}, practice: ${v.practiceCount || 0})`
        );
      } else if (ev.event === 'failed') {
        console.error(`[FAIL] ${ev.topic.topicKey}: ${ev.error}`);
      }
    }
  });

  console.log('\n=== Generation Run Complete ===');
  console.log(
    `Generated: ${result.generatedCount} | Skipped: ${result.skippedCount} | Failed: ${result.failedCount}`
  );
  await closeDb();

  if (result.failedCount > 0 && result.generatedCount === 0) {
    process.exit(1);
  }
}

main().catch(async (err) => {
  console.error('Study notes generation failed:', err.message);
  await closeDb();
  process.exit(1);
});
