import { Router } from 'express';
import {
  hashPassword,
  verifyPassword,
  signToken,
  requireAuth,
  timingSafeCompare,
  sanitizeUrl,
  type AuthenticatedRequest,
} from '../config/auth.ts';
import { db } from '../db/repository.ts';
import { getDatabaseMode } from '../db/connection.ts';

const router = Router();

function parseStringArray(input: unknown): string[] {
  if (Array.isArray(input)) {
    return input
      .filter((v): v is string => typeof v === 'string')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);
  }
  if (typeof input === 'string') {
    return input
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);
  }
  return [];
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

router.get('/admin-status', async (_req, res) => {
  const hasEnvPasscode = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
  const hasClaimedAdmin = await db.hasAdminUser();
  res.json({
    hasEnvPasscode,
    hasClaimedAdmin,
    dbMode: getDatabaseMode(),
  });
});

router.post('/register/student', async (req, res) => {
  try {
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const department = typeof req.body?.department === 'string' ? req.body.department.trim() : '';
    const degree = typeof req.body?.degree === 'string' ? req.body.degree.trim() : 'B.Tech';
    const graduationYear = Number(req.body?.graduationYear);
    const cgpa = typeof req.body?.cgpa === 'string' ? req.body.cgpa.trim() : '';
    const skills = parseStringArray(req.body?.skills);
    const careerInterests = parseStringArray(req.body?.careerInterests);
    const bio = typeof req.body?.bio === 'string' ? req.body.bio.trim() : '';
    const linkedinUrl = sanitizeUrl(req.body?.linkedinUrl);
    const resumeUrl = sanitizeUrl(req.body?.resumeUrl);

    if (!fullName || fullName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }
    if (!department) {
      res.status(400).json({ error: 'Please select your academic department.' });
      return;
    }
    if (!Number.isInteger(graduationYear) || graduationYear < 2024 || graduationYear > 2035) {
      res.status(400).json({ error: 'Please enter a valid expected graduation year (2024–2035).' });
      return;
    }

    const existing = await db.findUserByEmail(email);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const passwordHash = await hashPassword(password);
    const user = await db.createUser({
      email,
      passwordHash,
      fullName,
      role: 'student',
      avatarUrl: '',
      isActive: true,
    });

    const profile = await db.upsertStudentProfile(user._id, {
      department,
      degree: degree || 'B.Tech',
      graduationYear,
      cgpa,
      skills,
      careerInterests,
      bio,
      linkedinUrl,
      resumeUrl,
    });

    await db.createNotification({
      userId: user._id,
      title: 'Welcome to AlumniConnect',
      message: 'Your student profile is ready. Browse verified alumni mentors and book your first guidance session.',
      type: 'system',
      isRead: false,
      link: '/mentors',
    });

    const token = signToken({
      userId: user._id,
      email: user.email,
      role: 'student',
      fullName: user.fullName,
    });

    res.status(201).json({
      token,
      user: {
        _id: user._id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        avatarUrl: user.avatarUrl,
      },
      profile,
    });
  } catch (err) {
    console.error('Student registration error:', err);
    res.status(500).json({ error: 'Unable to complete registration right now.' });
  }
});

