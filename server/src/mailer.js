import nodemailer from 'nodemailer';
import { config } from './config.js';

const transport = config.smtp && nodemailer.createTransport({
  host: config.smtp.host,
  port: config.smtp.port,
  secure: config.smtp.port === 465,
  auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
});

export const canSendMail = Boolean(transport);

export async function sendLoginCode(email, code) {
  if (!transport) {
    console.log(`\n  Login code for ${email}: ${code}\n`);
    return;
  }
  await transport.sendMail({
    from: config.mailFrom,
    to: email,
    subject: `${code} is your Festival Calendar 2027 code`,
    text: `Your login code is ${code}. It works for 10 minutes.\n\nIf you didn't ask for it, ignore this email.`,
  });
}
