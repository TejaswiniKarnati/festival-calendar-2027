import express from 'express';
import { AI_TRIES_PER_MONTH, LIMITS } from '../../shared/options.js';
import { ai } from './ai.js';
import { requireLogin } from './auth.js';
import { config } from './config.js';
import { HttpError, wrap } from './http.js';
import { DayCount, Page } from './models.js';

const STUCK_AFTER = 3 * 60_000; // a restyle that never finished, such as after a server restart

const isWorking = (p) => p.state === 'working' && Date.now() - p.startedAt < STUCK_AFTER;
const publicPage = (p) => ({
  month: p.month,
  version: p.version,
  state: isWorking(p) ? 'working' : p.artType ? 'art' : 'photo',
  hasArt: Boolean(p.artType),
  triesLeft: Math.max(0, AI_TRIES_PER_MONTH - p.tries),
});

function parsePhoto(value) {
  const match = typeof value === 'string' && value.match(/^data:image\/jpeg;base64,([A-Za-z0-9+/]+=*)$/);
  const photo = match && Buffer.from(match[1], 'base64');
  // The label can lie, so check the first bytes too.
  if (!photo || photo.length < 4 || photo[0] !== 0xff || photo[1] !== 0xd8 || photo[2] !== 0xff) {
    throw new HttpError(400, 'That file is not a photo we can use.');
  }
  if (photo.length > LIMITS.photoBytes) throw new HttpError(413, 'That photo is too large. Choose a smaller one.');
  return photo;
}

function parseMonth(value) {
  const month = Number(value);
  if (!Number.isInteger(month) || month < 1 || month > 12) throw new HttpError(400, 'Choose a month from 1 to 12.');
  return month;
}

// Counts one AI picture against today's limit, or refuses. This caps what the owner can be charged.
async function reserveToday() {
  const _id = new Date().toISOString().slice(0, 10);
  const day = await DayCount.findOneAndUpdate({ _id }, { $inc: { pictures: 1 } }, { upsert: true, returnDocument: 'after' });
  const release = () => DayCount.updateOne({ _id }, { $inc: { pictures: -1 } });
  if (day.pictures > config.aiDailyLimit) {
    await release();
    throw new HttpError(429, "Today's AI pictures are used up. Come back tomorrow to finish your calendar.");
  }
  return release;
}

export function calendarRoutes() {
  const router = express.Router();
  router.use(requireLogin);

  router.get('/', wrap(async (req, res) => {
    const pages = await Page.find({ owner: req.user.owner, photo: { $exists: true } }).select('-photo -art').sort({ month: 1 });
    res.json({ ai: ai.enabled, pages: pages.map(publicPage) });
  }));

  // One photo can fill several months at once.
  router.post('/photos', wrap(async (req, res) => {
    const photo = parsePhoto(req.body?.photo);
    if (!Array.isArray(req.body.months) || !req.body.months.length) throw new HttpError(400, 'Choose at least one month.');
    const months = [...new Set(req.body.months.map(parseMonth))];
    const pages = await Promise.all(months.map((month) => Page.findOneAndUpdate(
      { owner: req.user.owner, month },
      { $set: { photo, state: 'idle' }, $unset: { art: 1, artType: 1 }, $inc: { version: 1 } },
      { upsert: true, returnDocument: 'after' },
    )));
    res.json({ pages: pages.map(publicPage) });
  }));

  router.get('/:month/:kind(photo|art)', wrap(async (req, res) => {
    const page = await Page.findOne({ owner: req.user.owner, month: parseMonth(req.params.month) });
    const data = page?.[req.params.kind];
    if (!data) throw new HttpError(404, 'There is no picture for this month.');
    res.set({ 'Content-Type': req.params.kind === 'art' ? page.artType : 'image/jpeg', 'Cache-Control': 'private, no-cache' });
    res.send(data);
  }));

  router.post('/:month/art', wrap(async (req, res) => {
    if (!ai.enabled) throw new HttpError(503, 'AI pictures are not set up yet.');
    const { owner } = req.user;
    const month = parseMonth(req.params.month);
    const release = await reserveToday();

    // Claim the month and count the try in one step, so double clicks cannot buy two pictures.
    const page = await Page.findOneAndUpdate(
      {
        owner, month, photo: { $exists: true }, tries: { $lt: AI_TRIES_PER_MONTH },
        $or: [{ state: { $ne: 'working' } }, { startedAt: { $lt: new Date(Date.now() - STUCK_AFTER) } }],
      },
      { $set: { state: 'working', startedAt: new Date() }, $inc: { tries: 1 } },
      { returnDocument: 'after' },
    );
    if (!page) {
      await release();
      const now = await Page.findOne({ owner, month }).select('-photo -art');
      if (!now || !(await Page.exists({ owner, month, photo: { $exists: true } }))) throw new HttpError(400, 'Upload a photo for this month first.');
      if (isWorking(now)) throw new HttpError(409, 'This month is already being painted.');
      throw new HttpError(429, `This month has used its ${AI_TRIES_PER_MONTH} AI pictures.`);
    }

    try {
      const art = await ai.restyle(page.photo, month);
      // If the photo was swapped meanwhile, the version differs and the old picture is dropped.
      await Page.updateOne(
        { _id: page._id, version: page.version },
        { $set: { art: art.data, artType: art.type, state: 'idle' }, $inc: { version: 1 } },
      );
    } catch (err) {
      // A refused photo still counts as a try. Anything else was not the person's doing.
      const refused = err.status === 422;
      if (!refused) await release();
      await Page.updateOne({ _id: page._id }, { $set: { state: 'idle' }, $inc: { tries: refused ? 0 : -1 } });
      throw err;
    }
    res.json({ page: publicPage(await Page.findById(page._id).select('-photo -art')) });
  }));

  // Pictures go for good. The try count stays, or deleting would be a way round the limit.
  router.delete('/', wrap(async (req, res) => {
    await Page.updateMany(
      { owner: req.user.owner },
      { $unset: { photo: 1, art: 1, artType: 1 }, $set: { state: 'idle' }, $inc: { version: 1 } },
    );
    res.json({ ok: true });
  }));

  return router;
}
