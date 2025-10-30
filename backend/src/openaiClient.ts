import { Configuration, OpenAIApi } from 'openai';
import logger from './logger';

const MAX_RETRIES = 5;
const RETRY_BASE_DELAY_MS = 500;

class OpenAIClient {
  private openai: OpenAIApi;

  constructor(apiKey: string) {
    const config = new Configuration({ apiKey });
    this.openai = new OpenAIApi(config);
  }

  private async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async generateArticle(topic: string): Promise<string> {
    if (!topic || topic.trim().length === 0) {
      throw new Error('Topic must be a non-empty string');
    }

    let attempt = 0;
    while (attempt < MAX_RETRIES) {
      try {
        const prompt = `Please write a detailed, informative, and engaging article about the following topic:\n\n${topic}\n\nArticle:`;
        const response = await this.openai.createChatCompletion({
          model: 'gpt-4',
          messages: [
            { role: 'system', content: 'You are a helpful assistant that writes quality articles.' },
            { role: 'user', content: prompt }
          ],
          max_tokens: 1000,
          temperature: 0.7
        });

        if (
          response.data &&
          response.data.choices &&
          response.data.choices.length > 0 &&
          response.data.choices[0].message &&
          response.data.choices[0].message.content
        ) {
          const article = response.data.choices[0].message.content.trim();
          logger.info('OpenAI article generated successfully');
          return article;
        } else {
          throw new Error('No content returned by OpenAI API');
        }
      } catch (error: any) {
        attempt++;
        logger.error('OpenAI API error (attempt %d): %s', attempt, error?.message ?? error);
        if (attempt >= MAX_RETRIES) {
          throw new Error(`Failed to generate article after ${MAX_RETRIES} attempts: ${error?.message ?? error}`);
        }
        const delayMs = RETRY_BASE_DELAY_MS * 2 ** (attempt - 1);
        await this.delay(delayMs);
      }
    }
    // Should never reach here
    throw new Error('Unexpected error in generateArticle');
  }
}

export default OpenAIClient;
