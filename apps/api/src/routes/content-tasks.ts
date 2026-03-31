import { Router } from 'express';
import { mkdirSync } from 'node:fs';
import { extname } from 'node:path';
import multer from 'multer';

import type { ContentTaskPriority, ContentTaskStatus } from '@newdeal/shared';

import { authenticateJwt, requireRoles, requireTaskAccess } from '../middleware';
import {
  createContentTask,
  deleteContentTaskAsset,
  getContentTaskDetail,
  listContentTasks,
  updateContentTask,
  uploadContentTaskAsset,
} from '../services/content-tasks';

const router = Router();
const uploadsDir = 'uploads/content-tasks';

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    mkdirSync(uploadsDir, { recursive: true });
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const extension = extname(file.originalname) || '';
    cb(null, `${unique}${extension}`);
  },
});

const uploadWithValidation = multer({
  storage,
  limits: { fileSize: 200 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
      cb(null, true);
      return;
    }
    cb(new Error('Only image and video uploads are allowed.'));
  },
});

router.use(authenticateJwt);

router.post('/', requireRoles('admin', 'content_creator'), async (req, res, next) => {
  try {
    const created = await createContentTask({
      propertyCode: typeof req.body?.propertyCode === 'string' ? req.body.propertyCode : '',
      title: typeof req.body?.title === 'string' ? req.body.title : undefined,
      brief: typeof req.body?.brief === 'string' ? req.body.brief : undefined,
      notes: typeof req.body?.notes === 'string' ? req.body.notes : undefined,
      priority: typeof req.body?.priority === 'string' ? (req.body.priority as ContentTaskPriority) : undefined,
      status: typeof req.body?.status === 'string' ? (req.body.status as ContentTaskStatus) : undefined,
      designerUserId:
        typeof req.body?.designerUserId === 'string' ? req.body.designerUserId : undefined,
      copywriterUserId:
        typeof req.body?.copywriterUserId === 'string' ? req.body.copywriterUserId : undefined,
    });

    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
});

router.get('/', requireRoles('admin', 'content_creator', 'designer', 'copywriter'), async (req, res, next) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized.' });
      return;
    }

    const limit = Number.parseInt(String(req.query.limit ?? '100'), 10);
    const safeLimit = Number.isFinite(limit) ? Math.max(1, Math.min(limit, 500)) : 100;
    const status = typeof req.query.status === 'string' ? (req.query.status as ContentTaskStatus) : undefined;
    const propertyCode =
      typeof req.query.propertyCode === 'string' ? req.query.propertyCode.trim() : undefined;

    const items = await listContentTasks(req.user, {
      limit: safeLimit,
      status,
      propertyCode,
    });

    res.status(200).json({ count: items.length, items });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', requireTaskAccess, async (req, res, next) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized.' });
      return;
    }

    if (req.user.role === 'copywriter') {
      const allowedKeys = ['captionDraft', 'finalCaption', 'copywriterNotes', 'status'] as const;
      const invalidKeys = Object.keys(req.body ?? {}).filter((key) => !allowedKeys.includes(key as never));
      if (invalidKeys.length > 0) {
        res.status(403).json({ error: 'Copywriters can only update caption fields.' });
        return;
      }
    }

    const taskId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const updated = await updateContentTask(taskId, {
      title: typeof req.body?.title === 'string' ? req.body.title : undefined,
      brief: typeof req.body?.brief === 'string' ? req.body.brief : undefined,
      notes: typeof req.body?.notes === 'string' ? req.body.notes : undefined,
      priority: typeof req.body?.priority === 'string' ? (req.body.priority as ContentTaskPriority) : undefined,
      status: typeof req.body?.status === 'string' ? (req.body.status as ContentTaskStatus) : undefined,
      captionDraft: typeof req.body?.captionDraft === 'string' ? req.body.captionDraft : undefined,
      finalCaption: typeof req.body?.finalCaption === 'string' ? req.body.finalCaption : undefined,
      copywriterNotes:
        typeof req.body?.copywriterNotes === 'string' ? req.body.copywriterNotes : undefined,
      designerNotes: typeof req.body?.designerNotes === 'string' ? req.body.designerNotes : undefined,
      designerUserId:
        typeof req.body?.designerUserId === 'string' ? req.body.designerUserId : undefined,
      copywriterUserId:
        typeof req.body?.copywriterUserId === 'string' ? req.body.copywriterUserId : undefined,
      dueDate: typeof req.body?.dueDate === 'string' ? req.body.dueDate : undefined,
    }, req.user.id);

    if (!updated) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }

    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', requireTaskAccess, async (req, res, next) => {
  try {
    const taskId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const detail = await getContentTaskDetail(taskId);
    if (!detail) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }
    res.status(200).json(detail);
  } catch (error) {
    next(error);
  }
});

router.post(
  '/:id/assets',
  requireTaskAccess,
  requireRoles('admin', 'content_creator', 'designer'),
  uploadWithValidation.array('files', 12),
  async (req, res, next) => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized.' });
        return;
      }

      const files = (req.files as Express.Multer.File[]) ?? [];
      if (files.length === 0) {
        res.status(400).json({ error: 'At least one file is required.' });
        return;
      }

      const taskId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const taskDetail = await getContentTaskDetail(taskId);
      if (!taskDetail) {
        res.status(404).json({ error: 'Task not found.' });
        return;
      }

      const uploaded = [];
      for (const file of files) {
        const asset = await uploadContentTaskAsset({
          propertyCode: taskDetail.task.propertyCode,
          taskId,
          userId: req.user.id,
          mimeType: file.mimetype,
          url: `/uploads/content-tasks/${file.filename}`,
          originalName: file.originalname,
          sizeBytes: file.size,
        });
        uploaded.push(asset);
      }

      res.status(201).json({ count: uploaded.length, items: uploaded });
    } catch (error) {
      next(error);
    }
  },
);

router.delete(
  '/:id/assets/:assetId',
  requireTaskAccess,
  requireRoles('admin', 'content_creator', 'designer'),
  async (req, res, next) => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized.' });
        return;
      }

      const taskId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const assetId = Array.isArray(req.params.assetId) ? req.params.assetId[0] : req.params.assetId;

      const deleted = await deleteContentTaskAsset({
        taskId,
        assetId,
        actorUserId: req.user.id,
      });

      if (!deleted) {
        res.status(404).json({ error: 'Asset not found.' });
        return;
      }

      res.status(200).json({ deleted: true });
    } catch (error) {
      next(error);
    }
  },
);

export { router as contentTasksRouter };
