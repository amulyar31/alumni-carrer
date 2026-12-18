import { Router } from 'express';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../config/auth.ts';
import { db } from '../db/repository.ts';

const router = Router();

router.get('/', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const user = req.user!;
    const [requests, users, alumniProfiles, studentProfiles] = await Promise.all([
      db.listMentorshipRequests(),
      db.listUsers(),
      db.listAlumniProfiles(),
      db.listStudentProfiles(),
    ]);

    const userMap = new Map(users.map((u) => [u._id, u]));
    const alumniMap = new Map(alumniProfiles.map((p) => [p.userId, p]));
    const studentMap = new Map(studentProfiles.map((p) => [p.userId, p]));

    const filtered = requests.filter((r) => {
      if (user.role === 'admin') return true;
      if (user.role === 'student') return r.studentId === user.userId;
      return r.alumniId === user.userId;
    });

    const enriched = filtered.map((r) => {
      const student = userMap.get(r.studentId);
      const sProfile = studentMap.get(r.studentId);
      const alumni = userMap.get(r.alumniId);
      const aProfile = alumniMap.get(r.alumniId);

      return {
        ...r,
        studentName: student?.fullName || 'Student',
        studentEmail: student?.email || '',
        studentDepartment: sProfile?.department || '',
        studentDegree: sProfile?.degree || '',
        studentGraduationYear: sProfile?.graduationYear || '',
        studentSkills: sProfile?.skills || [],
        alumniName: alumni?.fullName || 'Alumni Mentor',
        alumniAvatar: alumni?.avatarUrl || '',
        alumniCompany: aProfile?.company || '',
        alumniDesignation: aProfile?.designation || '',
        alumniDepartment: aProfile?.department || '',
      };
    });

    res.json({ requests: enriched });
  } catch (err) {
    console.error('List mentorship requests error:', err);
    res.status(500).json({ error: 'Unable to load mentorship requests.' });
  }
});

router.post('/', requireAuth, requireRole('student'), async (req: AuthenticatedRequest, res) => {
  try {
    const studentId = req.user!.userId;
    const alumniId = typeof req.body?.alumniId === 'string' ? req.body.alumniId.trim() : '';
    const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim() : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const goals = typeof req.body?.goals === 'string' ? req.body.goals.trim() : '';
    const preferredTimeline =
      typeof req.body?.preferredTimeline === 'string' ? req.body.preferredTimeline.trim() : 'Flexible';

    if (!alumniId || !topic || !message) {
      res.status(400).json({ error: 'Mentor, topic, and introduction message are required.' });
      return;
    }

    const mentorUser = await db.findUserById(alumniId);
    const mentorProfile = await db.findAlumniProfileByUserId(alumniId);
    if (!mentorUser || !mentorProfile || mentorUser.role !== 'alumni' || !mentorUser.isActive) {
      res.status(404).json({ error: 'Selected mentor was not found.' });
      return;
    }

    const existing = await db.listMentorshipRequests();
    const duplicate = existing.find(
      (r) => r.studentId === studentId && r.alumniId === alumniId && r.status === 'pending'
    );
    if (duplicate) {
      res.status(409).json({ error: 'You already have a pending mentorship request with this mentor.' });
      return;
    }

    const created = await db.createMentorshipRequest({
      studentId,
      alumniId,
      topic,
      message,
      goals,
      preferredTimeline,
      status: 'pending',
      alumniNote: '',
    });

    await db.createNotification({
      userId: alumniId,
      title: 'New Mentorship Request',
      message: `${req.user!.fullName} sent a mentorship request regarding "${topic}".`,
      type: 'request',
      isRead: false,
      link: '/requests',
    });

    res.status(201).json({ request: created });
  } catch (err) {
    console.error('Create mentorship request error:', err);
    res.status(500).json({ error: 'Failed to submit mentorship request.' });
  }
});

router.patch('/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const id = req.params.id;
    const user = req.user!;
    const existing = await db.findMentorshipRequestById(id);

    if (!existing) {
      res.status(404).json({ error: 'Mentorship request not found.' });
      return;
    }

    const status = typeof req.body?.status === 'string' ? req.body.status : '';
    const alumniNote = typeof req.body?.alumniNote === 'string' ? req.body.alumniNote.trim() : existing.alumniNote;

    const allowedStatuses = ['pending', 'accepted', 'rejected', 'completed'] as const;
    if (!allowedStatuses.includes(status as any)) {
      res.status(400).json({ error: 'Invalid request status.' });
      return;
    }

    if (user.role === 'alumni') {
      if (existing.alumniId !== user.userId) {
        res.status(403).json({ error: 'You can only respond to requests addressed to you.' });
        return;
      }
    } else if (user.role === 'student') {
      if (existing.studentId !== user.userId) {
        res.status(403).json({ error: 'You can only update your own mentorship requests.' });
        return;
      }
      if (status !== 'completed' && status !== 'rejected') {
        res.status(403).json({ error: 'Students can only withdraw or mark requests completed.' });
        return;
      }
    } else if (user.role !== 'admin') {
      res.status(403).json({ error: 'Unauthorized.' });
      return;
    }

    const updated = await db.updateMentorshipRequest(id, {
      status: status as any,
      alumniNote,
    });

    if (user.role === 'alumni' && (status === 'accepted' || status === 'rejected')) {
      await db.createNotification({
        userId: existing.studentId,
        title: `Mentorship Request ${status === 'accepted' ? 'Accepted' : 'Declined'}`,
        message: `${user.fullName} ${status === 'accepted' ? 'accepted' : 'declined'} your request "${existing.topic}".`,
        type: 'request',
        isRead: false,
        link: '/requests',
      });
    }

    res.json({ request: updated });
  } catch (err) {
    console.error('Update mentorship request error:', err);
    res.status(500).json({ error: 'Unable to update mentorship request.' });
  }
});

export default router;
