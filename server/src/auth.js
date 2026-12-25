import crypto from 'node:crypto';
import express from 'express';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { config } from './config.js';
import { LIMITS } from '../../shared/options.js';
import { LoginCode, User } from './models.js';
import { HttpError, wrap } from './http.js';
import { canSendMail, sendLoginCode } from './mailer.js';

const COOKIE = 'session';
const CODE_MINUTES = 10;
const RESEND_SECONDS = 60;
const MAX_ATTEMPTS = 5;

function parseEmail(value) {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (email.length > 254 || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(email)) {
    throw new HttpError(400, 'Enter a full email address, like name@example.com.');
  }
  return email;
}

// ravi.k+2@gmail.com and ravik@gmail.com are one inbox, so they count as one person.
export function ownerKey(email) {
  let [name, domain] = email.split('@');
  if (domain === 'googlemail.com') domain = 'gmail.com';
  if (domain === 'gmail.com') name = name.split('+')[0].replaceAll('.', '');
  return `${name}@${domain}`;
}

const hashCode = (owner, code) =>
  crypto.createHmac('sha256', config.sessionSecret).update(`${owner}:${code}`).digest('hex');

const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: config.production, path: '/' };

export function requireLogin(req, _res, next) {
  try {
    const { owner, email } = jwt.verify(req.cookies[COOKIE], config.sessionSecret, { algorithms: ['HS256'] });
    req.user = { owner, email };
    next();
  } catch {
    next(new HttpError(401, 'Log in to continue.'));
  }
}

const isAdmin = (owner) => config.adminEmails.some((e) => ownerKey(e) === owner);

export const requireAdmin = [requireLogin, (req, _res, next) =>
  next(isAdmin(req.user.owner) ? undefined : new HttpError(403, 'This page is only for the site owner.'))];

const profile = (user, owner, email) => ({ email, name: user?.name || '', admin: isAdmin(owner) });

const limiter = (limit) => rateLimit({
  windowMs: 15 * 60 * 1000,
  limit,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many tries. Wait 15 minutes, then try again.' },
});

export function authRoutes() {
  const router = express.Router();

  router.post('/code', limiter(20), wrap(async (req, res) => {
    const email = parseEmail(req.body?.email);
    const owner = ownerKey(email);
    const now = Date.now();

    const previous = await LoginCode.findOne({ owner });
    if (previous && now - previous.sentAt.getTime() < RESEND_SECONDS * 1000) {
      throw new HttpError(429, 'We just sent you a code. Check your inbox, or wait a minute to get another.');
    }

    const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
    await LoginCode.findOneAndUpdate(
      { owner },
      { codeHash: hashCode(owner, code), attempts: 0, sentAt: now, expiresAt: now + CODE_MINUTES * 60_000 },
      { upsert: true },
    );
    try {
      await sendLoginCode(email, code);
    } catch (err) {
      console.error('Could not send login email:', err.message);
      await LoginCode.deleteOne({ owner });
      throw new HttpError(502, 'We could not send the email. Check the address and try again.');
    }
    // On your own computer there is no email set up, so the page shows the code instead.
    res.json({ ok: true, ...(!config.production && !canSendMail && { devCode: code }) });
  }));

  router.post('/verify', limiter(30), wrap(async (req, res) => {
    const email = parseEmail(req.body?.email);
    const owner = ownerKey(email);
    const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';

    // Count the attempt before checking it, so parallel guesses cannot slip past the limit.
    const record = await LoginCode.findOneAndUpdate(
      { owner, attempts: { $lt: MAX_ATTEMPTS }, expiresAt: { $gt: new Date() } },
      { $inc: { attempts: 1 } },
    );
    if (!record) throw new HttpError(400, 'That code has expired. Ask for a new one.');
    if (record.codeHash !== hashCode(owner, code)) {
      throw new HttpError(400, 'That code does not match. Check the email and try again.');
    }
    await LoginCode.deleteOne({ _id: record._id });

    const token = jwt.sign({ owner, email }, config.sessionSecret, { expiresIn: '30d' });
    res.cookie(COOKIE, token, { ...cookieOptions, maxAge: 30 * 24 * 3600 * 1000 });
    const user = await User.findOneAndUpdate(
      { owner },
      { $set: { email, lastLoginAt: new Date() } },
      { upsert: true, returnDocument: 'after' },
    );
    res.json(profile(user, owner, email));
  }));

  router.get('/me', requireLogin, wrap(async (req, res) => {
    const { owner, email } = req.user;
    res.json(profile(await User.findOne({ owner }), owner, email));
  }));

  router.put('/me', requireLogin, wrap(async (req, res) => {
    const { owner, email } = req.user;
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    if (!name || name.length > LIMITS.name) throw new HttpError(400, `Enter your name, up to ${LIMITS.name} characters.`);
    const user = await User.findOneAndUpdate({ owner }, { $set: { name, email } }, { upsert: true, returnDocument: 'after' });
    res.json(profile(user, owner, email));
  }));

  router.post('/logout', (_req, res) => {
    res.clearCookie(COOKIE, cookieOptions);
    res.json({ ok: true });
  });

  return router;
}
