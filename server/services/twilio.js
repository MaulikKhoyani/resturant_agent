const twilio = require('twilio');

let twilioClient;

function getClient() {
  if (!twilioClient) {
    twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
  }
  return twilioClient;
}

async function notifyOwner(restaurant, order) {
  if (!process.env.ENABLE_ORDER_NOTIFICATIONS || process.env.ENABLE_ORDER_NOTIFICATIONS !== 'true') return;

  const items = (typeof order.items === 'string' ? JSON.parse(order.items) : order.items)
    .map(i => `  • ${i.qty}x ${i.name} — $${i.price.toFixed(2)}`)
    .join('\n');

  const message = [
    `NEW ORDER #${order.order_number}`,
    `Restaurant: ${restaurant.name}`,
    `Customer: ${order.customer_name || 'N/A'} | ${order.customer_phone}`,
    `Type: ${order.order_type.toUpperCase()}`,
    `Channel: ${order.channel}`,
    '',
    'ITEMS:',
    items,
    '',
    `TOTAL: $${Number(order.subtotal).toFixed(2)}`,
    `ETA: ${order.order_type === 'delivery' ? '45-60 min' : '25-35 min'}`,
  ].join('\n');

  const ownerPhone = restaurant.owner_phone;
  const from = restaurant.twilio_whatsapp || restaurant.twilio_phone;

  try {
    if (ownerPhone.startsWith('whatsapp:') || (from && from.startsWith('whatsapp:'))) {
      await getClient().messages.create({
        from: from.startsWith('whatsapp:') ? from : `whatsapp:${from}`,
        to: ownerPhone.startsWith('whatsapp:') ? ownerPhone : `whatsapp:${ownerPhone}`,
        body: message,
      });
    } else {
      await getClient().messages.create({
        from: restaurant.twilio_phone,
        to: ownerPhone,
        body: message,
      });
    }
    console.log(`[Notify] Owner notified for order ${order.order_number}`);
  } catch (err) {
    console.error('[Notify] Failed to notify owner:', err.message);
  }
}

module.exports = { notifyOwner };
