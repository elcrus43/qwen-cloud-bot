FROM node:24-slim

WORKDIR /app

COPY package.json .
COPY bot.js .

RUN npm install

ENV TELEGRAM_BOT_TOKEN=7931588236:AAFOlDfKOJsZaHeuvSCDkEdqZlBbPx1wGGM
ENV OPENAI_API_KEY=sk-gftdasrbtbpncvhszmtgbvwmtyezrkxliokicfrmuayjkcnt
ENV OPENAI_BASE_URL=https://api.siliconflow.cn/v1
ENV MODEL=Qwen/Qwen2.5-72B-Instruct
ENV ALLOWED_USER_ID=263593715

CMD ["node", "bot.js"]
