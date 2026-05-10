const twilio = require('twilio');
const { sendMessage } = require('../services/claude');
const { notifyOwner } = require('../services/twilio');
const { save } = require('../models/order');

// Initial call — greet and start listening
function handleVoice(req, res) {
  const twiml = new twilio.twiml.VoiceResponse();
  const restaurant = req.restaurant;
  const voiceStyle = restaurant.voice_style || 'Polly.Joanna';
  const baseUrl = process.env.BASE_URL;

  const gather = twiml.gather({
    input: 'speech',
    action: `${baseUrl}/webhook/voice/gather`,
    method: 'POST',
    speechTimeout: 'auto',
    language: 'en-US',
  });

  gather.say(
    { voice: voiceStyle, language: 'en-US' },
    `Hello! Thank you for calling ${restaurant.name}. I'm ${restaurant.agent_name}, your AI order assistant. How can I help you today?`
  );

  twiml.redirect(`${baseUrl}/webhook/voice`);

  res.type('text/xml').send(twiml.toString());
}

// Each spoken turn
async function handleVoiceGather(req, res) {
  const twiml = new twilio.twiml.VoiceResponse();
  const restaurant = req.restaurant;
  const voiceStyle = restaurant.voice_style || 'Polly.Joanna';
  const baseUrl = process.env.BASE_URL;
  const customerPhone = req.body.From || req.body.Caller;
  const speechResult = req.body.SpeechResult || '';

  if (!speechResult.trim()) {
    const gather = twiml.gather({
      input: 'speech',
      action: `${baseUrl}/webhook/voice/gather`,
      method: 'POST',
      speechTimeout: 'auto',
    });
    gather.say({ voice: voiceStyle }, 'Sorry, I did not catch that. Could you please repeat your order?');
    res.type('text/xml').send(twiml.toString());
    return;
  }

  try {
    const { reply, confirmedOrder } = await sendMessage(restaurant, customerPhone, speechResult, 'voice');

    if (confirmedOrder) {
      await save({
        ...confirmedOrder,
        restaurant_id: restaurant.id,
        customer_phone: customerPhone,
        channel: 'voice',
      });
      await notifyOwner(restaurant, { ...confirmedOrder, customer_phone: customerPhone, channel: 'voice' });

      twiml.say({ voice: voiceStyle }, reply);
      twiml.hangup();
    } else {
      const gather = twiml.gather({
        input: 'speech',
        action: `${baseUrl}/webhook/voice/gather`,
        method: 'POST',
        speechTimeout: 'auto',
      });
      gather.say({ voice: voiceStyle }, reply);
      twiml.redirect(`${baseUrl}/webhook/voice/gather`);
    }
  } catch (err) {
    console.error('[Voice Handler]', err.message);
    twiml.say({ voice: voiceStyle }, 'Sorry, something went wrong. Please call again.');
    twiml.hangup();
  }

  res.type('text/xml').send(twiml.toString());
}

module.exports = { handleVoice, handleVoiceGather };
