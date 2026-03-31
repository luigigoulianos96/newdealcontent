import cors from 'cors';
import express from 'express';

import { authRouter } from './routes/auth';
import { contentTasksRouter } from './routes/content-tasks';
import { healthRouter } from './routes/health';
import { instagramRouter } from './routes/instagram';
import { listingsRouter } from './routes/listings';
import { matchingRouter } from './routes/matching';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use('/uploads', express.static('uploads'));

  app.use('/api/auth', authRouter);
  app.use('/api', healthRouter);
  app.use('/api/listings', listingsRouter);
  app.use('/api/instagram', instagramRouter);
  app.use('/api/matching', matchingRouter);
  app.use('/api/content-tasks', contentTasksRouter);
  app.use('/api/tasks', contentTasksRouter);

  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  app.use((error: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    void next;
    const multerError = error as { name?: string; code?: string; message?: string };
    if (multerError?.name === 'MulterError') {
      if (multerError.code === 'LIMIT_FILE_SIZE') {
        res.status(400).json({ error: 'Uploaded file is too large. Max size is 200MB per file.' });
        return;
      }
      res.status(400).json({ error: multerError.message ?? 'Invalid upload payload.' });
      return;
    }

    const message = error instanceof Error ? error.message : 'Unknown server error';
    if (message === 'Invalid credentials.') {
      res.status(401).json({ error: message });
      return;
    }
    if (
      message.includes('required') ||
      message.includes('Invalid status transition') ||
      message.includes('not found') ||
      message.includes('must be')
    ) {
      res.status(400).json({ error: message });
      return;
    }
    console.error('[api] Unhandled error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}
