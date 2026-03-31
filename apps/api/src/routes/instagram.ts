import { Router } from 'express';

import { authenticateJwt, requireRoles } from '../middleware';
import { syncInstagramPosts } from '../services/instagram';

const router = Router();

router.post('/sync', authenticateJwt, requireRoles('admin'), async (_req, res, next) => {
  try {
    const result = await syncInstagramPosts();
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

export { router as instagramRouter };
