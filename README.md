# Festival Calendar 2027
Live site: https://your-site-name.onrender.com

People log in with their email, upload photos, and get a 12-page calendar for 2027. AI repaints each photo for that month's celebration. The finished calendar downloads as an A4 PDF.

React (Vite) · Node.js + Express · MongoDB · Google Gemini for the pictures

## Run it on your computer

You need Node.js 20 or newer, and MongoDB (installed locally, or a free Atlas cluster).

```bash
npm install
cp server/.env.example server/.env     # Windows: copy server\.env.example server\.env
npm run dev
```

Open http://localhost:5173. With the email settings blank, the login code is shown on the login page.

## Turn on the AI pictures

1. Make a key at https://aistudio.google.com/apikey and turn on billing for it. The picture models have no free tier.
2. In `server/.env`, set `GEMINI_API_KEY=your-key`.
3. Stop the server with Ctrl + C and run `npm run dev` again.

Without a key the calendar still works: it uses the uploaded photos with a festival design for each month.

### What it costs you

Google listed $0.0336 for each picture when this was built, so one 12-month calendar is about $0.40. People don't pay, so you do. Three limits protect you:

- `AI_DAILY_LIMIT` in `server/.env`: pictures per day for the whole site (60 is about $2)
- `AI_TRIES_PER_MONTH` in `shared/options.js`: tries for each month of a person's calendar (2)
- One calendar for each email

Also set a budget alert in your Google account.

## Owner page

Put your email in `ADMIN_EMAILS`, log in with it, and open `/admin`. You can see who has logged in and download `user-logins.csv`, which opens in Excel. It holds personal details, so keep it private.

## Go live

1. Fill in the `SMTP_` settings from any email provider, so login codes are emailed.
2. Set `NODE_ENV=production`, `APP_URL` (your https address) and a long random `SESSION_SECRET`.
3. Run `npm run build`, then `npm start`. One server delivers the site and the API. Put it behind HTTPS.

Photos are stored in MongoDB: about 3 to 6 MB for a painted calendar, so watch the size of a free Atlas cluster.
The server trusts one proxy in front of it (as on Render or Railway). If yours has more, change `trust proxy` in `server/src/app.js`.

## Where things are

| To change | Open |
| --- | --- |
| Festivals and dates | `shared/options.js` |
| What the AI is asked to paint | `server/src/scenes.js` |
| Design of each month's page | `client/src/lib/motifs.js` |
| Page layout and PDF | `client/src/lib/calendar.js` |
| Login page and login server code | `client/src/pages/Login.jsx`, `server/src/auth.js` |
| Upload button and calendar screen | `client/src/pages/Calendar.jsx` |
| Snow, hills and lights | `client/src/components/WinterSky.jsx` |

Dates set by the moon, such as Eid, can move by a day. Check them against your local calendar.

## Tests

With MongoDB running: `npm test`. The tests never call the real AI.
