import type { NextFunction, Request, Response } from 'express';

import { verifyAccessToken } from '../services/auth';

function getBearerToken(authHeader?: string): string | null {
  if (!authHeader) {
    return null;
  }

  const [type, token] = authHeader.split(' ');
  if (type !== 'Bearer' || !token) {
    return null;
  }
  return token;
}

export function authenticateJwt(req: Request, res: Response, next: NextFunction): void {
  try {
    const token = getBearerToken(req.headers.authorization);
    if (!token) {
      res.status(401).json({ error: 'Missing or invalid authorization header.' });
      return;
    }

    req.user = verifyAccessToken(token);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token.' });
  }
}
