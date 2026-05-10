const router = require('express').Router();
const { create, listAll } = require('../models/restaurant');

// POST /admin/restaurant — add a new restaurant client
router.post('/restaurant', (req, res) => {
  const { name, agent_name, twilio_phone, twilio_whatsapp, owner_phone, menu, hours, address, voice_style } = req.body;

  if (!name || !owner_phone || !menu) {
    return res.status(400).json({ error: 'name, owner_phone, and menu are required' });
  }

  try {
    const id = create({ name, agent_name, twilio_phone, twilio_whatsapp, owner_phone, menu, hours, address, voice_style });
    res.status(201).json({ message: 'Restaurant created', id });
  } catch (err) {
    if (err.message && err.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'A restaurant with that phone number already exists' });
    }
    console.error('[Admin]', err.message);
    res.status(500).json({ error: 'Failed to create restaurant' });
  }
});

// GET /admin/restaurants — list all restaurant clients
router.get('/restaurants', (req, res) => {
  const restaurants = listAll();
  res.json({ count: restaurants.length, restaurants });
});

module.exports = router;
