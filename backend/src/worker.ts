import cron from 'cron';
import { v4 as uuidv4 } from 'uuid';
import OpenAIClient from './openaiClient';
import FacebookClient from './facebookClient';
import logger from './logger';
import { PostRecord } from './types';

const postHistory: PostRecord[] = [];

const {
  OPENAI_API_KEY,
  FACEBOOK_PAGE_ACCESS_TOKEN,
  FACEBOOK_PAGE_ID,
  POST_INTERVAL_CRON = '0 */4 * * *'
} = process.env;

if (!OPENAI_API_KEY || !FACEBOOK_PAGE_ACCESS_TOKEN || !FACEBOOK_PAGE_ID) {
  logger.error('Missing essential environment variables in worker.ts');
  throw new Error('OPENAI_API_KEY, FACEBOOK_PAGE_ACCESS_TOKEN, and FACEBOOK_PAGE_ID must be set');
}

const openaiClient = new OpenAIClient(OPENAI_API_KEY);
const facebookClient = new FacebookClient(FACEBOOK_PAGE_ACCESS_TOKEN, FACEBOOK_PAGE_ID);

async function generateAndPostArticle(): Promise<PostRecord> {
  try {
    const topic = 'latest trends in technology and innovation';

    logger.info('Starting article generation for topic: %s', topic);

    const content = await openaiClient.generateArticle(topic);

    logger.info('Article generated, posting to Facebook...');

    const facebookPostId = await facebookClient.postArticle(content);

    const newPost: PostRecord = {
      id: uuidv4(),
      content,
      facebookPostId,
      timestamp: new Date().toISOString()
    };

    postHistory.push(newPost);

    logger.info('Article posted and recorded with id %s', newPost.id);

    return newPost;
  } catch (error: any) {
    logger.error('Failed to generate and post article: %s', error?.message ?? error);
    throw error;
  }
}

let cronJob: cron.CronJob | null = null;

export function startScheduler(): void {
  if (cronJob) {
    logger.warn('Scheduler already running');
    return;
  }

  cronJob = new cron.CronJob(
    POST_INTERVAL_CRON,
    async () => {
      logger.info('Scheduled task triggered by cron %s', POST_INTERVAL_CRON);
      try {
        await generateAndPostArticle();
      } catch (error: any) {
        logger.error('Scheduled task error: %s', error?.message ?? error);
      }
    },
    null,
    true,
    'UTC'
  );

  logger.info('Cron scheduler started with schedule: %s', POST_INTERVAL_CRON);
}

export function getPostHistory(): PostRecord[] {
  return [...postHistory];
}

export async function manualTrigger(): Promise<PostRecord> {
  return generateAndPostArticle();
}
