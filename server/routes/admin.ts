import { Router } from 'express';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../config/auth.ts';
import { db } from '../db/repository.ts';
import { getDatabaseMode } from '../db/connection.ts';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/overview', async (_req: AuthenticatedRequest, res) => {
  try {
    const [users, studentProfiles, alumniProfiles, requests, opportunities, sessions, advice] =
      await Promise.all([
        db.listUsers(),
        db.listStudentProfiles(),
        db.listAlumniProfiles(),
        db.listMentorshipRequests(),
        db.listOpportunities(),
        db.listSessions(),
        db.listCareerAdvice(),
      ]);

    const userMap = new Map(users.map((u) => [u._id, u]));
    const alumniMap = new Map(alumniProfiles.map((p) => [p.userId, p]));
    const studentMap = new Map(studentProfiles.map((p) => [p.userId, p]));

    const accounts = users
      .filter((u) => u.role !== 'admin')
      .map((u) => {
        const aProf = alumniMap.get(u._id);
        const sProf = studentMap.get(u._id);
        return {
          _id: u._id,
          fullName: u.fullName,
          email: u.email,
          role: u.role,
          isActive: u.isActive,
          createdAt: u.createdAt,
          department: aProf?.department || sProf?.department || '',
          company: aProf?.company || '',
          designation: aProf?.designation || '',
          graduationYear: aProf?.graduationYear || sProf?.graduationYear || null,
          verificationStatus: aProf?.verificationStatus || null,
          isVerified: aProf?.isVerified ?? null,
        };
      });

    const verificationQueue = alumniProfiles
      .map((p) => {
        const u = userMap.get(p.userId);
        if (!u) return null;
        return {
          userId: u._id,
          fullName: u.fullName,
          email: u.email,
          department: p.department,
          graduationYear: p.graduationYear,
          company: p.company,
          designation: p.designation,
          experienceYears: p.experienceYears,
          linkedinUrl: p.linkedinUrl,
          verificationStatus: p.verificationStatus,
          isVerified: p.isVerified,
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));

    // Department statistics
    const deptCounts: Record<string, { students: number; alumni: number }> = {};
    for (const s of studentProfiles) {
      if (!deptCounts[s.department]) deptCounts[s.department] = { students: 0, alumni: 0 };
      deptCounts[s.department].students += 1;
    }
    for (const a of alumniProfiles) {
      if (!deptCounts[a.department]) deptCounts[a.department] = { students: 0, alumni: 0 };
      deptCounts[a.department].alumni += 1;
    }

    const enrichedRequests = requests.map((r) => ({
      ...r,
      studentName: userMap.get(r.studentId)?.fullName || 'Student',
      alumniName: userMap.get(r.alumniId)?.fullName || 'Alumni',
      alumniCompany: alumniMap.get(r.alumniId)?.company || '',
    }));

    const enrichedOpportunities = opportunities.map((o) => ({
      _id: o._id,
      title: o.title,
      company: o.company,
      type: o.type,
      mode: o.mode,
      department: o.department,
      status: o.status,
      deadline: o.deadline,
      applicantCount: o.applicants.length,
      posterName: userMap.get(o.postedBy)?.fullName || 'Alumni',
    }));

    res.json({
      dbMode: getDatabaseMode(),
      stats: {
        totalStudents: users.filter((u) => u.role === 'student').length,
        totalAlumni: users.filter((u) => u.role === 'alumni').length,
        verifiedAlumni: alumniProfiles.filter((p) => p.isVerified).length,
        pendingVerifications: alumniProfiles.filter((p) => p.verificationStatus === 'pending').length,
        totalRequests: requests.length,
        acceptedRequests: requests.filter((r) => r.status === 'accepted').length,
        activeOpportunities: opportunities.filter((o) => o.status === 'active').length,
        totalApplications: opportunities.reduce((sum, o) => sum + o.applicants.length, 0),
        scheduledSessions: sessions.filter((s) => s.status === 'scheduled').length,
        completedSessions: sessions.filter((s) => s.status === 'completed').length,
        guidanceArticles: advice.length,
      },
      departmentBreakdown: Object.entries(deptCounts).map(([department, counts]) => ({
        department,
        ...counts,
      })),
      accounts,
      verificationQueue,
      requests: enrichedRequests,
      opportunities: enrichedOpportunities,
    });
  } catch (err) {
    console.error('Admin overview error:', err);
    res.status(500).json({ error: 'Unable to load administrator overview.' });
  }
});

router.patch('/alumni/:userId/verify', async (req, res) => {
  try {
    const userId = req.params.userId;
    const status = req.body?.verificationStatus;
    if (status !== 'verified' && status !== 'rejected' && status !== 'pending') {
      res.status(400).json({ error: 'Invalid verification status.' });
      return;
    }

    const profile = await db.findAlumniProfileByUserId(userId);
    if (!profile) {
      res.status(404).json({ error: 'Alumni profile not found.' });
      return;
    }

    const updated = await db.upsertAlumniProfile(userId, {
      isVerified: status === 'verified',
      verificationStatus: status,
    });

    await db.createNotification({
      userId,
      title:
        status === 'verified'
          ? 'Alumni Profile Verified'
          : status === 'rejected'
          ? 'Verification Requires Review'
          : 'Verification Status Updated',
      message:
        status === 'verified'
          ? 'Your alumni profile is now verified and featured in the Mentor Directory.'
          : 'An administrator updated your profile verification status.',
      type: 'verification',
      isRead: false,
      link: '/dashboard/alumni',
    });

    res.json({ profile: updated });
  } catch (err) {
    console.error('Verify alumni error:', err);
    res.status(500).json({ error: 'Failed to update alumni verification.' });
  }
});

router.patch('/users/:userId/status', async (req, res) => {
  try {
    const userId = req.params.userId;
    const isActive = Boolean(req.body?.isActive);
    const target = await db.findUserById(userId);
    if (!target || target.role === 'admin') {
      res.status(404).json({ error: 'User account not found.' });
      return;
    }

    const updated = await db.updateUser(userId, { isActive });
    res.json({
      user: updated
        ? {
            _id: updated._id,
            fullName: updated.fullName,
            email: updated.email,
            role: updated.role,
            isActive: updated.isActive,
          }
        : null,
    });
  } catch (err) {
    console.error('Toggle user status error:', err);
    res.status(500).json({ error: 'Unable to update user status.' });
  }
});

export default router;
