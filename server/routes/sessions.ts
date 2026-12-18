import { Router } from 'express';
import { requireAuth, sanitizeUrl, type AuthenticatedRequest } from '../config/auth.ts';
import { db } from '../db/repository.ts';

const router = Router();

router.get('/', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const user = req.user!;
    const [sessions, users, alumniProfiles, studentProfiles] = await Promise.all([
      db.listSessions(),
      db.listUsers(),
      db.listAlumniProfiles(),
      db.listStudentProfiles(),
    ]);

    const userMap = new Map(users.map((u) => [u._id, u]));
    const alumniMap = new Map(alumniProfiles.map((p) => [p.userId, p]));
    const studentMap = new Map(studentProfiles.map((p) => [p.userId, p]));

    const visible = sessions.filter((s) => {
      if (user.role === 'admin') return true;
      if (user.role === 'student') return s.studentId === user.userId;
      return s.alumniId === user.userId;
    });

    const enriched = visible.map((s) => {
      const student = userMap.get(s.studentId);
      const sProfile = studentMap.get(s.studentId);
      const alumni = userMap.get(s.alumniId);
      const aProfile = alumniMap.get(s.alumniId);

      return {
        ...s,
        studentName: student?.fullName || 'Student',
        studentDepartment: sProfile?.department || '',
        alumniName: alumni?.fullName || 'Alumni Mentor',
        alumniCompany: aProfile?.company || '',
        alumniDesignation: aProfile?.designation || '',
        alumniAvatar: alumni?.avatarUrl || '',
      };
    });

    res.json({ sessions: enriched });
  } catch (err) {
    console.error('List sessions error:', err);
    res.status(500).json({ error: 'Unable to load mentorship sessions.' });
  }
});

router.post('/', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const user = req.user!;
    if (user.role !== 'student' && user.role !== 'alumni') {
      res.status(403).json({ error: 'Only students and alumni can schedule sessions.' });
      return;
    }

    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const scheduledDate = typeof req.body?.scheduledDate === 'string' ? req.body.scheduledDate.trim() : '';
    const scheduledTime = typeof req.body?.scheduledTime === 'string' ? req.body.scheduledTime.trim() : '';
    const durationMinutes = Number(req.body?.durationMinutes ?? 45);
    const meetingType = typeof req.body?.meetingType === 'string' ? req.body.meetingType.trim() : 'video';
    const meetingLink = sanitizeUrl(req.body?.meetingLink);
    const agenda = typeof req.body?.agenda === 'string' ? req.body.agenda.trim() : '';
    const requestId = typeof req.body?.requestId === 'string' ? req.body.requestId.trim() : undefined;

    const studentId = user.role === 'student' ? user.userId : String(req.body?.studentId || '').trim();
    const alumniId = user.role === 'alumni' ? user.userId : String(req.body?.alumniId || '').trim();

    if (!studentId || !alumniId || !title || !scheduledDate || !scheduledTime) {
      res.status(400).json({ error: 'Participant, session title, date, and time are required.' });
      return;
    }

    if (!['video', 'in-person', 'phone'].includes(meetingType)) {
      res.status(400).json({ error: 'Invalid meeting type.' });
      return;
    }

    const [studentUser, alumniUser] = await Promise.all([db.findUserById(studentId), db.findUserById(alumniId)]);
    if (!studentUser || !alumniUser || studentUser.role !== 'student' || alumniUser.role !== 'alumni') {
      res.status(404).json({ error: 'Selected session participant not found.' });
      return;
    }

    const created = await db.createSession({
      studentId,
      alumniId,
      requestId: requestId || undefined,
      title,
      scheduledDate,
      scheduledTime,
      durationMinutes: [30, 45, 60].includes(durationMinutes) ? durationMinutes : 45,
      meetingType: meetingType as 'video' | 'in-person' | 'phone',
      meetingLink:
        meetingType === 'video' && !meetingLink
          ? `https://meet.alumniconnect.edu/${studentId.slice(-4)}-${alumniId.slice(-4)}`
          : meetingLink,
      agenda,
      notes: '',
      status: 'scheduled',
    });

    const recipientId = user.role === 'student' ? alumniId : studentId;
    await db.createNotification({
      userId: recipientId,
      title: 'New Mentorship Session Booked',
      message: `${user.fullName} scheduled "${title}" on ${scheduledDate} at ${scheduledTime}.`,
      type: 'session',
      isRead: false,
      link: '/sessions',
    });

    res.status(201).json({ session: created });
  } catch (err) {
    console.error('Create session error:', err);
    res.status(500).json({ error: 'Failed to schedule session.' });
  }
});

router.patch('/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const session = await db.findSessionById(req.params.id);
    if (!session) {
      res.status(404).json({ error: 'Session not found.' });
      return;
    }

    const user = req.user!;
    const isParticipant = session.studentId === user.userId || session.alumniId === user.userId;
    if (user.role !== 'admin' && !isParticipant) {
      res.status(403).json({ error: 'You do not have permission to modify this session.' });
      return;
    }

    const patch: any = {};
    if (typeof req.body?.status === 'string' && ['scheduled', 'completed', 'cancelled'].includes(req.body.status)) {
      patch.status = req.body.status;
    }
    if (typeof req.body?.notes === 'string') {
      patch.notes = req.body.notes.trim();
    }
    if (typeof req.body?.scheduledDate === 'string' && req.body.scheduledDate.trim()) {
      patch.scheduledDate = req.body.scheduledDate.trim();
    }
    if (typeof req.body?.scheduledTime === 'string' && req.body.scheduledTime.trim()) {
      patch.scheduledTime = req.body.scheduledTime.trim();
    }

    const updated = await db.updateSession(session._id, patch);

    if (patch.status && patch.status !== session.status) {
      const otherUserId = user.userId === session.studentId ? session.alumniId : session.studentId;
      await db.createNotification({
        userId: otherUserId,
        title: `Session ${patch.status === 'completed' ? 'Completed' : 'Cancelled'}`,
        message: `${user.fullName} marked "${session.title}" as ${patch.status}.`,
        type: 'session',
        isRead: false,
        link: '/sessions',
      });
    }

    res.json({ session: updated });
  } catch (err) {
    console.error('Update session error:', err);
    res.status(500).json({ error: 'Unable to update session.' });
  }
});

export default router;
