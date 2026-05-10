const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(__dirname, '../../database.sqlite');

let db;

async function initDb() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS restaurants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      agent_name TEXT NOT NULL DEFAULT 'Alex',
      twilio_phone TEXT UNIQUE,
      twilio_whatsapp TEXT UNIQUE,
      owner_phone TEXT NOT NULL,
      menu TEXT NOT NULL,
      hours TEXT NOT NULL DEFAULT 'Monday-Sunday, 11:00 AM - 10:00 PM',
      address TEXT NOT NULL DEFAULT '',
      voice_style TEXT NOT NULL DEFAULT 'Polly.Joanna',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL,
      restaurant_id INTEGER NOT NULL,
      customer_phone TEXT NOT NULL,
      channel TEXT NOT NULL,
      items TEXT NOT NULL,
      subtotal REAL NOT NULL DEFAULT 0,
      order_type TEXT NOT NULL DEFAULT 'pickup',
      status TEXT NOT NULL DEFAULT 'confirmed',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (restaurant_id) REFERENCES restaurants(id)
    )
  `);

  persist();
  return db;
}

function persist() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function getDb() {
  return db;
}

module.exports = { initDb, getDb, persist };
