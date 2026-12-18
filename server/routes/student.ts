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

router.get('/profile', requireAuth, requireRole('student'), async (req: AuthenticatedRequest, res) => {
  const user = await db.findUserById(req.user!.userId);
  const profile = await db.findStudentProfileByUserId(req.user!.userId);
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  res.json({
    user: { _id: user._id, email: user.email, fullName: user.fullName, role: user.role, avatarUrl: user.avatarUrl },
    profile,
  });
});

router.put('/profile', requireAuth, requireRole('student'), async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const department = typeof req.body?.department === 'string' ? req.body.department.trim() : '';
    const degree = typeof req.body?.degree === 'string' ? req.body.degree.trim() : 'B.Tech';
    const graduationYear = Number(req.body?.graduationYear);
    const cgpa = typeof req.body?.cgpa === 'string' ? req.body.cgpa.trim() : '';
    const skills = parseStringList(req.body?.skills);
    const careerInterests = parseStringList(req.body?.careerInterests);
    const bio = typeof req.body?.bio === 'string' ? req.body.bio.trim() : '';
    const linkedinUrl = sanitizeUrl(req.body?.linkedinUrl);
    const resumeUrl = sanitizeUrl(req.body?.resumeUrl);

    if (!fullName || !department) {
      res.status(400).json({ error: 'Full name and department are required.' });
      return;
    }

    const updatedUser = await db.updateUser(userId, { fullName });
    const updatedProfile = await db.upsertStudentProfile(userId, {
      department,
      degree: degree || 'B.Tech',
      graduationYear: Number.isInteger(graduationYear) ? graduationYear : 2027,
      cgpa,
      skills,
      careerInterests,
      bio,
      linkedinUrl,
      resumeUrl,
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
    console.error('Update student profile error:', err);
    res.status(500).json({ error: 'Failed to update student profile.' });
  }
});

router.get('/dashboard', requireAuth, requireRole('student'), async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const [profile, allRequests, allSessions, allOpportunities, allUsers, alumniProfiles, allAdvice] = await Promise.all([
      db.findStudentProfileByUserId(userId),
      db.listMentorshipRequests(),
      db.listSessions(),
      db.listOpportunities(),
      db.listUsers(),
      db.listAlumniProfiles(),
      db.listCareerAdvice(),
    ]);

    const userMap = new Map(allUsers.map((u) => [u._id, u]));
    const alumniMap = new Map(alumniProfiles.map((p) => [p.userId, p]));

    const myRequests = allRequests
      .filter((r) => r.studentId === userId)
      .map((r) => {
        const mentor = userMap.get(r.alumniId);
        const mentorProfile = alumniMap.get(r.alumniId);
        return {
          ...r,
          mentorName: mentor?.fullName || 'Alumni Mentor',
          mentorCompany: mentorProfile?.company || '',
          mentorDesignation: mentorProfile?.designation || '',
          mentorAvatar: mentor?.avatarUrl || '',
        };
      });

    const mySessions = allSessions
      .filter((s) => s.studentId === userId)
      .map((s) => {
        const mentor = userMap.get(s.alumniId);
        const mentorProfile = alumniMap.get(s.alumniId);
        return {
          ...s,
          mentorName: mentor?.fullName || 'Alumni Mentor',
          mentorCompany: mentorProfile?.company || '',
          mentorAvatar: mentor?.avatarUrl || '',
        };
      });

    const appliedCount = allOpportunities.filter((o) =>
      o.applicants.some((a) => a.studentId === userId)
    ).length;

    const latestOpportunities = allOpportunities
      .filter((o) => o.status === 'active')
      .slice(0, 4)
      .map((o) => ({
        _id: o._id,
        title: o.title,
        company: o.company,
        type: o.type,
        mode: o.mode,
        location: o.location,
        deadline: o.deadline,
        stipendOrSalary: o.stipendOrSalary,
        hasApplied: o.applicants.some((a) => a.studentId === userId),
      }));

    const recommendedGuidance = allAdvice.slice(0, 3).map((a) => ({
      _id: a._id,
      title: a.title,
      category: a.category,
      summary: a.summary,
      readTimeMinutes: a.readTimeMinutes,
      authorName: userMap.get(a.authorId)?.fullName || 'Alumni Mentor',
      authorCompany: alumniMap.get(a.authorId)?.company || '',
    }));

    // Recommend verified mentors matching student department or skills
    const recommendedMentors = alumniProfiles
      .filter((p) => p.isVerified && p.availableForMentorship)
      .map((p) => {
        const u = userMap.get(p.userId);
        if (!u || !u.isActive) return null;
        let score = 0;
        if (profile && p.department === profile.department) score += 3;
        if (profile) {
          const overlap = p.skills.filter((s) =>
            profile.skills.some((sk) => sk.toLowerCase() === s.toLowerCase())
          ).length;
          score += overlap;
        }
        return {
          userId: u._id,
          fullName: u.fullName,
          avatarUrl: u.avatarUrl,
          company: p.company,
          designation: p.designation,
          department: p.department,
          graduationYear: p.graduationYear,
          experienceYears: p.experienceYears,
          skills: p.skills,
          score,
        };
      })
      .filter((m): m is NonNullable<typeof m> => Boolean(m))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    res.json({
      stats: {
        sentRequests: myRequests.length,
        acceptedRequests: myRequests.filter((r) => r.status === 'accepted').length,
        pendingRequests: myRequests.filter((r) => r.status === 'pending').length,
        upcomingSessions: mySessions.filter((s) => s.status === 'scheduled').length,
        applicationsSubmitted: appliedCount,
      },
      profile,
      recentRequests: myRequests.slice(0, 5),
      upcomingSessions: mySessions.filter((s) => s.status === 'scheduled').slice(0, 5),
      recommendedMentors,
      latestOpportunities,
      recommendedGuidance,
    });
  } catch (err) {
    console.error('Student dashboard error:', err);
    res.status(500).json({ error: 'Unable to load student dashboard.' });
  }
});

export default router;
