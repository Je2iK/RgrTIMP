FROM node:20-slim

RUN apt-get update -y && apt-get install -y openssl

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npx prisma generate

EXPOSE 8080

CMD ["sh", "-c", "npm install && npx prisma generate && npx prisma migrate deploy && node index.js"]
