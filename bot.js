const TelegramBot = require('node-telegram-bot-api');
const { OpenAI } = require('openai');
const express = require('express');

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const MODEL = process.env.MODEL || 'qwen/qwen3-coder:free';
const ALLOWED_USER_ID = parseInt(process.env.ALLOWED_USER_ID || '263593715');
const PORT = parseInt(process.env.PORT || '8080');

const app = express();

// Создаём бота без встроенного сервера — webhook через Express
const bot = new TelegramBot(TOKEN, { polling: false });

const client = new OpenAI({
  apiKey: OPENROUTER_API_KEY,
  baseURL: 'https://openrouter.ai/api/v1'
});

const conversations = {};

// Webhook endpoint
app.post(`/bot${TOKEN}`, (req, res) => {
  bot.processUpdate(req.body);
  res.status(200).end();
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use(express.json());

app.listen(PORT, async () => {
  console.log(`✅ Server listening on port ${PORT}`);
  
  const webhookUrl = process.env.WEBHOOK_URL || process.env.RAILWAY_PUBLIC_URL || process.env.DOMAIN;
  if (webhookUrl) {
    await bot.setWebHook(`${webhookUrl}/bot${TOKEN}`);
    console.log(`✅ Webhook set: ${webhookUrl}/bot***`);
  } else {
    console.log('⚠️ WEBHOOK_URL not set, webhook not configured');
  }
});

bot.onText(/\/start/, (msg) => {
  bot.sendMessage(msg.chat.id, '👋 Qwen AI Bot (OpenRouter) готов! Задайте вопрос.');
});

bot.on('message', async (msg) => {
  if (msg.from.id !== ALLOWED_USER_ID) return;
  if (!msg.text) return;

  const chatId = msg.chat.id;
  await bot.sendChatAction(chatId, 'typing');

  if (!conversations[chatId]) conversations[chatId] = [];
  conversations[chatId].push({ role: 'user', content: msg.text });

  if (conversations[chatId].length > 20) conversations[chatId] = conversations[chatId].slice(-20);

  try {
    const response = await client.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: 'You are a concise coding assistant. Keep responses under 4000 characters. Answer in the user\'s language.' },
        ...conversations[chatId]
      ]
    });

    const reply = response.choices[0].message.content;
    conversations[chatId].push({ role: 'assistant', content: reply });

    if (reply.length > 4000) {
      for (let i = 0; i < reply.length; i += 4000) {
        await bot.sendMessage(chatId, reply.slice(i, i + 4000), { parse_mode: 'Markdown' });
      }
    } else {
      await bot.sendMessage(chatId, reply, { parse_mode: 'Markdown' });
    }
  } catch (err) {
    console.error('AI Error:', err.message);
    bot.sendMessage(chatId, `❌ Ошибка: ${err.message}`);
  }
});

console.log(`✅ Bot started (model: ${MODEL})`);
