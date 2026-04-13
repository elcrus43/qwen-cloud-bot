# Qwen Cloud Bot — Контекст проекта

## Что делаем
Telegram-бот на Railway, который работает как **AI-ассистент для программирования**.

## Текущий стек
- **Node.js** + `node-telegram-bot-api` + `openai` + `express`
- **Railway** — хостинг (webhook mode)
- **AI API**: Gemini 2.5 Flash (через Google API, OpenAI-совместимый endpoint)
- **Webhook**: `https://qwen-cloud-bot-production.up.railway.app`

## История решений и проблем

### Проблема 1: ETELEGRAM 409 Conflict
- **Причина**: polling — несколько экземпляров бота одновременно
- **Решение**: перевели на **webhook** через Express (один сервер, один порт)

### Проблема 2: EADDRINUSE порт 8080
- **Причина**: `webHook: { port }` + `app.listen()` — два сервера на одном порту
- **Решение**: один Express сервер, бот с `polling: false`, webhook через POST endpoint

### Проблема 3: 403 / Connection error к OpenRouter
- **Причина**: неверные переменные .env (OPENAI_API_KEY vs OPENROUTER_API_KEY), ключи протухли
- **Решение**: переключились на **Google Gemini API** (бесплатный)

### Проблема 4: 429 Provider returned error
- **Причина**: бесплатные модели на OpenRouter исчерпали лимит
- **Решение**: Gemini 2.5 Flash через `https://generativelanguage.googleapis.com/v1beta/openai/`

## Текущие переменные (Railway Variables)
```
TELEGRAM_BOT_TOKEN=7931588236:AAFxFX0r5r1TABk16f3eMJBZbzQ2mAkeb9c
OPENAI_API_KEY=AIzaSyC7AFh7OfPMRn_3rDOxxY1easN_8Wk-kgk
OPENAI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/
MODEL=gemini-2.5-flash
ALLOWED_USER_ID=263593715
WEBHOOK_URL=https://qwen-cloud-bot-production.up.railway.app
PORT=8080
```

## Структура проекта
```
qwen-cloud-bot/
├── bot.js          # Основной бот (Express + webhook + AI)
├── wiki.js         # База знаний (wiki хранилище)
├── wiki.json        # Данные wiki (авто-создаётся)
├── package.json
├── .env.example
├── .gitignore      # .env исключён
├── Dockerfile      # Без захардкоженных секретов
└── Procfile        # worker: node bot.js
```

## Направления развития
1. ~~Webhook вместо polling~~ ✅
2. ~~Google Gemini API~~ ✅
3. 🔄 База знаний (wiki) — чтобы бот запоминал документацию и контекст
4. Интеграция с Qwen Code API (по желанию)

## Важно
- `.env` НЕ коммитить (в .gitignore)
- Секреты передавать через Railway Variables
- Одна реплика на Railway (не больше)
