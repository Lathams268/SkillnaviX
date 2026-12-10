import { query } from '../db/index.js';

const FORBIDDEN_PII_KEYS = new Set([
  'userid',
  'user_id',
  'email',
  'name',
  'fullname',
  'full_name',
  'mobile',
  'phone',
  'auid',
  'ip',
  'ipaddress',
  'sessionid',
  'token',
  'password'
]);

const ALLOWED_EVENT_TYPES = new Set([
  'page_view',
  'subject_selected',
  'test_started',
  'test_completed',
  'voice_interview_transcribed',
  'mock_interview_submitted',
  'course_completed',
  'simulator_run',
  'doubt_chat_asked',
  'job_clicked',
  'feedback_submitted'
]);

function stripPiiFromMetadata(metadata) {
  if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) {
    return {};
  }
  const clean = {};
  for (const [k, v] of Object.entries(metadata)) {
    const lowerKey = k.toLowerCase();
    if (FORBIDDEN_PII_KEYS.has(lowerKey)) continue;
    if (typeof v === 'string' && v.includes('@')) continue; // never store email-like values
    if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
      clean[k] = typeof v === 'string' ? v.slice(0, 100) : v;
    }
  }
  return clean;
}

/**
 * Records strictly anonymous usage analytics — NO user_id, NO email, NO IP, NO PII.
 */
export async function recordAnonymousUsageEvent({
  eventType,
  roleBucket = 'student',
  subjectSlug = null,
  chapterOrder = null,
  metadata = {}
}) {
  const safeType = ALLOWED_EVENT_TYPES.has(eventType) ? eventType : 'page_view';
  const safeRole = ['student', 'mentor', 'tpo', 'company', 'admin'].includes(roleBucket)
    ? roleBucket
    : 'student';
  const cleanMeta = stripPiiFromMetadata(metadata);

  const ins = await query(
    `INSERT INTO anonymous_usage_events (event_type, role_bucket, subject_slug, chapter_order, metadata)
     VALUES ($1, $2, $3, $4, $5::jsonb)
     RETURNING id, event_type, role_bucket, subject_slug, chapter_order, metadata, created_at`,
    [
      safeType,
      safeRole,
      subjectSlug ? String(subjectSlug).slice(0, 64) : null,
      Number.isInteger(Number(chapterOrder)) ? Number(chapterOrder) : null,
      JSON.stringify(cleanMeta)
    ]
  );

  return ins.rows[0];
}

/**
 * Computes strictly anonymous aggregate product analytics:
 * - Active students (7-day & 30-day counts, zero personal identifiers)
 * - Test pass rates (overall, chapter gate tests, Maths Aptitude)
 * - Roadmap drop-off points per chapter & funnel stage
 * - Anonymous event counts
 */
