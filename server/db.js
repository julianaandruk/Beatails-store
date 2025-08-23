const Database = require('better-sqlite3');
const db = new Database('./database/koloneles.db');

// Sukuriame vartotojų lentelę
db.prepare(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT UNIQUE,
    password TEXT,
    role TEXT DEFAULT 'user'
  )
`).run();

// Sukuriame produktų lentelę
db.prepare(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    price REAL,
    power TEXT,
    category TEXT,
    image TEXT
  )
`).run();

// Sukuriame užsakymų lentelę
db.prepare(`
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userEmail TEXT,
    items TEXT,
    total REAL,
    createdAt TEXT
  )
`).run();

module.exports = db;