# Turkish Hotel Backend API

Backend API для Telegram Mini App по изучению турецких фраз для работы в отелях.

## Установка

```bash
npm install
```

## Конфигурация

Создайте файл `.env`:

```env
PORT=3000
BOT_TOKEN=your_telegram_bot_token
NODE_ENV=production
```

## Запуск

Для разработки:
```bash
npm run dev
```

Для продакшена:
```bash
npm start
```

## API Endpoints

### Positions
- `GET /api/positions` - Получить все позиции

### Categories
- `GET /api/categories?type=life|work&positionId=...` - Получить категории

### Entries/Phrases
- `GET /api/entries?categoryId=...&positionId=...&limit=100&offset=0` - Получить фразы
- `GET /api/search?q=...&lang=ru|kz` - Поиск фраз

### User Preferences
- `POST /api/user/preferences` - Сохранить настройки пользователя
- `GET /api/user/preferences/:userId` - Получить настройки пользователя

## Деплой

Рекомендуется деплоить на:
- Render.com
- Railway.app
- DigitalOcean App Platform
- Heroku

## Структура данных

Фразы хранятся в `data/phrases.json` и загружаются при старте сервера.
