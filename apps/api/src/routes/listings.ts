import { Router } from 'express';

import { authenticateJwt, requireRoles } from '../middleware';
import { ListingModel } from '../models';
import { syncListingsFromSource } from '../services/listings';

const router = Router();

function resolveListingsSort(sort: string): Record<string, 1 | -1> {
  switch (sort) {
    case 'updated':
      return { updatedAt: -1 };
    case 'latest':
    default:
      return { lastSeenAt: -1, importedAt: -1, createdAt: -1 };
  }
}

router.get(
  '/',
  authenticateJwt,
  requireRoles('admin', 'content_creator', 'designer', 'copywriter'),
  async (req, res, next) => {
    try {
      const limit = Number.parseInt(String(req.query.limit ?? '100'), 10);
      const safeLimit = Number.isFinite(limit) ? Math.max(1, Math.min(limit, 500)) : 100;
      const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
      const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
      const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'latest';

      const filter: Record<string, unknown> = { isActive: true };

      if (status && ['never_posted', 'needs_repost', 'recently_posted'].includes(status)) {
        filter.matchStatus = status;
      }

      if (q) {
        const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(escaped, 'i');
        filter.$or = [{ propertyCode: regex }, { title: regex }, { location: regex }];
      }

      const items =
        sort === 'post_date'
          ? await ListingModel.aggregate([
              { $match: filter },
              {
                $addFields: {
                  _instagramPostAtSort: {
                    $convert: {
                      input: '$lastInstagramPostAt',
                      to: 'date',
                      onError: null,
                      onNull: null,
                    },
                  },
                  _hasInstagramPost: {
                    $cond: [{ $ne: ['$lastInstagramPostAt', null] }, 1, 0],
                  },
                },
              },
              {
                $sort: {
                  _hasInstagramPost: -1,
                  _instagramPostAtSort: -1,
                  updatedAt: -1,
                },
              },
              { $limit: safeLimit },
              { $project: { _instagramPostAtSort: 0, _hasInstagramPost: 0 } },
            ]).exec()
          : await ListingModel.find(filter)
              .sort(resolveListingsSort(sort))
              .limit(safeLimit)
              .lean()
              .exec();

      res.status(200).json({ count: items.length, items });
    } catch (error) {
      next(error);
    }
  },
);

router.post('/sync', authenticateJwt, requireRoles('admin'), async (_req, res, next) => {
  try {
    const result = await syncListingsFromSource();
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

export { router as listingsRouter };
