import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const here = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(here, '../.env') });

const env = process.env;
const production = env.NODE_ENV === 'production';

export const config = {
  production,
  port: Number(env.PORT) || 4000,
  appUrl: (env.APP_URL || 'http://localhost:5173').replace(/\/$/, ''),
  mongoUri: env.MONGODB_URI || 'mongodb://127.0.0.1:27017/festival-calendar-2027',
  sessionSecret: env.SESSION_SECRET || 'development-only-secret',
  smtp: env.SMTP_HOST
    ? { host: env.SMTP_HOST, port: Number(env.SMTP_PORT) || 587, user: env.SMTP_USER, pass: env.SMTP_PASS }
    : null,
  mailFrom: env.MAIL_FROM || 'Festival Calendar 2027 <hello@example.com>',
  gemini: env.GEMINI_API_KEY
    ? { key: env.GEMINI_API_KEY.trim(), model: env.GEMINI_IMAGE_MODEL || 'gemini-nano-banana-2.1' }
    : null,
  aiDailyLimit: env.AI_DAILY_LIMIT ? Number(env.AI_DAILY_LIMIT) : 60,
  adminEmails: (env.ADMIN_EMAILS || '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean),
  clientDist: path.join(here, '../../client/dist'),
};

if (!Number.isInteger(config.aiDailyLimit) || config.aiDailyLimit < 0) {
  throw new Error('AI_DAILY_LIMIT must be a whole number, such as 60.');
}

// Showing login codes on the page must never reach real users.
if (production) {
  const missing = [];
  if (!env.MONGODB_URI) missing.push('MONGODB_URI');
  if (!env.APP_URL) missing.push('APP_URL');
  if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32) missing.push('SESSION_SECRET (32+ characters)');
  if (!config.smtp) missing.push('SMTP_HOST');
  if (missing.length) throw new Error(`Cannot start in production. Missing: ${missing.join(', ')}`);
}
