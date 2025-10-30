import axios from 'axios';
import logger from './logger';

const MAX_RETRIES = 5;
const RETRY_BASE_DELAY_MS = 500;

class FacebookClient {
  private pageAccessToken: string;
  private pageId: string;
  private graphApiBaseUrl = 'https://graph.facebook.com/v17.0';

  constructor(pageAccessToken: string, pageId: string) {
    if (!pageAccessToken) {
      throw new Error('Facebook page access token is required');
    }
    if (!pageId) {
      throw new Error('Facebook page ID is required');
    }
    this.pageAccessToken = pageAccessToken;
    this.pageId = pageId;
  }

  private async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async postArticle(content: string): Promise<string> {
    if (!content || content.trim().length === 0) {
      throw new Error('Content must be a non-empty string');
    }

    let attempt = 0;
    while (attempt < MAX_RETRIES) {
      try {
        const url = `${this.graphApiBaseUrl}/${this.pageId}/feed`;
        const params = {
          message: content,
          access_token: this.pageAccessToken
        };

        const response = await axios.post(url, null, { params, timeout: 10000 });

        if (response.data && response.data.id) {
          logger.info('Facebook post created successfully with ID: %s', response.data.id);
          return response.data.id;
        } else {
          throw new Error('No post ID returned by Facebook API');
        }
      } catch (error: any) {
        attempt++;
        logger.error('Facebook API error (attempt %d): %s', attempt, error?.message ?? error);
        if (attempt >= MAX_RETRIES) {
          throw new Error(`Failed to post article after ${MAX_RETRIES} attempts: ${error?.message ?? error}`);
        }
        const delayMs = RETRY_BASE_DELAY_MS * 2 ** (attempt - 1);
        await this.delay(delayMs);
      }
    }
    // Should never reach here
    throw new Error('Unexpected error in postArticle');
  }
}

export default FacebookClient;
