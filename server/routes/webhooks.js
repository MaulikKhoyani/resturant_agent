const router = require('express').Router();
const tenantMiddleware = require('../middleware/tenant');
const { handleSms } = require('../handlers/sms');
const { handleWhatsapp } = require('../handlers/whatsapp');
const { handleVoice, handleVoiceGather } = require('../handlers/voice');

router.post('/sms', tenantMiddleware, handleSms);
router.post('/whatsapp', tenantMiddleware, handleWhatsapp);
router.post('/voice', tenantMiddleware, handleVoice);
router.post('/voice/gather', tenantMiddleware, handleVoiceGather);

module.exports = router;
