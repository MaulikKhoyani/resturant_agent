const { findByPhone } = require('../models/restaurant');

function tenantMiddleware(req, res, next) {
  const toNumber = req.body.To || req.body.to || '';
  if (!toNumber) {
    return res.status(400).send('Missing To field');
  }

  const restaurant = findByPhone(toNumber);
  if (!restaurant) {
    console.warn(`[Tenant] No restaurant found for number: ${toNumber}`);
    return res.status(404).send('Restaurant not found');
  }

  req.restaurant = restaurant;
  next();
}

module.exports = tenantMiddleware;
