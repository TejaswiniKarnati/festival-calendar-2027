import mongoose from 'mongoose';
import { config } from './config.js';
import { createApp } from './app.js';
import { LoginCode, Page, User } from './models.js';

try {
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 8000 });
  // Wait for the unique indexes: "one email, one calendar" depends on them.
  await Promise.all([User.init(), LoginCode.init(), Page.init()]);
} catch (err) {
  console.error(`Could not connect to MongoDB: ${err.message}\nIs it running, and is MONGODB_URI in server/.env correct?`);
  process.exit(1);
}

createApp().listen(config.port, () => {
  console.log(`API ready on http://localhost:${config.port}`);
  if (!config.smtp) console.log('No SMTP set: login codes are shown on the login page and here.');
  console.log(config.gemini
    ? `AI pictures: on (${config.gemini.model}), up to ${config.aiDailyLimit} a day.`
    : 'AI pictures: off. Add GEMINI_API_KEY to server/.env to turn them on.');
  if (!config.adminEmails.length) console.log('No ADMIN_EMAILS set: nobody can open /admin.');
});
