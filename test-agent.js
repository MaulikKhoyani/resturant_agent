require('dotenv').config();
const readline = require('readline');
const { initDb } = require('./server/config/database');
const { create, findById } = require('./server/models/restaurant');
const { sendMessage } = require('./server/services/claude');

const DEMO_RESTAURANT = {
  name: 'The Global Kitchen',
  agent_name: 'Alex',
  twilio_phone: '+10000000000',
  twilio_whatsapp: 'whatsapp:+10000000000',
  owner_phone: '+10000000001',
  address: '123 Main Street, Downtown',
  hours: 'Monday-Sunday, 11:00 AM - 10:00 PM',
  voice_style: 'Polly.Joanna',
  menu: JSON.stringify([
    {
      category: 'STARTERS',
      items: [
        { name: 'Garlic Bread', price: 4.99, description: 'Toasted with herb butter' },
        { name: 'Caesar Salad', price: 8.99, description: 'Romaine, parmesan, croutons' },
        { name: 'Spring Rolls (4 pcs)', price: 6.99, description: 'Vegetable, with sweet chili sauce' },
      ],
    },
    {
      category: 'MAINS',
      items: [
        { name: 'Grilled Chicken', price: 16.99, description: 'With seasonal vegetables and rice' },
        { name: 'Beef Burger', price: 14.99, description: 'Angus beef, lettuce, tomato, fries' },
        { name: 'Pasta Carbonara', price: 13.99, description: 'Spaghetti, pancetta, egg, parmesan' },
        { name: 'Veggie Bowl', price: 12.99, description: 'Quinoa, roasted veggies, tahini dressing' },
        { name: 'Grilled Salmon', price: 19.99, description: 'With lemon butter sauce and asparagus' },
      ],
    },
    {
      category: 'DRINKS',
      items: [
        { name: 'Fresh Lemonade', price: 3.99 },
        { name: 'Iced Coffee', price: 4.49 },
        { name: 'Orange Juice', price: 3.49 },
        { name: 'Sparkling Water', price: 2.49 },
      ],
    },
    {
      category: 'DESSERTS',
      items: [
        { name: 'Chocolate Lava Cake', price: 7.99 },
        { name: 'Tiramisu', price: 6.99 },
        { name: 'Ice Cream (2 scoops)', price: 4.99 },
      ],
    },
  ]),
};

async function main() {
  await initDb();

  let restaurant;
  try {
    const id = create(DEMO_RESTAURANT);
    restaurant = findById(id);
  } catch {
    const { findByPhone } = require('./server/models/restaurant');
    restaurant = findByPhone(DEMO_RESTAURANT.twilio_phone);
  }

  let channel = 'sms';
  const customerPhone = '+1555TEST0000';

  console.log('\n════════════════════════════════════════════════');
  console.log('  Restaurant AI Agent — Local Test Console');
  console.log('════════════════════════════════════════════════');
  console.log(`  Restaurant: ${restaurant.name}`);
  console.log(`  Agent: ${restaurant.agent_name}`);
  console.log(`  Channel: ${channel}  (change with /channel sms|whatsapp|voice)`);
  console.log('  Commands: /channel <ch> | /reset | /quit');
  console.log('════════════════════════════════════════════════\n');

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  const { clear } = require('./server/models/conversation');

  async function greet() {
    const { reply } = await sendMessage(restaurant, customerPhone, 'Hello', channel);
    console.log(`\n🤖 ${restaurant.agent_name} (${channel}): ${reply}\n`);
  }

  await greet();

  rl.on('line', async (input) => {
    const line = input.trim();
    if (!line) return;

    if (line === '/quit') { rl.close(); return; }
    if (line === '/reset') {
      clear(restaurant.id, customerPhone);
      console.log('\n[Conversation reset]\n');
      await greet();
      return;
    }
    if (line.startsWith('/channel ')) {
      channel = line.split(' ')[1];
      clear(restaurant.id, customerPhone);
      console.log(`\n[Channel switched to: ${channel}]\n`);
      await greet();
      return;
    }

    try {
      const { reply, confirmedOrder } = await sendMessage(restaurant, customerPhone, line, channel);
      console.log(`\n🤖 ${restaurant.agent_name} (${channel}): ${reply}\n`);
      if (confirmedOrder) {
        console.log('✅ ORDER CONFIRMED:');
        console.log(JSON.stringify(confirmedOrder, null, 2));
        console.log('\n[Conversation cleared — start a new order]\n');
      }
    } catch (err) {
      console.error('Error:', err.message);
    }
  });

  rl.on('close', () => process.exit(0));
}

main().catch(console.error);
