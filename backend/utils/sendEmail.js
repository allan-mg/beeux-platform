const getEmailTransporter = require("../config/email");

const sendEmail = async ({ to, subject, text, html, attachments = [] }) => {
  if (!to || !subject || (!text && !html)) {
    throw new Error("Missing required email fields");
  }

  const transporter = getEmailTransporter();

  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
    html,
    attachments,
  });

  return {
    messageId: info.messageId,
    accepted: info.accepted,
    rejected: info.rejected,
  };
};

module.exports = sendEmail;
