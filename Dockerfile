FROM node:20-alpine

WORKDIR /usr/src/app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source
COPY . .

# Build
RUN npm run build

EXPOSE 3000

# Run DB migrations then start the app
CMD ["sh", "-c", "npm run db:migrate:run && node dist/main.js"]


