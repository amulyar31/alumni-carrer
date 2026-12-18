import { Router } from 'express';
import {
  requireAuth,
  requireRole,
  sanitizeUrl,
  verifyToken,
  type AuthenticatedRequest,
} from '../config/auth.ts';
import { db } from '../db/repository.ts';

const router = Router();

function parseSkills(input: unknown): string[] {
  if (Array.isArray(input)) {
    return input.filter((s): s is string => typeof s === 'string').map((s) => s.trim()).filter(Boolean).slice(0, 15);
  }
  if (typeof input === 'string') {
    return input.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 15);
  }
  return [];
}

router.get('/', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    const viewer = authHeader?.startsWith('Bearer ') ? verifyToken(authHeader.slice(7).trim()) : null;

    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const type = typeof req.query.type === 'string' ? req.query.type.trim() : '';
    const mode = typeof req.query.mode === 'string' ? req.query.mode.trim() : '';
    const department = typeof req.query.department === 'string' ? req.query.department.trim() : '';
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';

    const [opps, users, alumniProfiles] = await Promise.all([
      db.listOpportunities(),
      db.listUsers(),
      db.listAlumniProfiles(),
    ]);

    const userMap = new Map(users.map((u) => [u._id, u]));
    const alumniMap = new Map(alumniProfiles.map((p) => [p.userId, p]));

    let filtered = opps;
    if (type && type !== 'all') {
      filtered = filtered.filter((o) => o.type === type);
    }
    if (mode && mode !== 'all') {
      filtered = filtered.filter((o) => o.mode === mode);
    }
    if (department && department !== 'All') {
      filtered = filtered.filter((o) => o.department.toLowerCase() === department.toLowerCase());
    }
    if (status && status !== 'all') {
      filtered = filtered.filter((o) => o.status === status);
    }
    if (q) {
      filtered = filtered.filter(
        (o) =>
          o.title.toLowerCase().includes(q) ||
          o.company.toLowerCase().includes(q) ||
          o.location.toLowerCase().includes(q) ||
          o.skillsRequired.some((s) => s.toLowerCase().includes(q))
      );
    }

    const enriched = filtered.map((o) => {
      const poster = userMap.get(o.postedBy);
      const posterProfile = alumniMap.get(o.postedBy);
      const canSeeApplicants =
        viewer && (viewer.role === 'admin' || (viewer.role === 'alumni' && viewer.userId === o.postedBy));

      return {
        _id: o._id,
        postedBy: o.postedBy,
        posterName: poster?.fullName || 'Alumni Mentor',
        posterDesignation: posterProfile?.designation || '',
        posterVerified: posterProfile?.isVerified ?? false,
        title: o.title,
        company: o.company,
        type: o.type,
        location: o.location,
        mode: o.mode,
        department: o.department,
        skillsRequired: o.skillsRequired,
        stipendOrSalary: o.stipendOrSalary,
        deadline: o.deadline,
        description: o.description,
        status: o.status,
        createdAt: o.createdAt,
        applicantCount: o.applicants.length,
        hasApplied: viewer ? o.applicants.some((a) => a.studentId === viewer.userId) : false,
        applicants: canSeeApplicants
          ? o.applicants.map((a) => ({
              ...a,
              studentName: userMap.get(a.studentId)?.fullName || 'Student',
              studentEmail: userMap.get(a.studentId)?.email || '',
            }))
          : undefined,
      };
    });

    res.json({ opportunities: enriched });
  } catch (err) {
    console.error('List opportunities error:', err);
    res.status(500).json({ error: 'Unable to load opportunities.' });
  }
});

