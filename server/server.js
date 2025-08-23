const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const db = require('./db');
const bodyParser = require('body-parser');
const contactRoutes = require('./routes/contact');

dotenv.config(); // 👈 Turi būti pirmas!

const app = express();

// 🌟 1️⃣ Pirmiausia įdedam WEBHOOK — su raw body parser
app.use('/webhook', require('./webhook'));

// 🌟 2️⃣ Tada dedam JSON parserį visiems likusiems route'ams
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 🌟 3️⃣ Visi tavo API maršrutai:
app.use('/api/stripe', require('./stripe'));
app.use('/api/auth', require('./auth'));
app.use('/api/products', require('./products'));
app.use('/api/orders', require('./orders'));
app.use('/api/admin', require('./routes/adminAuth'));
app.use('/api/favorites', require('./routes/favorites'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/contact', contactRoutes);

// 🌟 4️⃣ Prenumerata endpoint
app.post('/api/subscribe', (req, res) => {
  const { email } = req.body;

  if (!email || !email.includes('@')) {
    return res.status(400).json({ success: false, message: 'Neteisingas el. pašto adresas.' });
  }

  try {
    const stmt = db.prepare('INSERT OR IGNORE INTO subscribers (email) VALUES (?)');
    stmt.run(email);
    res.json({ success: true, message: 'Prenumerata sėkminga!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Serverio klaida.' });
  }
});

// 🌟 5️⃣ Sveikinimas
app.get('/', (req, res) => {
  res.send('Beatails backend veikia');
});

// 🌟 6️⃣ Paleidimas
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Serveris paleistas per portą ${PORT}`));
