FROM node:24-slim

WORKDIR /app

COPY package.json .
COPY bot.js .

RUN npm install

# Secrets should be passed via environment variables at runtime
# ENV TELEGRAM_BOT_TOKEN=...
# ENV OPENROUTER_API_KEY=...
# ENV MODEL=...
# ENV ALLOWED_USER_ID=...

CMD ["node", "bot.js"]
