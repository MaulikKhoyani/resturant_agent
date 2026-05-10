const twilio = require('twilio');
const { sendMessage } = require('../services/claude');
const { notifyOwner } = require('../services/twilio');
const { save } = require('../models/order');

async function handleSms(req, res) {
  const twiml = new twilio.twiml.MessagingResponse();
  const restaurant = req.restaurant;
  const customerPhone = req.body.From;
  const userMessage = req.body.Body || '';

  try {
    const { reply, confirmedOrder } = await sendMessage(restaurant, customerPhone, userMessage, 'sms');

    if (confirmedOrder) {
      await save({
        ...confirmedOrder,
        restaurant_id: restaurant.id,
        customer_phone: customerPhone,
        channel: 'sms',
      });
      await notifyOwner(restaurant, { ...confirmedOrder, customer_phone: customerPhone, channel: 'sms' });
    }

    twiml.message(reply);
  } catch (err) {
    console.error('[SMS Handler]', err.message);
    twiml.message('Sorry, something went wrong. Please try again.');
  }

  res.type('text/xml').send(twiml.toString());
}

module.exports = { handleSms };
