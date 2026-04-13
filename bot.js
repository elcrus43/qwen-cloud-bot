const TelegramBot = require('node-telegram-bot-api');
const { OpenAI } = require('openai');
const express = require('express');

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_BASE_URL = process.env.OPENAI_BASE_URL || 'https://openrouter.ai/api/v1';
const MODEL = process.env.MODEL || 'gemini-2.5-flash';
const ALLOWED_USER_ID = parseInt(process.env.ALLOWED_USER_ID || '263593715');
const PORT = parseInt(process.env.PORT || '8080');

const apiKey = OPENAI_API_KEY || OPENROUTER_API_KEY;
const baseURL = OPENAI_BASE_URL;

// Определяем публичный URL (обязательно с https://)
let PUBLIC_URL = process.env.WEBHOOK_URL || process.env.RAILWAY_PUBLIC_URL || '';
if (PUBLIC_URL && !PUBLIC_URL.startsWith('http')) {
  PUBLIC_URL = 'https://' + PUBLIC_URL;
}

const app = express();
app.use(express.json());

// Бот БЕЗ встроенного сервера — только Express
const bot = new TelegramBot(TOKEN, { polling: false });

const client = new OpenAI({
  apiKey: apiKey,
  baseURL: baseURL
});

const conversations = {};

// Webhook endpoint — единственный обработчик POST
app.post('/webhook', (req, res) => {
  bot.processUpdate(req.body);
  res.sendStatus(200);
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

async function setupWebhook() {
  if (PUBLIC_URL) {
    const url = `${PUBLIC_URL}/webhook`;
    try {
      await bot.setWebHook(url);
      console.log(`✅ Webhook set: ${url}`);
    } catch (err) {
      console.error('⚠️ Webhook setup failed:', err.message);
    }
  } else {
    console.log('⚠️ No WEBHOOK_URL set, using polling fallback');
    bot.startPolling();
  }
}

app.listen(PORT, () => {
  console.log(`✅ Server listening on port ${PORT}`);
  console.log(`🌐 Public URL: ${PUBLIC_URL || 'not set'}`);
  setupWebhook();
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
    console.error('AI Error Details:', JSON.stringify(err.response?.data || err.cause || {}, null, 2));
    bot.sendMessage(chatId, `❌ Ошибка AI: ${err.message}\nПроверьте OPENROUTER_API_KEY`);
  }
});

console.log(`✅ Bot started (model: ${MODEL})`);
