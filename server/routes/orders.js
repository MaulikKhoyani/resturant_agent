const router = require('express').Router();
const { getAll, getToday } = require('../models/order');
const { listAll, findById } = require('../models/restaurant');

// GET /orders?restaurant_id=1
router.get('/', (req, res) => {
  const { restaurant_id } = req.query;
  if (!restaurant_id) {
    return res.status(400).json({ error: 'restaurant_id query param required' });
  }
  const orders = getAll(restaurant_id);
  res.json({ count: orders.length, orders });
});

// GET /orders/today?restaurant_id=1
router.get('/today', (req, res) => {
  const { restaurant_id } = req.query;
  if (!restaurant_id) {
    return res.status(400).json({ error: 'restaurant_id query param required' });
  }
  const orders = getToday(restaurant_id);
  const total = orders.reduce((sum, o) => sum + (o.subtotal || 0), 0);
  res.json({ count: orders.length, total: total.toFixed(2), orders });
});

module.exports = router;
