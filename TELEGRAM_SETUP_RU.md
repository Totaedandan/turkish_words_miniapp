# 🚀 Настройка приложения для работы в Telegram

## Проблема
Приложение работает на `localhost:8000` в Chrome, но не работает в Telegram Mini App.

## Решение

### 1. Требования Telegram для Mini Apps
Telegram требует:
- ✅ **HTTPS** (обязательно!) - HTTP не работает в Telegram
- ✅ **Публичный URL** - localhost недоступен из Telegram
- ✅ **Правильные CORS заголовки**

### 2. Варианты деплоя

#### Вариант A: Быстрый старт с ngrok (для тестирования)

1. Установите ngrok: https://ngrok.com/download
2. Запустите backend:
   ```bash
   cd backend
   npm install
   node server.js
   ```

3. В новом терминале запустите ngrok:
   ```bash
   ngrok http 3000
   ```

4. Ngrok выдаст URL типа: `https://abc123.ngrok-free.app`

5. Отредактируйте `frontend/app.js`:
   ```javascript
   // Замените строку 18-19:
   const API_BASE_URL = 'https://abc123.ngrok-free.app/api';
   ```

6. Запустите frontend локально:
   ```bash
   cd frontend
   python3 -m http.server 8000
   ```

7. В новом терминале запустите ngrok для frontend:
   ```bash
   ngrok http 8000
   ```

8. Получите URL для frontend, например: `https://def456.ngrok-free.app`

9. В BotFather настройте Menu Button:
   ```
   /setmenubutton
   Выберите вашего бота
   Введите URL: https://def456.ngrok-free.app
   ```

#### Вариант B: Деплой на хостинг (рекомендуется)

##### Backend на Render.com (бесплатно)

1. Зарегистрируйтесь на https://render.com
2. Создайте новый **Web Service**
3. Подключите ваш GitHub репозиторий
4. Настройки:
   - **Name**: turkish-hotel-backend
   - **Environment**: Node
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `cd backend && node server.js`
   - **Environment Variables**:
     ```
     PORT=3000
     BOT_TOKEN=ваш_токен_бота
     ```

5. Deploy! Вы получите URL типа: `https://turkish-hotel-backend.onrender.com`

##### Frontend на Vercel/Netlify (бесплатно)

**Vercel:**
1. Зарегистрируйтесь на https://vercel.com
2. Создайте файл `frontend/vercel.json`:
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "**/*",
         "use": "@vercel/static"
       }
     ]
   }
   ```
3. Deploy командой: `vercel --prod`
4. Получите URL: `https://your-app.vercel.app`

**Netlify:**
1. Зарегистрируйтесь на https://netlify.com
2. Перетащите папку `frontend` в Netlify Dashboard
3. Получите URL: `https://your-app.netlify.app`

##### Обновите API URL во frontend

После деплоя backend отредактируйте `frontend/app.js`:
```javascript
// Строка ~20, замените на ваш реальный backend URL:
const API_BASE_URL = 'https://turkish-hotel-backend.onrender.com/api';
```

#### Вариант C: Всё на одном сервере

Если хотите разместить всё на одном сервере:

1. **Backend раздаёт статику:**
   
Добавьте в `backend/server.js` перед `app.listen`:
```javascript
// Serve static files from frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// Catch-all route для SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});
```

2. **Обновите frontend/app.js:**
```javascript
const API_BASE_URL = window.location.origin + '/api';
```

3. **Deploy на Render/Railway/Heroku**

### 3. Проверка работы

1. Откройте ваш frontend URL в браузере
2. Откройте Console (F12)
3. Проверьте:
   - ✅ Нет ошибок CORS
   - ✅ API запросы успешны (статус 200)
   - ✅ Данные загружаются

4. Откройте в Telegram:
   - Найдите вашего бота
   - Нажмите Menu Button
   - Проверьте работу приложения

### 4. Частые проблемы

#### Ошибка CORS
```
Access to fetch at 'http://...' from origin 'https://...' has been blocked by CORS
```

**Решение:** Backend уже настроен правильно в исправленном `server.js`

#### Mixed Content (HTTP в HTTPS)
```
Mixed Content: The page at 'https://...' was loaded over HTTPS, but requested an insecure resource 'http://...'
```

**Решение:** Используйте HTTPS для всех ресурсов

#### API URL не работает
```
Failed to fetch
```

**Решение:** 
- Проверьте, что backend запущен
- Проверьте правильность URL
- Откройте API URL напрямую в браузере

### 5. Файлы изменены

Я исправил следующие файлы:

1. **backend/server.js**
   - ✅ Добавлена правильная CORS конфигурация для Telegram
   - ✅ Добавлена поддержка preflight запросов
   - ✅ Безопасные настройки helmet

2. **frontend/app.js**
   - ✅ Автоопределение API URL
   - ✅ Поддержка localhost и production
   - ✅ Улучшенная обработка ошибок

### 6. Следующие шаги

1. Выберите способ деплоя (ngrok для теста, хостинг для продакшена)
2. Задеплойте backend и получите его URL
3. Обновите API_BASE_URL во frontend (если нужно)
4. Задеплойте frontend и получите его URL
5. Настройте Menu Button в BotFather с URL вашего frontend
6. Тестируйте!

### 7. Контакты для поддержки

Если возникнут вопросы:
- Email: mielesenn@gmail.com
- Telegram: @your_username (замените на ваш)

---

## Быстрая проверка localhost → Telegram (с ngrok)

```bash
# Терминал 1: Backend
cd backend
npm install
node server.js

# Терминал 2: Backend ngrok
ngrok http 3000
# Скопируйте URL: https://xxx.ngrok-free.app

# Терминал 3: Обновите frontend/app.js
# Замените API_BASE_URL на ваш ngrok URL + /api

# Терминал 4: Frontend
cd frontend
python3 -m http.server 8000

# Терминал 5: Frontend ngrok
ngrok http 8000
# Скопируйте URL и укажите его в BotFather

# Готово! Теперь откройте бота в Telegram
```

---

**Важно:** ngrok подходит только для разработки! Для production используйте настоящий хостинг.