router.post('/register/alumni', async (req, res) => {
  try {
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const graduationYear = Number(req.body?.graduationYear);
    const department = typeof req.body?.department === 'string' ? req.body.department.trim() : '';
    const company = typeof req.body?.company === 'string' ? req.body.company.trim() : '';
    const designation = typeof req.body?.designation === 'string' ? req.body.designation.trim() : '';
    const industry = typeof req.body?.industry === 'string' ? req.body.industry.trim() : 'Technology';
    const experienceYears = Number(req.body?.experienceYears ?? 1);
    const location = typeof req.body?.location === 'string' ? req.body.location.trim() : '';
    const skills = parseStringArray(req.body?.skills);
    const bio = typeof req.body?.bio === 'string' ? req.body.bio.trim() : '';
    const careerAdvice = typeof req.body?.careerAdvice === 'string' ? req.body.careerAdvice.trim() : '';
    const availabilitySlots = parseStringArray(req.body?.availabilitySlots);
    const linkedinUrl = sanitizeUrl(req.body?.linkedinUrl);

    if (!fullName || fullName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }
    if (!department || !company || !designation) {
      res.status(400).json({ error: 'Department, current company, and designation are required.' });
      return;
    }
    if (!Number.isInteger(graduationYear) || graduationYear < 1970 || graduationYear > 2026) {
      res.status(400).json({ error: 'Please enter a valid graduation year (1970–2026).' });
      return;
    }

    const existing = await db.findUserByEmail(email);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const passwordHash = await hashPassword(password);
    const user = await db.createUser({
      email,
      passwordHash,
      fullName,
      role: 'alumni',
      avatarUrl: '',
      isActive: true,
    });

    const profile = await db.upsertAlumniProfile(user._id, {
      graduationYear,
      department,
      company,
      designation,
      industry: industry || 'Technology',
      experienceYears: Number.isFinite(experienceYears) && experienceYears >= 0 ? experienceYears : 1,
      location,
      skills,
      bio,
      careerAdvice,
      isVerified: false,
      verificationStatus: 'pending',
      availableForMentorship: true,
      availabilitySlots: availabilitySlots.length ? availabilitySlots : ['Wed 6:00 PM', 'Sat 10:00 AM'],
      linkedinUrl,
    });

    await db.createNotification({
      userId: user._id,
      title: 'Profile Submitted for Verification',
      message: 'Your alumni mentor profile has been created and is awaiting administrator verification.',
      type: 'verification',
      isRead: false,
      link: '/dashboard/alumni',
    });

    const adminUser = await db.findFirstAdminUser();
    if (adminUser) {
      await db.createNotification({
        userId: adminUser._id,
        title: 'New Alumni Verification Pending',
        message: `${fullName} (${company}) registered as an alumni mentor and requires verification.`,
        type: 'verification',
        isRead: false,
        link: '/dashboard/admin',
      });
    }

    const token = signToken({
      userId: user._id,
      email: user.email,
      role: 'alumni',
      fullName: user.fullName,
    });

    res.status(201).json({
      token,
      user: {
        _id: user._id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        avatarUrl: user.avatarUrl,
      },
      profile,
    });
  } catch (err) {
    console.error('Alumni registration error:', err);
    res.status(500).json({ error: 'Unable to complete registration right now.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const user = await db.findUserByEmail(email);
    if (!user || user.role === 'admin') {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({ error: 'This account has been deactivated by an administrator.' });
      return;
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const profile =
      user.role === 'student'
        ? await db.findStudentProfileByUserId(user._id)
        : await db.findAlumniProfileByUserId(user._id);

    const token = signToken({
      userId: user._id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    });

    res.json({
      token,
      user: {
        _id: user._id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        avatarUrl: user.avatarUrl,
      },
      profile,
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

// First-run atomic admin claim when ADMIN_PASSCODE is unset and no admin exists yet
router.post('/admin/claim', async (req, res) => {
  try {
    if (process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0) {
      res.status(409).json({ error: 'Admin passcode is managed via environment configuration.' });
      return;
    }
    const alreadyExists = await db.hasAdminUser();
    if (alreadyExists) {
      res.status(409).json({ error: 'Administrator account has already been claimed.' });
      return;
    }

    const fullName = typeof req.body?.fullName === 'string' && req.body.fullName.trim().length >= 2
      ? req.body.fullName.trim()
      : 'Platform Administrator';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid administrator email.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Administrator password must be at least 8 characters.' });
      return;
    }

    const existingEmail = await db.findUserByEmail(email);
    if (existingEmail) {
      res.status(409).json({ error: 'That email is already registered to another user.' });
      return;
    }

    const passwordHash = await hashPassword(password);
    const admin = await db.createUser({
      email,
      passwordHash,
      fullName,
      role: 'admin',
      avatarUrl: '',
      isActive: true,
    });

    const token = signToken({
      userId: admin._id,
      email: admin.email,
      role: 'admin',
      fullName: admin.fullName,
    });

    res.status(201).json({
      token,
      user: {
        _id: admin._id,
        email: admin.email,
        fullName: admin.fullName,
        role: 'admin',
        avatarUrl: '',
      },
    });
  } catch (err) {
    console.error('Admin claim error:', err);
    res.status(500).json({ error: 'Could not complete administrator setup.' });
  }
});

router.post('/admin/login', async (req, res) => {
  try {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();

    if (envPasscode && envPasscode.length > 0) {
      const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
      if (!passcode || !timingSafeCompare(passcode, envPasscode)) {
        res.status(401).json({ error: 'Invalid administrator passcode.' });
        return;
      }

      let admin = await db.findFirstAdminUser();
      if (!admin) {
        const placeholderHash = await hashPassword(envPasscode);
        admin = await db.createUser({
          email: 'admin@alumniconnect.edu',
          passwordHash: placeholderHash,
          fullName: 'Platform Administrator',
          role: 'admin',
          avatarUrl: '',
          isActive: true,
        });
      }

      const token = signToken({
        userId: admin._id,
        email: admin.email,
        role: 'admin',
        fullName: admin.fullName,
      });

      res.json({
        token,
        user: {
          _id: admin._id,
          email: admin.email,
          fullName: admin.fullName,
          role: 'admin',
          avatarUrl: '',
        },
      });
      return;
    }

    // Fallback to claimed admin credential
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Administrator email and password are required.' });
      return;
    }

    const admin = await db.findUserByEmail(email);
    if (!admin || admin.role !== 'admin') {
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }

    const valid = await verifyPassword(password, admin.passwordHash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }

    const token = signToken({
      userId: admin._id,
      email: admin.email,
      role: 'admin',
      fullName: admin.fullName,
    });

    res.json({
      token,
      user: {
        _id: admin._id,
        email: admin.email,
        fullName: admin.fullName,
        role: 'admin',
        avatarUrl: '',
      },
    });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ error: 'Administrator sign-in failed.' });
  }
});

router.get('/me', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const user = await db.findUserById(req.user!.userId);
    if (!user || !user.isActive) {
      res.status(401).json({ error: 'Account unavailable.' });
      return;
    }

    let profile = null;
    if (user.role === 'student') {
      profile = await db.findStudentProfileByUserId(user._id);
    } else if (user.role === 'alumni') {
      profile = await db.findAlumniProfileByUserId(user._id);
    }

    const notifications = await db.listNotificationsByUser(user._id);
    const unreadNotifications = notifications.filter((n) => !n.isRead).length;

    res.json({
      user: {
        _id: user._id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        avatarUrl: user.avatarUrl,
      },
      profile,
      unreadNotifications,
    });
  } catch {
    res.status(500).json({ error: 'Failed to load account.' });
  }
});

export default router;
