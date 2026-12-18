import nodemailer from 'nodemailer';

export default function createTransport({ SMTP_HOST, SMTP_PORT = 587, SMTP_USER, SMTP_PASS }) {
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: Number(SMTP_PORT) === 465,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined
  });
}