router.post('/', requireAuth, requireRole('alumni', 'admin'), async (req: AuthenticatedRequest, res) => {
  try {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const company = typeof req.body?.company === 'string' ? req.body.company.trim() : '';
    const type = typeof req.body?.type === 'string' ? req.body.type.trim() : 'internship';
    const location = typeof req.body?.location === 'string' ? req.body.location.trim() : '';
    const mode = typeof req.body?.mode === 'string' ? req.body.mode.trim() : 'hybrid';
    const department = typeof req.body?.department === 'string' ? req.body.department.trim() : '';
    const skillsRequired = parseSkills(req.body?.skillsRequired);
    const stipendOrSalary = typeof req.body?.stipendOrSalary === 'string' ? req.body.stipendOrSalary.trim() : '';
    const deadline = typeof req.body?.deadline === 'string' ? req.body.deadline.trim() : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';

    if (!title || !company || !location || !department || !deadline || !description) {
      res.status(400).json({ error: 'Title, company, location, department, deadline, and description are required.' });
      return;
    }

    if (!['internship', 'full-time', 'part-time'].includes(type)) {
      res.status(400).json({ error: 'Invalid opportunity type.' });
      return;
    }
    if (!['remote', 'hybrid', 'onsite'].includes(mode)) {
      res.status(400).json({ error: 'Invalid work mode.' });
      return;
    }

    const created = await db.createOpportunity({
      postedBy: req.user!.userId,
      title,
      company,
      type: type as 'internship' | 'full-time' | 'part-time',
      location,
      mode: mode as 'remote' | 'hybrid' | 'onsite',
      department,
      skillsRequired,
      stipendOrSalary,
      deadline,
      description,
      status: 'active',
    });

    res.status(201).json({ opportunity: created });
  } catch (err) {
    console.error('Create opportunity error:', err);
    res.status(500).json({ error: 'Unable to publish opportunity.' });
  }
});

router.patch('/:id', requireAuth, requireRole('alumni', 'admin'), async (req: AuthenticatedRequest, res) => {
  try {
    const opp = await db.findOpportunityById(req.params.id);
    if (!opp) {
      res.status(404).json({ error: 'Opportunity not found.' });
      return;
    }
    if (req.user!.role !== 'admin' && opp.postedBy !== req.user!.userId) {
      res.status(403).json({ error: 'You can only manage opportunities you posted.' });
      return;
    }

    const status = req.body?.status === 'closed' ? 'closed' : 'active';
    const updated = await db.updateOpportunity(opp._id, { status });
    res.json({ opportunity: updated });
  } catch (err) {
    console.error('Update opportunity error:', err);
    res.status(500).json({ error: 'Unable to update opportunity.' });
  }
});

router.post('/:id/apply', requireAuth, requireRole('student'), async (req: AuthenticatedRequest, res) => {
  try {
    const opp = await db.findOpportunityById(req.params.id);
    if (!opp) {
      res.status(404).json({ error: 'Opportunity not found.' });
      return;
    }
    if (opp.status !== 'active') {
      res.status(400).json({ error: 'This opportunity is no longer accepting applications.' });
      return;
    }

    const studentId = req.user!.userId;
    if (opp.applicants.some((a) => a.studentId === studentId)) {
      res.status(409).json({ error: 'You have already applied to this opportunity.' });
      return;
    }

    const coverNote = typeof req.body?.coverNote === 'string' ? req.body.coverNote.trim() : '';
    const resumeLink = sanitizeUrl(req.body?.resumeLink);

    if (!coverNote || coverNote.length < 10) {
      res.status(400).json({ error: 'Please include a brief cover note (at least 10 characters).' });
      return;
    }

    const updatedApplicants = [
      ...opp.applicants,
      {
        studentId,
        coverNote,
        resumeLink,
        status: 'submitted' as const,
        appliedAt: new Date().toISOString(),
      },
    ];

    await db.updateOpportunity(opp._id, { applicants: updatedApplicants });

    await db.createNotification({
      userId: opp.postedBy,
      title: 'New Opportunity Application',
      message: `${req.user!.fullName} applied for ${opp.title} at ${opp.company}.`,
      type: 'opportunity',
      isRead: false,
      link: '/opportunities',
    });

    res.status(201).json({ message: 'Application submitted successfully.' });
  } catch (err) {
    console.error('Apply opportunity error:', err);
    res.status(500).json({ error: 'Failed to submit application.' });
  }
});

export default router;
