import { Router } from 'express';
import { requireAuth, type AuthenticatedRequest } from '../config/auth.ts';
import { db } from '../db/repository.ts';

const router = Router();

router.get('/', requireAuth, async (req: AuthenticatedRequest, res) => {
  const notifications = await db.listNotificationsByUser(req.user!.userId);
  res.json({ notifications });
});

router.patch('/read', requireAuth, async (req: AuthenticatedRequest, res) => {
  const id = typeof req.body?.id === 'string' ? req.body.id : undefined;
  await db.markNotificationsRead(req.user!.userId, id);
  const notifications = await db.listNotificationsByUser(req.user!.userId);
  res.json({ notifications });
});

export default router;
