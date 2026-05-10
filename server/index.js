require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { initDb } = require('./config/database');

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'Restaurant AI Agent', version: '1.0.0' });
});

app.use('/webhook', require('./routes/webhooks'));
app.use('/orders', require('./routes/orders'));
app.use('/admin', require('./routes/admin'));

const PORT = process.env.PORT || 3001;

initDb().then(() => {
  app.listen(PORT, () => {
    console.log('═══════════════════════════════════════════════════');
    console.log('  Restaurant AI Agent — Multi-tenant SaaS          ');
    console.log('═══════════════════════════════════════════════════');
    console.log(`  Server running on port ${PORT}`);
    console.log(`  Base URL: ${process.env.BASE_URL || `http://localhost:${PORT}`}`);
    console.log('  Channels: SMS | WhatsApp | Voice');
    console.log('═══════════════════════════════════════════════════');
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});
