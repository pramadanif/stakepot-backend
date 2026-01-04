FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source
COPY . .

# Build TypeScript
RUN npm run build

# Migrate database
RUN npx prisma migrate deploy

EXPOSE 3001

CMD ["npm", "start"]
