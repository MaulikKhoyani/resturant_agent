const { getDb, persist } = require('../config/database');

function save(data) {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO orders (order_number, restaurant_id, customer_phone, channel, items, subtotal, order_type, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run([
    data.order_number,
    data.restaurant_id,
    data.customer_phone,
    data.channel,
    typeof data.items === 'string' ? data.items : JSON.stringify(data.items),
    data.subtotal || 0,
    data.order_type || 'pickup',
    data.status || 'confirmed',
  ]);
  stmt.free();
  persist();
}

function getAll(restaurantId) {
  const db = getDb();
  const result = db.exec(
    `SELECT * FROM orders WHERE restaurant_id = ${Number(restaurantId)} ORDER BY created_at DESC`
  );
  if (!result.length) return [];
  const cols = result[0].columns;
  return result[0].values.map(row =>
    Object.fromEntries(cols.map((c, i) => [c, row[i]]))
  );
}

function getToday(restaurantId) {
  const db = getDb();
  const result = db.exec(
    `SELECT * FROM orders WHERE restaurant_id = ${Number(restaurantId)} AND DATE(created_at) = DATE('now') ORDER BY created_at DESC`
  );
  if (!result.length) return [];
  const cols = result[0].columns;
  return result[0].values.map(row =>
    Object.fromEntries(cols.map((c, i) => [c, row[i]]))
  );
}

module.exports = { save, getAll, getToday };
