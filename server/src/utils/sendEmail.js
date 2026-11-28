const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

/**
 * Sends a transactional email. Fails silently (logs) in dev if SMTP is unconfigured,
 * so local development isn't blocked by missing credentials.
 */
const sendEmail = async ({ to, subject, html }) => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn(`[Email] SMTP not configured. Would have sent "${subject}" to ${to}`);
    return Promise.resolve(); // Return resolved promise so it doesn't break
  }
  
  try {
    await transporter.sendMail({
      from: `"EduSwap" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`[Email] Successfully sent "${subject}" to ${to}`);
  } catch (error) {
    console.error(`[Email] Failed to send "${subject}" to ${to}:`, error.message);
    throw error;
  }
};

module.exports = sendEmail;
