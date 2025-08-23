const express = require('express');
const nodemailer = require('nodemailer');

const router = express.Router();

router.post('/', async (req, res) => {
  const { name, email, message } = req.body;

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'julassites@gmail.com', // arba kitas paštas
        pass: 'zvzo vjka pnly kqrj', // įrašai savo app password
      },
    });

    const mailOptions = {
      from: email,
      to: 'julassites@gmail.com', // čia įmonės paštas
      subject: `Nauja žinutė iš svetainės: ${name}`,
      text: `
Vardas: ${name}
El. paštas: ${email}

Žinutė:
${message}
      `,
    };

    await transporter.sendMail(mailOptions);

    res.json({ success: true });
  } catch (err) {
    console.error('Klaida siunčiant el. laišką:', err);
    res.status(500).json({ success: false, error: 'Nepavyko išsiųsti laiško' });
  }
});

module.exports = router;
