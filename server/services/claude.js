const Anthropic = require('@anthropic-ai/sdk');
const { buildSystemPrompt } = require('../utils/prompt-builder');
const { getHistory, addMessage, clear } = require('../models/conversation');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = process.env.CLAUDE_MODEL || 'claude-haiku-4-5-20251001';

const ORDER_REGEX = /\[ORDER_CONFIRMED\]([\s\S]*?)\[\/ORDER_CONFIRMED\]/;

async function sendMessage(restaurant, customerPhone, userMessage, channel) {
  const history = getHistory(restaurant.id, customerPhone);
  addMessage(restaurant.id, customerPhone, 'user', userMessage);

  const messages = [...history, { role: 'user', content: userMessage }];
  const systemPrompt = buildSystemPrompt(restaurant, channel);

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system: systemPrompt,
    messages,
  });

  const rawReply = response.content[0].text;

  let confirmedOrder = null;
  const match = rawReply.match(ORDER_REGEX);
  if (match) {
    try {
      const parsed = JSON.parse(match[1].trim());
      parsed.order_number = parsed.order_number.replace('TIMESTAMP', Date.now().toString());
      confirmedOrder = parsed;
    } catch (e) {
      console.error('[Claude] Failed to parse order JSON:', e.message);
    }
  }

  const cleanReply = rawReply.replace(ORDER_REGEX, '').trim();

  addMessage(restaurant.id, customerPhone, 'assistant', cleanReply);

  if (confirmedOrder) {
    clear(restaurant.id, customerPhone);
  }

  return { reply: cleanReply, confirmedOrder };
}

module.exports = { sendMessage };
