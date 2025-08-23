require('dotenv').config(); // turi būti viršuje
const express = require('express');
const db = require('./db');
const verifyToken = require('./verifyToken');
const router = express.Router();

// Gauti savo užsakymus (MyOrders)
router.get('/my', verifyToken, (req, res) => {
  try {
    const orders = db.prepare(`
      SELECT * FROM orders
      WHERE userEmail = ?
      ORDER BY createdAt DESC
    `).all(req.user.email);

    res.json(orders);
  } catch (err) {
    console.error('❌ Klaida gaunant užsakymus:', err);
    res.status(500).json({ error: 'Nepavyko gauti užsakymų' });
  }
});

// Gauti visus užsakymus (Admin panelė)
router.get('/all', verifyToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Tik administratorius gali peržiūrėti visus užsakymus' });
  }

  try {
    const orders = db.prepare(`
      SELECT * FROM orders
      ORDER BY createdAt DESC
    `).all();

    res.json(orders);
  } catch (err) {
    console.error('❌ Klaida gaunant visus užsakymus:', err);
    res.status(500).json({ error: 'Nepavyko gauti visų užsakymų' });
  }
});

module.exports = router;
