// In-memory conversation store keyed by "restaurantId:customerPhone"
const conversations = new Map();
const TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
const MAX_MESSAGES = 20;

function key(restaurantId, customerPhone) {
  return `${restaurantId}:${customerPhone}`;
}

function getHistory(restaurantId, customerPhone) {
  const k = key(restaurantId, customerPhone);
  const entry = conversations.get(k);
  if (!entry) return [];
  if (Date.now() - entry.lastActivity > TIMEOUT_MS) {
    conversations.delete(k);
    return [];
  }
  return entry.messages;
}

function addMessage(restaurantId, customerPhone, role, content) {
  const k = key(restaurantId, customerPhone);
  const entry = conversations.get(k) || { messages: [], lastActivity: Date.now() };
  entry.messages.push({ role, content });
  if (entry.messages.length > MAX_MESSAGES) {
    entry.messages = entry.messages.slice(-MAX_MESSAGES);
  }
  entry.lastActivity = Date.now();
  conversations.set(k, entry);
}

function clear(restaurantId, customerPhone) {
  conversations.delete(key(restaurantId, customerPhone));
}

module.exports = { getHistory, addMessage, clear };
