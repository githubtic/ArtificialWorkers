import express, { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import { startScheduler, getPostHistory, manualTrigger } from './worker';
import logger from './logger';
import { EnvConfig, PostRecord } from './types';

dotenv.config();

const app = express();
app.use(express.json());

const {
  ADMIN_API_KEY,
  PORT = '3000'
} = process.env;

if (!ADMIN_API_KEY) {
  logger.error('ADMIN_API_KEY must be set in environment');
  process.exit(1);
}

const port = parseInt(PORT, 10);
if (isNaN(port) || port <= 0) {
  logger.error('PORT environment variable must be a valid positive number');
  process.exit(1);
}

// Middleware to protect admin routes
function adminAuthMiddleware(req: Request, res: Response, next: NextFunction): void {
  const adminKey = req.header('x-admin-key');
  if (!adminKey || adminKey !== ADMIN_API_KEY) {
    res.status(401).json({ error: 'Unauthorized: invalid or missing admin key' });
    return;
  }
  next();
}

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

// Protected route: trigger manual post
app.post('/trigger', adminAuthMiddleware, async (req: Request, res: Response) => {
  try {
    const postRecord = await manualTrigger();
    res.status(201).json(postRecord);
  } catch (error: any) {
    logger.error('Manual trigger error: %s', error?.message ?? error);
    res.status(500).json({ error: 'Failed to generate and post article' });
  }
});

// Protected route: get post history
app.get('/posts', adminAuthMiddleware, (req: Request, res: Response) => {
  try {
    const history = getPostHistory();
    res.status(200).json(history);
  } catch (error: any) {
    logger.error('Get posts error: %s', error?.message ?? error);
    res.status(500).json({ error: 'Failed to retrieve post history' });
  }
});

// Start server
app.listen(port, () => {
  logger.info(`Server started on port ${port}`);
  startScheduler();
});
