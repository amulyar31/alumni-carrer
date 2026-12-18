import { Router } from 'express';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../config/auth.ts';
import { db } from '../db/repository.ts';

const router = Router();

const VALID_CATEGORIES = [
  'Interview Prep',
  'Resume & Portfolio',
  'Career Transition',
  'Industry Insights',
  'Networking',
] as const;

router.get('/', async (req, res) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

    const [articles, users, alumniProfiles] = await Promise.all([
      db.listCareerAdvice(),
      db.listUsers(),
      db.listAlumniProfiles(),
    ]);

    const userMap = new Map(users.map((u) => [u._id, u]));
    const alumniMap = new Map(alumniProfiles.map((p) => [p.userId, p]));

    let list = articles;
    if (category && category !== 'All') {
      list = list.filter((a) => a.category === category);
    }
    if (q) {
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.content.toLowerCase().includes(q)
      );
    }

    const enriched = list.map((a) => {
      const author = userMap.get(a.authorId);
      const profile = alumniMap.get(a.authorId);
      return {
        ...a,
        authorName: author?.fullName || 'Alumni Mentor',
        authorAvatar: author?.avatarUrl || '',
        authorCompany: profile?.company || '',
        authorDesignation: profile?.designation || '',
        authorVerified: profile?.isVerified ?? false,
      };
    });

    res.json({ articles: enriched });
  } catch (err) {
    console.error('List career guidance error:', err);
    res.status(500).json({ error: 'Unable to load career guidance.' });
  }
});

router.post('/', requireAuth, requireRole('alumni', 'admin'), async (req: AuthenticatedRequest, res) => {
  try {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : 'Industry Insights';
    const summary = typeof req.body?.summary === 'string' ? req.body.summary.trim() : '';
    const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';

    if (!title || !summary || !content) {
      res.status(400).json({ error: 'Title, summary, and full advice content are required.' });
      return;
    }

    if (!VALID_CATEGORIES.includes(category as any)) {
      res.status(400).json({ error: 'Invalid guidance category.' });
      return;
    }

    const wordCount = content.split(/\s+/).filter(Boolean).length;
    const readTimeMinutes = Math.max(2, Math.ceil(wordCount / 180));

    const created = await db.createCareerAdvice({
      authorId: req.user!.userId,
      title,
      category: category as any,
      summary,
      content,
      readTimeMinutes,
    });

    res.status(201).json({ article: created });
  } catch (err) {
    console.error('Create career advice error:', err);
    res.status(500).json({ error: 'Unable to publish career advice.' });
  }
});

router.post('/:id/helpful', requireAuth, async (req, res) => {
  const updated = await db.incrementAdviceHelpful(req.params.id);
  if (!updated) {
    res.status(404).json({ error: 'Article not found.' });
    return;
  }
  res.json({ article: updated });
});

export default router;
