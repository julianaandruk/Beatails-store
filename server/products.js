const express = require('express');
const db = require('./db');
const verifyToken = require('./verifyToken');
const router = express.Router();

// 📦 Gauti visus produktus
router.get('/', (req, res) => {
  const products = db.prepare('SELECT * FROM products').all();
  res.json(products);
});

// 🔍 Gauti produktą pagal ID
router.get('/:id', (req, res) => {
  const stmt = db.prepare('SELECT * FROM products WHERE id = ?');
  const product = stmt.get(req.params.id);

  if (product) {
    res.json(product);
  } else {
    res.status(404).json({ error: 'Produktas nerastas' });
  }
});

// ➕ Pridėti naują produktą
router.post('/', verifyToken, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Tik administratorius gali pridėti' });

  const { title, description, price, power, category, color, images } = req.body;

  try {
    const result = db.prepare(
      'INSERT INTO products (title, description, price, power, category, color, images) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(
      title,
      description,
      price,
      power,
      category,
      color,
      JSON.stringify(images)
    );

    res.json({ message: 'Produktas pridėtas', id: result.lastInsertRowid });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Klaida įrašant į DB' });
  }
});

// ✏️ Redaguoti produktą
router.put('/:id', verifyToken, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Tik administratorius gali redaguoti' });

  const { title, description, price, power, category, color, images } = req.body;

  try {
    db.prepare(
      'UPDATE products SET title=?, description=?, price=?, power=?, category=?, color=?, images=? WHERE id=?'
    ).run(
      title,
      description,
      price,
      power,
      category,
      color,
      JSON.stringify(images),
      req.params.id
    );

    res.json({ message: 'Produktas atnaujintas' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Klaida atnaujinant DB' });
  }
});

// 🗑️ Ištrinti produktą
router.delete('/:id', verifyToken, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Tik administratorius gali trinti' });

  try {
    db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
    res.json({ message: 'Produktas ištrintas' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Klaida trinant produktą' });
  }
});

module.exports = router;
