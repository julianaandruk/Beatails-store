const express = require('express');
const db = require('../db');
const verifyToken = require('../verifyToken');

const router = express.Router();

// 📋 Gauti vartotojo krepšelį
router.get('/', verifyToken, (req, res) => {
  try {
    const rows = db.prepare(`
      SELECT p.*, c.quantity, c.color
      FROM cart_items c
      JOIN products p ON c.productId = p.id
      WHERE c.userId = ?
    `).all(req.user.id);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Nepavyko gauti krepšelio.' });
  }
});

// ➕ Pridėti prekę į krepšelį
router.post('/', verifyToken, (req, res) => {
  const { productId, quantity, color } = req.body;

  if (!productId) {
    return res.status(400).json({ error: 'Trūksta productId.' });
  }

  try {
    const stmt = db.prepare(`
      INSERT INTO cart_items (userId, productId, quantity, color)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(userId, productId, color)
      DO UPDATE SET quantity = quantity + ?
    `);
    stmt.run(req.user.id, productId, quantity || 1, color, quantity || 1);

    res.json({ message: 'Prekė pridėta į krepšelį' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Nepavyko pridėti į krepšelį.' });
  }
});

// ✏️ Atnaujinti kiekį
router.put('/:productId', verifyToken, (req, res) => {
  const productId = req.params.productId;
  const { quantity, color } = req.body;

  if (!quantity || quantity < 1) {
    return res.status(400).json({ error: 'Neteisingas kiekis.' });
  }

  try {
    db.prepare(`
      UPDATE cart_items
      SET quantity = ?
      WHERE userId = ? AND productId = ? AND color = ?
    `).run(quantity, req.user.id, productId, color);

    res.json({ message: 'Kiekis atnaujintas' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Nepavyko atnaujinti kiekio.' });
  }
});

// 🗑️ Pašalinti prekę iš krepšelio
router.delete('/:productId/:color', verifyToken, (req, res) => {
  const productId = req.params.productId;
  const color = req.params.color;

  try {
    db.prepare(`
      DELETE FROM cart_items
      WHERE userId = ? AND productId = ? AND color = ?
    `).run(req.user.id, productId, color);

    res.json({ message: 'Prekė pašalinta iš krepšelio' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Nepavyko pašalinti.' });
  }
});

// 🗑️ Išvalyti visą krepšelį
router.delete('/', verifyToken, (req, res) => {
  try {
    db.prepare(`DELETE FROM cart_items WHERE userId = ?`).run(req.user.id);
    res.json({ message: 'Krepšelis išvalytas' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Nepavyko išvalyti krepšelio.' });
  }
});

module.exports = router;
