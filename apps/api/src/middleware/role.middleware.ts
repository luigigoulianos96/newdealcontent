import type { NextFunction, Request, Response } from 'express';

import { ContentTaskModel } from '../models';

type Role = 'admin' | 'content_creator' | 'designer' | 'copywriter';

export function requireRoles(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: 'Unauthorized.' });
      return;
    }

    if (!roles.includes(user.role)) {
      res.status(403).json({ error: 'Forbidden.' });
      return;
    }

    next();
  };
}

export async function requireTaskAccess(req: Request, res: Response, next: NextFunction): Promise<void> {
  const user = req.user;
  if (!user) {
    res.status(401).json({ error: 'Unauthorized.' });
    return;
  }

  if (user.role === 'admin' || user.role === 'content_creator') {
    next();
    return;
  }

  const taskId = req.params.taskId ?? req.params.id;
  if (!taskId) {
    res.status(400).json({ error: 'Task id is required.' });
    return;
  }

  const scopedTask = await ContentTaskModel.findById(taskId)
    .select('designerUserId copywriterUserId')
    .lean()
    .exec();
  if (!scopedTask) {
    res.status(404).json({ error: 'Task not found.' });
    return;
  }

  if (user.role === 'designer') {
    if (!scopedTask.designerUserId || String(scopedTask.designerUserId) !== user.id) {
      res.status(403).json({ error: 'Designers can only access their assigned tasks.' });
      return;
    }
    next();
    return;
  }

  if (user.role === 'copywriter') {
    if (!scopedTask.copywriterUserId || String(scopedTask.copywriterUserId) !== user.id) {
      res.status(403).json({ error: 'Copywriters can only access their assigned tasks.' });
      return;
    }
    next();
    return;
  }

  res.status(403).json({ error: 'Forbidden.' });
}

export function requireCaptionAccess(req: Request, res: Response, next: NextFunction): void {
  const user = req.user;
  if (!user) {
    res.status(401).json({ error: 'Unauthorized.' });
    return;
  }

  if (user.role === 'admin' || user.role === 'copywriter') {
    next();
    return;
  }

  res.status(403).json({ error: 'Only copywriters or admins can modify captions.' });
}
