import { Router } from 'express';
import { requireAuth, requireRole, sanitizeUrl, type AuthenticatedRequest } from '../config/auth.ts';
import { db } from '../db/repository.ts';

const router = Router();

function parseStringList(input: unknown): string[] {
  if (Array.isArray(input)) {
    return input.filter((x): x is string => typeof x === 'string').map((s) => s.trim()).filter(Boolean).slice(0, 20);
  }
  if (typeof input === 'string') {
    return input.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 20);
  }
  return [];
}

router.get('/profile', requireAuth, requireRole('alumni'), async (req: AuthenticatedRequest, res) => {
  const user = await db.findUserById(req.user!.userId);
  const profile = await db.findAlumniProfileByUserId(req.user!.userId);
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  res.json({
    user: { _id: user._id, email: user.email, fullName: user.fullName, role: user.role, avatarUrl: user.avatarUrl },
    profile,
  });
});

router.put('/profile', requireAuth, requireRole('alumni'), async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const existing = await db.findAlumniProfileByUserId(userId);
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const department = typeof req.body?.department === 'string' ? req.body.department.trim() : '';
    const company = typeof req.body?.company === 'string' ? req.body.company.trim() : '';
    const designation = typeof req.body?.designation === 'string' ? req.body.designation.trim() : '';
    const industry = typeof req.body?.industry === 'string' ? req.body.industry.trim() : 'Technology';
    const graduationYear = Number(req.body?.graduationYear);
    const experienceYears = Number(req.body?.experienceYears ?? 1);
    const location = typeof req.body?.location === 'string' ? req.body.location.trim() : '';
    const skills = parseStringList(req.body?.skills);
    const availabilitySlots = parseStringList(req.body?.availabilitySlots);
    const bio = typeof req.body?.bio === 'string' ? req.body.bio.trim() : '';
    const careerAdvice = typeof req.body?.careerAdvice === 'string' ? req.body.careerAdvice.trim() : '';
    const availableForMentorship =
      typeof req.body?.availableForMentorship === 'boolean' ? req.body.availableForMentorship : true;
    const linkedinUrl = sanitizeUrl(req.body?.linkedinUrl);

    if (!fullName || !department || !company || !designation) {
      res.status(400).json({ error: 'Full name, department, company, and designation are required.' });
      return;
    }

    const updatedUser = await db.updateUser(userId, { fullName });
    const updatedProfile = await db.upsertAlumniProfile(userId, {
      department,
      company,
      designation,
      industry,
      graduationYear: Number.isInteger(graduationYear) ? graduationYear : existing?.graduationYear ?? 2018,
      experienceYears: Number.isFinite(experienceYears) && experienceYears >= 0 ? experienceYears : 1,
      location,
      skills,
      availabilitySlots,
      bio,
      careerAdvice,
      availableForMentorship,
      linkedinUrl,
      // Preserve admin-controlled verification fields
      isVerified: existing?.isVerified ?? false,
      verificationStatus: existing?.verificationStatus ?? 'pending',
    });

    res.json({
      user: updatedUser
        ? {
            _id: updatedUser._id,
            email: updatedUser.email,
            fullName: updatedUser.fullName,
            role: updatedUser.role,
            avatarUrl: updatedUser.avatarUrl,
          }
        : null,
      profile: updatedProfile,
    });
  } catch (err) {
    console.error('Update alumni profile error:', err);
    res.status(500).json({ error: 'Failed to update alumni profile.' });
  }
});

router.get('/dashboard', requireAuth, requireRole('alumni'), async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const [profile, allRequests, allSessions, allOpportunities, allUsers, studentProfiles] = await Promise.all([
      db.findAlumniProfileByUserId(userId),
      db.listMentorshipRequests(),
      db.listSessions(),
      db.listOpportunities(),
      db.listUsers(),
      db.listStudentProfiles(),
    ]);

    const userMap = new Map(allUsers.map((u) => [u._id, u]));
    const studentMap = new Map(studentProfiles.map((p) => [p.userId, p]));

    const incomingRequests = allRequests
      .filter((r) => r.alumniId === userId)
      .map((r) => {
        const student = userMap.get(r.studentId);
        const sProfile = studentMap.get(r.studentId);
        return {
          ...r,
          studentName: student?.fullName || 'Student',
          studentDepartment: sProfile?.department || '',
          studentGradYear: sProfile?.graduationYear || 2027,
        };
      });

    const mySessions = allSessions
      .filter((s) => s.alumniId === userId)
      .map((s) => {
        const student = userMap.get(s.studentId);
        const sProfile = studentMap.get(s.studentId);
        return {
          ...s,
          studentName: student?.fullName || 'Student',
          studentDepartment: sProfile?.department || '',
        };
      });

    const myOpportunities = allOpportunities
      .filter((o) => o.postedBy === userId)
      .map((o) => ({
        _id: o._id,
        title: o.title,
        company: o.company,
        type: o.type,
        status: o.status,
        deadline: o.deadline,
        applicantCount: o.applicants.length,
      }));

    res.json({
      stats: {
        pendingRequests: incomingRequests.filter((r) => r.status === 'pending').length,
        activeMentees: incomingRequests.filter((r) => r.status === 'accepted').length,
        upcomingSessions: mySessions.filter((s) => s.status === 'scheduled').length,
        postedOpportunities: myOpportunities.length,
      },
      profile,
      incomingRequests: incomingRequests.slice(0, 6),
      upcomingSessions: mySessions.filter((s) => s.status === 'scheduled').slice(0, 5),
      myOpportunities,
    });
  } catch (err) {
    console.error('Alumni dashboard error:', err);
    res.status(500).json({ error: 'Unable to load alumni dashboard.' });
  }
});

export default router;
