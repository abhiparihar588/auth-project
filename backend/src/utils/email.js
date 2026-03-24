import nodemailer from 'nodemailer';
import { ENV } from '../config/env.js';

// Transporter configuration
const transporter = nodemailer.createTransport({
  host: ENV.SMTP_HOST,
  port: parseInt(ENV.SMTP_PORT),
  auth: {
    user: ENV.SMTP_USER,
    pass: ENV.SMTP_PASS,
  },
});

export const sendEmail = async (to, subject, html) => {
  try {
    const info = await transporter.sendMail({
      from: ENV.EMAIL_FROM,
      to,
      subject,
      html,
    });
    console.log(`✉️ Email sent to ${to}: ${info.messageId}`);
    // If using Ethereal, you can log the preview URL here
    if (ENV.SMTP_HOST.includes('ethereal')) {
      console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
    }
  } catch (error) {
    console.error('❌ Error sending email:', error);
    throw new Error('Email sending failed');
  }
};
