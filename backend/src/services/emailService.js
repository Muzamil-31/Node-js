import createTransport from '../config/email.js';
import ErrorResponse from '../utils/errorResponse.js';

const createMailer = () => {
  const { SMTP_HOST, SMTP_USER, SMTP_PASS, EMAIL_FROM } = process.env;
  if (/^your[_-]/i.test(SMTP_PASS || '') || !SMTP_HOST || !EMAIL_FROM || Boolean(SMTP_USER) !== Boolean(SMTP_PASS)) {
    throw new ErrorResponse('Email service is not configured', 503);
  }
  const transport = createTransport(process.env);
  return (to, token) => transport.sendMail({
    from: EMAIL_FROM, to,
    subject: 'Reset your password',
    text: 'Your single-use password reset token expires in 10 minutes.\n\n' + token
  });
};

export default { createMailer };
