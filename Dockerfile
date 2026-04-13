FROM node:24-slim

RUN mkdir -p /app/workspace

WORKDIR /app

COPY package.json .

RUN npm install

COPY settings.json /root/.qwen/settings.json

EXPOSE 3000

CMD ["qwen", "channel", "start", "my-telegram"]
