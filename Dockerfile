FROM node:24-slim

RUN mkdir -p /app/workspace /root/.qwen

WORKDIR /app

COPY package.json .
COPY settings.json /root/.qwen/settings.json

RUN npm install

ENV OPENAI_API_KEY=sk-gftdasrbtbpncvhszmtgbvwmtyezrkxliokicfrmuayjkcnt
ENV OPENAI_BASE_URL=https://api.siliconflow.cn/v1

CMD ["npx", "@qwen-code/qwen-code@latest", "channel", "start", "my-telegram", "--approval-mode", "yolo"]
