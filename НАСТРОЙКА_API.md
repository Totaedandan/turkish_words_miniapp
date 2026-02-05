# Конфигурация Turkish Hotel App

## Для Telegram Mini App

### ВАЖНО! Перед запуском в Telegram:

1. **Разместите бэкенд на сервере** (например, Heroku, Railway, VPS)
2. **Получите URL бэкенда** (например: `https://your-app.herokuapp.com`)
3. **Измените в файле `frontend/app.js`** строку 8:

```javascript
return 'https://YOUR_BACKEND_URL/api'; // ← ИЗМЕНИТЕ ЗДЕСЬ
```

На ваш реальный URL:

```javascript
return 'https://your-app.herokuapp.com/api';
```

---

## Быстрая настройка для разных платформ:

### Heroku
```javascript
return 'https://your-app-name.herokuapp.com/api';
```

### Railway
```javascript
return 'https://your-app.up.railway.app/api';
```

### VPS / Собственный сервер
```javascript
return 'https://api.yourdomain.com/api';
```

### Ngrok (для тестирования)
```javascript
return 'https://xxxx-xx-xxx-xxx-xx.ngrok-free.app/api';
```

---

## Тестирование локально (в браузере)

Если вы открываете приложение в обычном браузере (не в Telegram), оно автоматически будет использовать:

```
http://localhost:3000/api
```

---

## Проверка настроек

После изменения откройте консоль браузера (F12) и найдите строку:

```
🌐 API URL: https://your-backend-url/api
```

Если видите `YOUR_BACKEND_URL` - значит URL не настроен!

---

## Структура URL

Правильный формат:
```
https://ваш-домен.com/api
```

НЕ правильно:
- `https://ваш-домен.com/api/` (с / в конце)
- `http://localhost:3000/api` (для Telegram нужен HTTPS)
- `YOUR_BACKEND_URL` (placeholder)

---

## Настройка CORS на бэкенде

В файле `backend/server.js` уже есть:

```javascript
const cors = require('cors');
app.use(cors());
```

Это позволяет принимать запросы от Telegram Mini App.

---

## Telegram Bot настройки

В файле `bot/bot.js` также измените URL:

```javascript
const WEBAPP_URL = 'https://your-frontend-url/index.html';
```

Где разместить фронтенд:
- GitHub Pages
- Netlify
- Vercel
- Cloudflare Pages

---

## Порядок деплоя:

1. ✅ Разместите бэкенд → получите URL
2. ✅ Измените API_BASE_URL в `frontend/app.js`
3. ✅ Разместите фронтенд → получите URL
4. ✅ Измените WEBAPP_URL в `bot/bot.js`
5. ✅ Запустите бота
6. ✅ Откройте Mini App в Telegram

---

## Отладка в Telegram

Если Mini App не работает:

1. Откройте Telegram Desktop (там есть консоль)
2. Нажмите Ctrl+Shift+I (Windows) или Cmd+Option+I (Mac)
3. Перейдите на вкладку Console
4. Посмотрите ошибки

Вы увидите:
```
🌐 API URL: ...
🔄 Fetching positions from API...
❌ API Error: ...
```

Это поможет понять проблему!
