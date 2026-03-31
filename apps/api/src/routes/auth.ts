import { Router } from 'express';

import type { AuthLoginRequest } from '@newdeal/shared';

import { authenticateJwt } from '../middleware';
import { getCurrentUser, loginWithEmailPassword } from '../services/auth';

const router = Router();

router.post('/login', async (req, res, next) => {
  try {
    const body = req.body as Partial<AuthLoginRequest>;
    const email = body.email?.trim();
    const password = body.password;

    if (!email || !password) {
      res.status(400).json({ error: 'email and password are required.' });
      return;
    }

    const result = await loginWithEmailPassword(email, password);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

router.get('/me', authenticateJwt, async (req, res, next) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized.' });
      return;
    }

    const user = await getCurrentUser(req.user.id);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
});

export { router as authRouter };
