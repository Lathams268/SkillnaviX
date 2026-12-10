import express from 'express';
import { z } from 'zod';
import { query } from '../db/index.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  getMasterSkillsWithSynonyms,
  getUserSkillScores,
  resolveSkillByAlias
} from '../services/skillService.js';
import {
  getDashboardData,
  getNextUnlockedChapterForUser,
  getSkillGapReport,
  getStudyPlanForUser,
  listTargetRoles
} from '../services/trackingService.js';

const idParamSchema = z.coerce.number().int().positive();

const selectRoleSchema = z.object({
  targetRoleId: z.coerce.number().int().positive('Invalid targetRoleId')
});

const mentorReminderSchema = z.object({
  title: z.string().trim().min(3, 'Title is required').max(180).optional(),
  message: z.string().trim().min(5, 'Reminder message must be at least 5 characters').max(1000),
  chapterId: z.coerce.number().int().positive().optional(),
  skillId: z.coerce.number().int().positive().optional()
});

export function createTrackingRouter() {
  const router = express.Router();

  // Master skills + synonyms (with optional ?q= alias resolution)
  router.get('/skills', requireAuth, async (req, res, next) => {
    try {
      const skills = await getMasterSkillsWithSynonyms();
      let resolved = null;
      if (req.query.q) {
        resolved = await resolveSkillByAlias(String(req.query.q));
      }
      return res.json({ skills, resolved });
    } catch (err) {
      return next(err);
    }
  });

  // Student's 0-100 score per skill
  router.get('/skills/scores', requireAuth, async (req, res, next) => {
    try {
      const scores = await getUserSkillScores(req.user.id);
      return res.json({ scores });
    } catch (err) {
      return next(err);
    }
  });

  // Target roles (sample benchmarks)
  router.get('/roles', requireAuth, async (_req, res, next) => {
    try {
      const roles = await listTargetRoles();
      return res.json({ roles });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/roles/select', requireAuth, async (req, res, next) => {
    try {
      const parsed = selectRoleSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid targetRoleId.'
        });
      }

      const roleCheck = await query('SELECT id, name FROM target_roles WHERE id = $1', [
        parsed.data.targetRoleId
      ]);
      if (roleCheck.rows.length === 0) {
        return res.status(404).json({ error: 'ROLE_NOT_FOUND', message: 'Target role not found.' });
      }

      await query('UPDATE users SET target_role_id = $1, updated_at = NOW() WHERE id = $2', [
        parsed.data.targetRoleId,
        req.user.id
      ]);

      const skillGap = await getSkillGapReport(req.user.id, parsed.data.targetRoleId);
      return res.json({
        message: `Target role set to ${roleCheck.rows[0].name}.`,
        targetRoleId: parsed.data.targetRoleId,
        skillGap
      });
    } catch (err) {
      return next(err);
    }
  });

  router.get('/tracking/skill-gaps', requireAuth, async (req, res, next) => {
    try {
      let roleId = null;
      if (req.query.roleId) {
        const parsed = idParamSchema.safeParse(req.query.roleId);
        if (!parsed.success) {
          return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Invalid roleId.' });
        }
        roleId = parsed.data;
      }
      const report = await getSkillGapReport(req.user.id, roleId);
      return res.json(report);
    } catch (err) {
      return next(err);
    }
  });

  router.get('/tracking/study-plan', requireAuth, async (req, res, next) => {
    try {
      let roleId = null;
      if (req.query.roleId) {
        const parsed = idParamSchema.safeParse(req.query.roleId);
        if (!parsed.success) {
          return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Invalid roleId.' });
        }
        roleId = parsed.data;
      }
      const plan = await getStudyPlanForUser(req.user.id, roleId);
      return res.json(plan);
    } catch (err) {
      return next(err);
    }
  });

  router.get('/tracking/dashboard', requireAuth, async (req, res, next) => {
    try {
      let roleId = null;
      if (req.query.roleId) {
        const parsed = idParamSchema.safeParse(req.query.roleId);
        if (!parsed.success) {
          return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Invalid roleId.' });
        }
        roleId = parsed.data;
      }
      const dashboard = await getDashboardData(req.user.id, roleId);
      return res.json(dashboard);
    } catch (err) {
      return next(err);
    }
  });

  // In-app notifications
  router.get('/notifications', requireAuth, async (req, res, next) => {
    try {
      const notifRes = await query(
        `SELECT
           n.id,
           n.type,
           n.title,
           n.message,
           n.chapter_id,
           n.skill_id,
           n.job_listing_id,
           n.metadata,
           n.is_read,
           n.email_sent,
           n.created_at,
           c.title AS chapter_title,
           s.name AS skill_name,
           sender.name AS sender_name
         FROM notifications n
         LEFT JOIN chapters c ON c.id = n.chapter_id
         LEFT JOIN skills s ON s.id = n.skill_id
         LEFT JOIN users sender ON sender.id = n.sender_user_id
         WHERE n.user_id = $1
         ORDER BY n.created_at DESC, n.id DESC
         LIMIT 50`,
        [req.user.id]
      );

      const unreadCount = notifRes.rows.filter((r) => !r.is_read).length;
      return res.json({
        unreadCount,
        notifications: notifRes.rows.map((r) => ({
          id: r.id,
          type: r.type,
          title: r.title,
          message: r.message,
          chapterId: r.chapter_id,
          chapterTitle: r.chapter_title,
          skillId: r.skill_id,
          skillName: r.skill_name,
          jobListingId: r.job_listing_id ?? null,
          metadata: r.metadata || {},
          senderName: r.sender_name,
          isRead: r.is_read,
          emailSent: r.email_sent,
          createdAt: r.created_at
        }))
      });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/notifications/:id/read', requireAuth, async (req, res, next) => {
    try {
      const parsed = idParamSchema.safeParse(req.params.id);
      if (!parsed.success) {
        return res.status(404).json({ error: 'NOTIFICATION_NOT_FOUND', message: 'Notification not found.' });
      }
      const upd = await query(
        `UPDATE notifications SET is_read = TRUE WHERE id = $1 AND user_id = $2 RETURNING id`,
        [parsed.data, req.user.id]
      );
      if (upd.rows.length === 0) {
        return res.status(404).json({ error: 'NOTIFICATION_NOT_FOUND', message: 'Notification not found.' });
      }
      return res.json({ ok: true, id: parsed.data });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/notifications/read-all', requireAuth, async (req, res, next) => {
    try {
      await query('UPDATE notifications SET is_read = TRUE WHERE user_id = $1 AND is_read = FALSE', [
        req.user.id
      ]);
      return res.json({ ok: true });
    } catch (err) {
      return next(err);
    }
  });

  // Mentor endpoints (role = 'mentor' and server-side mentor_students check)
  router.get('/mentor/students', requireAuth, requireRole('mentor'), async (req, res, next) => {
    try {
      const assignedRes = await query(
        `SELECT
           u.id,
           u.name,
           u.email,
           u.auid,
           u.domain_id,
           u.target_role_id,
           u.last_activity_at,
           u.is_sample,
           d.name AS subject_name,
           tr.name AS target_role_name,
           ms.assigned_at
         FROM mentor_students ms
         JOIN users u ON u.id = ms.student_id
         LEFT JOIN domains d ON d.id = u.domain_id
         LEFT JOIN target_roles tr ON tr.id = u.target_role_id
         WHERE ms.mentor_id = $1 AND u.role = 'student'
         ORDER BY u.last_activity_at ASC, u.id ASC`,
        [req.user.id]
      );

      const students = [];
      for (const stu of assignedRes.rows) {
        const dash = await getDashboardData(stu.id, stu.target_role_id);
        const daysInactive = Math.max(
          0,
          Math.floor((Date.now() - new Date(stu.last_activity_at).getTime()) / (24 * 60 * 60 * 1000))
        );
        students.push({
          id: stu.id,
          fullName: stu.name,
          email: stu.email,
          auid: stu.auid,
          isSample: stu.is_sample,
          subjectName: stu.subject_name,
          targetRoleName: stu.target_role_name || dash.skillGap.targetRole?.name || null,
          completionPercentage: dash.progressSummary.completionPercentage,
          passedChapters: dash.progressSummary.passedChapters,
          totalChapters: dash.progressSummary.totalChapters,
          averageSkillScore: dash.skillGap.averageScore,
          topGaps: dash.skillGap.items.filter((i) => i.gap > 0).slice(0, 3),
          nextTopic: dash.nextTopic,
          lastActivityAt: stu.last_activity_at,
          daysInactive,
          assignedAt: stu.assigned_at
        });
      }

      return res.json({ students });
    } catch (err) {
      return next(err);
    }
  });

  router.get('/mentor/students/:studentId', requireAuth, requireRole('mentor'), async (req, res, next) => {
    try {
      const parsedStudent = idParamSchema.safeParse(req.params.studentId);
      if (!parsedStudent.success) {
        return res.status(404).json({ error: 'STUDENT_NOT_FOUND', message: 'Student not found.' });
      }
      const studentId = parsedStudent.data;

      // Server-side ownership check: mentor can only view assigned students
      const assignment = await query(
        `SELECT ms.id
         FROM mentor_students ms
         JOIN users u ON u.id = ms.student_id
         WHERE ms.mentor_id = $1 AND ms.student_id = $2 AND u.role = 'student'`,
        [req.user.id, studentId]
      );
      if (assignment.rows.length === 0) {
        return res.status(403).json({
          error: 'MENTOR_ACCESS_DENIED',
          message: 'You can only view students assigned to you.'
        });
      }

      const stuRes = await query(
        `SELECT id, name, email, auid, last_activity_at, is_sample
         FROM users WHERE id = $1`,
        [studentId]
      );
      const dashboard = await getDashboardData(studentId);
      const studyPlan = await getStudyPlanForUser(studentId);

      return res.json({
        student: {
          id: stuRes.rows[0].id,
          fullName: stuRes.rows[0].name,
          email: stuRes.rows[0].email,
          auid: stuRes.rows[0].auid,
          lastActivityAt: stuRes.rows[0].last_activity_at,
          isSample: stuRes.rows[0].is_sample
        },
        dashboard,
        studyPlan
      });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/mentor/students/:studentId/remind', requireAuth, requireRole('mentor'), async (req, res, next) => {
    try {
      const parsedStudent = idParamSchema.safeParse(req.params.studentId);
      if (!parsedStudent.success) {
        return res.status(404).json({ error: 'STUDENT_NOT_FOUND', message: 'Student not found.' });
      }
      const studentId = parsedStudent.data;

      const parsedBody = mentorReminderSchema.safeParse(req.body);
      if (!parsedBody.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: parsedBody.error.issues[0]?.message || 'Invalid reminder payload.'
        });
      }

      // Server-side ownership check: mentor can only remind assigned students
      const assignment = await query(
        `SELECT ms.id, u.domain_id, u.target_role_id
         FROM mentor_students ms
         JOIN users u ON u.id = ms.student_id
         WHERE ms.mentor_id = $1 AND ms.student_id = $2 AND u.role = 'student'`,
        [req.user.id, studentId]
      );
      if (assignment.rows.length === 0) {
        return res.status(403).json({
          error: 'MENTOR_ACCESS_DENIED',
          message: 'You can only send reminders to students assigned to you.'
        });
      }

      const stu = assignment.rows[0];
      let chapterId = parsedBody.data.chapterId || null;
      let skillId = parsedBody.data.skillId || null;
      if (!chapterId && stu.domain_id) {
        const nextCh = await getNextUnlockedChapterForUser(studentId, stu.domain_id);
        if (nextCh) {
          chapterId = nextCh.id;
          if (!skillId) skillId = nextCh.skillId || null;
        }
      }

      const title = parsedBody.data.title || `Mentor reminder from ${req.user.fullName}`;
      const ins = await query(
        `INSERT INTO notifications (
           user_id, sender_user_id, type, title, message,
           chapter_id, skill_id, is_read, email_sent
         )
         VALUES ($1, $2, 'mentor_reminder', $3, $4, $5, $6, FALSE, FALSE)
         RETURNING *`,
        [studentId, req.user.id, title, parsedBody.data.message, chapterId, skillId]
      );

      return res.status(201).json({
        message: 'Reminder sent to student.',
        notification: {
          id: ins.rows[0].id,
          userId: ins.rows[0].user_id,
          type: ins.rows[0].type,
          title: ins.rows[0].title,
          message: ins.rows[0].message,
          chapterId: ins.rows[0].chapter_id,
          skillId: ins.rows[0].skill_id,
          emailSent: ins.rows[0].email_sent,
          createdAt: ins.rows[0].created_at
        }
      });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
