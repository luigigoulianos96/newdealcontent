import { Router } from 'express';

import { authenticateJwt, requireRoles } from '../middleware';
import {
  getRepostCandidateListings,
  getUnpostedListings,
  runListingsInstagramMatching,
} from '../services/matching';

const router = Router();

router.post('/run', authenticateJwt, requireRoles('admin'), async (req, res, next) => {
  try {
    const result = await runListingsInstagramMatching({
      recentlyPostedDays: req.body?.recentlyPostedDays,
      needsRepostDays: req.body?.needsRepostDays,
    });
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

router.get(
  '/unposted',
  authenticateJwt,
  requireRoles('admin', 'content_creator', 'designer', 'copywriter'),
  async (req, res, next) => {
  try {
    const limit = Number.parseInt(String(req.query.limit ?? '100'), 10);
    const listings = await getUnpostedListings(Number.isFinite(limit) ? Math.max(limit, 1) : 100);
    res.status(200).json({ count: listings.length, items: listings });
  } catch (error) {
    next(error);
  }
});

router.get(
  '/repost-candidates',
  authenticateJwt,
  requireRoles('admin', 'content_creator', 'designer', 'copywriter'),
  async (req, res, next) => {
  try {
    const limit = Number.parseInt(String(req.query.limit ?? '100'), 10);
    const listings = await getRepostCandidateListings(
      Number.isFinite(limit) ? Math.max(limit, 1) : 100,
    );
    res.status(200).json({ count: listings.length, items: listings });
  } catch (error) {
    next(error);
  }
});

export { router as matchingRouter };
