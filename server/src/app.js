import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { config } from './config.js';
import { HttpError, errorHandler } from './http.js';
import { authRoutes } from './auth.js';
import { calendarRoutes } from './calendar.js';
import { adminRoutes } from './admin.js';

export function createApp() {
  const app = express();
  if (config.production) app.set('trust proxy', 1);

  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        imgSrc: ["'self'", 'data:', 'blob:'],
        upgradeInsecureRequests: null,
      },
    },
  }));

  app.use(cookieParser());
  app.use(express.json({ limit: '2.5mb' }));

  app.use('/api/auth', authRoutes());
  app.use('/api/calendar', calendarRoutes());
  app.use('/api/admin', adminRoutes());
  app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Not found.')));

  // After "npm run build", this server also serves the React app.
  const indexFile = path.join(config.clientDist, 'index.html');
  if (fs.existsSync(indexFile)) {
    const html = fs.readFileSync(indexFile, 'utf8');
    app.use(express.static(config.clientDist, { index: false }));
    app.get('*', (_req, res) => res.type('html').send(html));
  }

  app.use(errorHandler);
  return app;
}
