const { getDb, persist } = require('../config/database');

function findByPhone(phone) {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM restaurants WHERE twilio_phone = ? OR twilio_whatsapp = ?');
  const rows = stmt.getAsObject([phone, phone]);
  stmt.free();
  return rows.id ? rows : null;
}

function findById(id) {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM restaurants WHERE id = ?');
  const rows = stmt.getAsObject([id]);
  stmt.free();
  return rows.id ? rows : null;
}

function create(data) {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO restaurants (name, agent_name, twilio_phone, twilio_whatsapp, owner_phone, menu, hours, address, voice_style)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run([
    data.name,
    data.agent_name || 'Alex',
    data.twilio_phone || null,
    data.twilio_whatsapp || null,
    data.owner_phone,
    typeof data.menu === 'string' ? data.menu : JSON.stringify(data.menu),
    data.hours || 'Monday-Sunday, 11:00 AM - 10:00 PM',
    data.address || '',
    data.voice_style || 'Polly.Joanna',
  ]);
  stmt.free();
  persist();
  const result = db.exec('SELECT last_insert_rowid() as id');
  return result[0].values[0][0];
}

function listAll() {
  const db = getDb();
  const result = db.exec('SELECT id, name, agent_name, twilio_phone, twilio_whatsapp, owner_phone, hours, address, voice_style FROM restaurants');
  if (!result.length) return [];
  const cols = result[0].columns;
  return result[0].values.map(row =>
    Object.fromEntries(cols.map((c, i) => [c, row[i]]))
  );
}

module.exports = { findByPhone, findById, create, listAll };
