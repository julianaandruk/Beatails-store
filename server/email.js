const nodemailer = require('nodemailer');

// Konfigūruok siuntimo serverį
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.MAIL_USER,       // pvz. infoaromeo@gmail.com
    pass: process.env.MAIL_PASS        // App password
  }
});

// Funkcija siųsti el. laišką
async function sendEmail({ to, subject, html }) {
  const mailOptions = {
    from: `"Beatails" <${process.env.MAIL_USER}>`,
    to,
    subject,
    html
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`📧 Laiškas išsiųstas: ${to}`);
  } catch (err) {
    console.error('❌ Nepavyko išsiųsti laiško:', err);
  }
}

module.exports = sendEmail;
