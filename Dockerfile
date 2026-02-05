FROM node:18-alpine

WORKDIR /app

# Копируем package.json файлы
COPY backend/package*.json ./backend/

# Устанавливаем зависимости
RUN cd backend && npm ci --only=production

# Копируем остальные файлы
COPY backend ./backend
COPY frontend ./frontend

# Настройка для production
ENV NODE_ENV=production
ENV PORT=3000

# Открываем порт
EXPOSE 3000

# Запускаем приложение
CMD ["node", "backend/server.js"]
