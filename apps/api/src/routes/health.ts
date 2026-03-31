import { Router } from 'express';

import type { HealthResponse } from '@newdeal/shared';

const router = Router();

router.get('/health', (_req, res) => {
  const payload: HealthResponse = {
    status: 'ok',
    service: 'api',
    timestamp: new Date().toISOString(),
  };

  res.status(200).json(payload);
});

export { router as healthRouter };
