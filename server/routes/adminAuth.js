const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

// Fiksuoti prisijungimai (vėliau gali perkelti į .env)
const ADMIN_EMAIL = "admin@beatails.lt";
const ADMIN_PASSWORD = "labaiSlaptas123";
const SECRET = "slaptas_token_raktas";

router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    const token = jwt.sign({ email, role: "admin" }, SECRET, { expiresIn: "1h" });
    return res.json({ token });
  }

  res.status(401).json({ message: "Neteisingi duomenys" });
});

module.exports = router;
