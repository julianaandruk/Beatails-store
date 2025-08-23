const express = require('express');
const db = require('../db');
const verifyToken = require('../verifyToken');

const router = express.Router();

// 📋 Gauti vartotojo favorites
router.get('/', verifyToken, (req, res) => {
  try {
    const rows = db.prepare('SELECT p.* FROM favorites f JOIN products p ON f.productId = p.id WHERE f.userId = ?').all(req.user.id);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Nepavyko gauti mėgstamiausių.' });
  }
});

// ➕ Pridėti prie favorites
router.post('/', verifyToken, (req, res) => {
  const { productId } = req.body;

  if (!productId) {
    return res.status(400).json({ error: 'Trūksta productId' });
  }

  try {
    db.prepare('INSERT OR IGNORE INTO favorites (userId, productId) VALUES (?, ?)').run(req.user.id, productId);
    res.json({ message: 'Pridėta prie mėgstamiausių' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Nepavyko pridėti.' });
  }
});

// 🗑️ Pašalinti iš favorites
router.delete('/:productId', verifyToken, (req, res) => {
  const productId = req.params.productId;

  try {
    db.prepare('DELETE FROM favorites WHERE userId = ? AND productId = ?').run(req.user.id, productId);
    res.json({ message: 'Pašalinta iš mėgstamiausių' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Nepavyko pašalinti.' });
  }
});

module.exports = router;
