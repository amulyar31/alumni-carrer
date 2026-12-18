import { Router } from 'express';
import { db } from '../db/repository.ts';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const department = typeof req.query.department === 'string' ? req.query.department.trim() : '';
    const company = typeof req.query.company === 'string' ? req.query.company.trim().toLowerCase() : '';
    const skill = typeof req.query.skill === 'string' ? req.query.skill.trim().toLowerCase() : '';
    const minExp = Number(req.query.minExperience ?? 0);
    const verifiedOnly = req.query.verifiedOnly === 'true';
    const availableOnly = req.query.availableOnly === 'true';

    const [users, profiles] = await Promise.all([db.listUsers(), db.listAlumniProfiles()]);
    const userMap = new Map(users.map((u) => [u._id, u]));

    let mentors = profiles
      .map((profile) => {
        const user = userMap.get(profile.userId);
        if (!user || !user.isActive || user.role !== 'alumni') return null;
        return {
          userId: user._id,
          fullName: user.fullName,
          avatarUrl: user.avatarUrl,
          graduationYear: profile.graduationYear,
          department: profile.department,
          company: profile.company,
          designation: profile.designation,
          industry: profile.industry,
          experienceYears: profile.experienceYears,
          location: profile.location,
          skills: profile.skills,
          bio: profile.bio,
          careerAdvice: profile.careerAdvice,
          isVerified: profile.isVerified,
          verificationStatus: profile.verificationStatus,
          availableForMentorship: profile.availableForMentorship,
          availabilitySlots: profile.availabilitySlots,
          linkedinUrl: profile.linkedinUrl,
        };
      })
      .filter((m): m is NonNullable<typeof m> => Boolean(m));

    if (verifiedOnly) {
      mentors = mentors.filter((m) => m.isVerified);
    }
    if (availableOnly) {
      mentors = mentors.filter((m) => m.availableForMentorship);
    }
    if (department && department !== 'All') {
      mentors = mentors.filter((m) => m.department.toLowerCase() === department.toLowerCase());
    }
    if (company) {
      mentors = mentors.filter((m) => m.company.toLowerCase().includes(company));
    }
    if (skill) {
      mentors = mentors.filter((m) => m.skills.some((s) => s.toLowerCase().includes(skill)));
    }
    if (Number.isFinite(minExp) && minExp > 0) {
      mentors = mentors.filter((m) => m.experienceYears >= minExp);
    }
    if (q) {
      mentors = mentors.filter(
        (m) =>
          m.fullName.toLowerCase().includes(q) ||
          m.company.toLowerCase().includes(q) ||
          m.designation.toLowerCase().includes(q) ||
          m.department.toLowerCase().includes(q) ||
          m.industry.toLowerCase().includes(q) ||
          m.skills.some((s) => s.toLowerCase().includes(q))
      );
    }

    // Verified mentors first, then higher experience
    mentors.sort((a, b) => Number(b.isVerified) - Number(a.isVerified) || b.experienceYears - a.experienceYears);

    res.json({ mentors });
  } catch (err) {
    console.error('Mentor directory error:', err);
    res.status(500).json({ error: 'Unable to load mentor directory.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const [user, profile, adviceList, opportunities] = await Promise.all([
      db.findUserById(id),
      db.findAlumniProfileByUserId(id),
      db.listCareerAdvice(),
      db.listOpportunities(),
    ]);

    if (!user || !profile || user.role !== 'alumni' || !user.isActive) {
      res.status(404).json({ error: 'Mentor profile not found.' });
      return;
    }

    const mentorAdvice = adviceList.filter((a) => a.authorId === user._id);
    const mentorOpportunities = opportunities
      .filter((o) => o.postedBy === user._id && o.status === 'active')
      .map((o) => ({
        _id: o._id,
        title: o.title,
        company: o.company,
        type: o.type,
        location: o.location,
        mode: o.mode,
        deadline: o.deadline,
      }));

    res.json({
      mentor: {
        userId: user._id,
        fullName: user.fullName,
        avatarUrl: user.avatarUrl,
        graduationYear: profile.graduationYear,
        department: profile.department,
        company: profile.company,
        designation: profile.designation,
        industry: profile.industry,
        experienceYears: profile.experienceYears,
        location: profile.location,
        skills: profile.skills,
        bio: profile.bio,
        careerAdvice: profile.careerAdvice,
        isVerified: profile.isVerified,
        verificationStatus: profile.verificationStatus,
        availableForMentorship: profile.availableForMentorship,
        availabilitySlots: profile.availabilitySlots,
        linkedinUrl: profile.linkedinUrl,
      },
      advice: mentorAdvice,
      opportunities: mentorOpportunities,
    });
  } catch (err) {
    console.error('Mentor detail error:', err);
    res.status(500).json({ error: 'Unable to load mentor profile.' });
  }
});

export default router;
