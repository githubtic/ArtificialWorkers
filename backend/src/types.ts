export interface PostRecord {
  id: string;
  content: string;
  facebookPostId: string;
  timestamp: string;
}

export interface EnvConfig {
  OPENAI_API_KEY: string;
  FACEBOOK_PAGE_ACCESS_TOKEN: string;
  FACEBOOK_PAGE_ID: string;
  POST_INTERVAL_CRON: string;
  ADMIN_API_KEY: string;
  PORT: number;
}