export async function getAnonymousUsageAnalytics({ days = 30 } = {}) {
  const windowDays = Math.max(1, Math.min(365, Number(days) || 30));

  const [activeRes, testStatsRes, chapterDropoffRes, funnelRes, eventsRes, feedbackSummaryRes] =
    await Promise.all([
      query(
        `SELECT
           COUNT(*)::int AS total_students,
           COUNT(*) FILTER (WHERE last_activity_at >= NOW() - INTERVAL '7 days')::int AS active_7d,
           COUNT(*) FILTER (WHERE last_activity_at >= NOW() - ($1 || ' days')::interval)::int AS active_window
         FROM users
         WHERE role = 'student' AND email_verified = TRUE`,
        [String(windowDays)]
      ),
      query(
        `SELECT
           COUNT(*)::int AS total_attempts,
           COUNT(*) FILTER (WHERE passed = TRUE)::int AS passed_attempts,
           COALESCE(ROUND(AVG(score_percentage)), 0)::int AS avg_score,
           COUNT(*) FILTER (WHERE test_type = 'chapter')::int AS chapter_attempts,
           COUNT(*) FILTER (WHERE test_type = 'chapter' AND passed = TRUE)::int AS chapter_passed,
           COUNT(*) FILTER (WHERE test_type = 'aptitude')::int AS aptitude_attempts,
           COUNT(*) FILTER (WHERE test_type = 'aptitude' AND passed = TRUE)::int AS aptitude_passed,
           COUNT(*) FILTER (WHERE screenshot_flagged = TRUE)::int AS screenshot_flagged_attempts
         FROM test_attempts
         WHERE status IN ('submitted', 'expired')`
      ),
      query(
        `SELECT
           c.id AS chapter_id,
           l.name AS level_name,
           l.level_order,
           c.chapter_order,
           c.title,
           COUNT(p.id) FILTER (WHERE p.is_unlocked = TRUE)::int AS unlocked_students,
           COUNT(p.id) FILTER (WHERE p.attempts_used > 0)::int AS attempted_students,
           COUNT(p.id) FILTER (WHERE p.is_passed = TRUE)::int AS passed_students
         FROM chapters c
         JOIN levels l ON l.id = c.level_id
         LEFT JOIN user_chapter_progress p ON p.chapter_id = c.id
         GROUP BY c.id, l.name, l.level_order, c.chapter_order, c.title
         ORDER BY l.level_order ASC, c.chapter_order ASC`
      ),
      query(
        `SELECT
           (SELECT COUNT(*)::int FROM users WHERE role = 'student' AND email_verified = TRUE) AS verified_students,
           (SELECT COUNT(*)::int FROM users WHERE role = 'student' AND email_verified = TRUE AND domain_id IS NOT NULL) AS selected_subject,
           (SELECT COUNT(DISTINCT user_id)::int FROM user_chapter_progress WHERE is_passed = TRUE) AS passed_at_least_one_chapter,
           (SELECT COUNT(DISTINCT user_id)::int FROM test_attempts WHERE test_type = 'aptitude' AND passed = TRUE) AS passed_aptitude`
      ),
      query(
        `SELECT event_type, COUNT(*)::int AS count
         FROM anonymous_usage_events
         WHERE created_at >= NOW() - ($1 || ' days')::interval
         GROUP BY event_type
         ORDER BY count DESC`,
        [String(windowDays)]
      ),
      query(
        `SELECT
           COUNT(*)::int AS total_feedback,
           COALESCE(ROUND(AVG(rating)::numeric, 2), 0)::float AS avg_rating,
           COUNT(*) FILTER (WHERE status = 'open')::int AS open_count
         FROM pilot_feedback`
      )
    ]);

  const act = activeRes.rows[0] || {};
  const ts = testStatsRes.rows[0] || {};
  const fn = funnelRes.rows[0] || {};
  const fb = feedbackSummaryRes.rows[0] || {};

  const pct = (num, den) => (den > 0 ? Math.round((num / den) * 100) : 0);

  const chapterDropOffs = chapterDropoffRes.rows.map((row) => {
    const unlocked = row.unlocked_students || 0;
    const passed = row.passed_students || 0;
    const dropOffCount = Math.max(0, unlocked - passed);
    return {
      chapterId: row.chapter_id,
      levelName: row.level_name,
      chapterOrder: row.chapter_order,
      title: row.title,
      unlockedStudents: unlocked,
      attemptedStudents: row.attempted_students || 0,
      passedStudents: passed,
      passRatePercentage: pct(passed, unlocked),
      dropOffCount,
      dropOffRatePercentage: pct(dropOffCount, unlocked)
    };
  });

  // Identify highest drop-off chapter for pilot optimization
  const biggestDropOff =
    [...chapterDropOffs]
      .filter((c) => c.unlockedStudents > 0)
      .sort((a, b) => b.dropOffRatePercentage - a.dropOffRatePercentage)[0] || null;

  return {
    privacyNotice:
      'Strictly anonymous aggregate usage analytics only. No personal identifiers (names, emails, mobile numbers, IPs, or user IDs) are stored or returned.',
    windowDays,
    activeStudents: {
      totalVerifiedStudents: act.total_students || 0,
      activeLast7Days: act.active_7d || 0,
      activeInWindow: act.active_window || 0,
      activeRatePercentage: pct(act.active_window || 0, act.total_students || 0)
    },
    testPassRates: {
      totalAttempts: ts.total_attempts || 0,
      passedAttempts: ts.passed_attempts || 0,
      overallPassRatePercentage: pct(ts.passed_attempts || 0, ts.total_attempts || 0),
      averageScorePercentage: ts.avg_score || 0,
      chapterPassRatePercentage: pct(ts.chapter_passed || 0, ts.chapter_attempts || 0),
      aptitudePassRatePercentage: pct(ts.aptitude_passed || 0, ts.aptitude_attempts || 0),
      screenshotFlaggedAttempts: ts.screenshot_flagged_attempts || 0
    },
    funnel: {
      verifiedStudents: fn.verified_students || 0,
      selectedSubject: fn.selected_subject || 0,
      passedAtLeastOneChapter: fn.passed_at_least_one_chapter || 0,
      passedAptitude: fn.passed_aptitude || 0
    },
    biggestDropOff,
    chapterDropOffs,
    anonymousEventsByType: eventsRes.rows,
    pilotFeedbackOverview: {
      totalFeedback: fb.total_feedback || 0,
      averageRating: Number(fb.avg_rating || 0),
      openCount: fb.open_count || 0
    }
  };
}
