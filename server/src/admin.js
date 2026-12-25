import express from 'express';
import { requireAdmin } from './auth.js';
import { config } from './config.js';
import { ai } from './ai.js';
import { wrap } from './http.js';
import { DayCount, Page, User } from './models.js';

async function people() {
  const [users, pages] = await Promise.all([
    User.find().sort({ createdAt: -1 }).lean(),
    Page.find({ photo: { $exists: true } }).select('owner artType').lean(),
  ]);
  const count = new Map();
  for (const p of pages) {
    const c = count.get(p.owner) || { months: 0, painted: 0 };
    c.months += 1;
    if (p.artType) c.painted += 1;
    count.set(p.owner, c);
  }
  return users.map((u) => ({
    id: String(u._id), name: u.name, email: u.email, joined: u.createdAt, lastLogin: u.lastLoginAt,
    ...(count.get(u.owner) || { months: 0, painted: 0 }),
  }));
}

// A cell starting with = + - or @ would run as a formula in Excel, so it gets a leading apostrophe.
const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@\t\r]/, "'$&").replaceAll('"', '""')}"`;
const localTime = (d) => d ? new Date(d).toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' }) : '';

export function adminRoutes() {
  const router = express.Router();
  router.use(requireAdmin);

  router.get('/', wrap(async (_req, res) => {
    const day = await DayCount.findById(new Date().toISOString().slice(0, 10));
    res.json({ ai: ai.enabled, today: day?.pictures || 0, dailyLimit: config.aiDailyLimit, users: await people() });
  }));

  router.get('/users.csv', wrap(async (_req, res) => {
    const rows = [
      ['Name', 'Email', 'Joined', 'Last login', 'Months with a photo', 'Months painted by AI'],
      ...(await people()).map((u) => [u.name, u.email, localTime(u.joined), localTime(u.lastLogin), u.months, u.painted]),
    ];
    res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="user-logins.csv"' });
    res.send(`\ufeff${rows.map((r) => r.map(cell).join(',')).join('\r\n')}`); // the first character tells Excel it is UTF-8
  }));

  return router;
}
