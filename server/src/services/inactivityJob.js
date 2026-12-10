import { query } from '../db/index.js';
import { getNextUnlockedChapterForUser, getSkillGapReport } from './trackingService.js';

export function isEmailServiceConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.EMAIL_SERVICE_ENABLED === 'true');
}

export async function runInactivityCheck({ inactiveDays = 10 } = {}) {
  const inactiveStudentsRes = await query(
    `SELECT id, name, email, domain_id, target_role_id, last_activity_at
     FROM users
     WHERE role = 'student'
       AND email_verified = TRUE
       AND last_activity_at <= NOW() - ($1 || ' days')::interval
     ORDER BY id ASC`,
    [String(inactiveDays)]
  );

  const created = [];
  const emailConfigured = isEmailServiceConfigured();

  for (const stu of inactiveStudentsRes.rows) {
    // Prevent duplicate alerts for the same inactivity period
    const recentAlertRes = await query(
      `SELECT id
       FROM notifications
       WHERE user_id = $1
         AND type = 'inactivity_alert'
         AND created_at >= GREATEST($2::timestamptz, NOW() - ($3 || ' days')::interval)
       LIMIT 1`,
      [stu.id, stu.last_activity_at, String(inactiveDays)]
    );
    if (recentAlertRes.rows.length > 0) {
      continue;
    }

    const nextTopic = stu.domain_id ? await getNextUnlockedChapterForUser(stu.id, stu.domain_id) : null;
    const gapReport = await getSkillGapReport(stu.id, stu.target_role_id);
    const affectedSkill =
      gapReport.items.find((i) => nextTopic?.skillId && i.skillId === nextTopic.skillId) ||
      gapReport.items.find((i) => i.gap > 0) ||
      gapReport.items[0] ||
      null;

    const topicText = nextTopic ? `${nextTopic.levelName}: ${nextTopic.title}` : 'your next chapter on the roadmap';
    const skillText = affectedSkill
      ? `${affectedSkill.skillName} (current ${affectedSkill.studentScore}/100 vs target ${affectedSkill.requiredScore})`
      : 'your target skill score';

    const title = `Inactive for ${inactiveDays}+ days — keep your progress moving`;
    const message = `You have been inactive for at least ${inactiveDays} days. Next topic: ${topicText}. Completing it improves ${skillText}.`;

    // Do not send real emails; only create in-app notifications unless an email service is explicitly configured
    const emailSent = false;

    const ins = await query(
      `INSERT INTO notifications (
         user_id, sender_user_id, type, title, message,
         chapter_id, skill_id, is_read, email_sent
       )
       VALUES ($1, NULL, 'inactivity_alert', $2, $3, $4, $5, FALSE, $6)
       RETURNING *`,
      [
        stu.id,
        title,
        message,
        nextTopic?.id || null,
        affectedSkill?.skillId || nextTopic?.skillId || null,
        emailSent
      ]
    );

    created.push({
      notificationId: ins.rows[0].id,
      userId: stu.id,
      chapterId: ins.rows[0].chapter_id,
      skillId: ins.rows[0].skill_id,
      emailConfigured,
      emailSent
    });
  }

  return {
    checkedStudents: inactiveStudentsRes.rows.length,
    notificationsCreated: created.length,
    emailConfigured,
    created
  };
}

let schedulerTimer = null;

export function startInactivityScheduler() {
  if (schedulerTimer || process.env.NODE_ENV === 'test') {
    return null;
  }
  const oneDayMs = 24 * 60 * 60 * 1000;
  // Run once shortly after boot, then once per day
  setTimeout(() => {
    runInactivityCheck().catch((err) => {
      console.error('Daily inactivity check failed:', err);
    });
  }, 5000).unref();

  schedulerTimer = setInterval(() => {
    runInactivityCheck().catch((err) => {
      console.error('Daily inactivity check failed:', err);
    });
  }, oneDayMs);
  schedulerTimer.unref();
  return schedulerTimer;
}
