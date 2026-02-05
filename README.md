# 🏨 Turkish Hotel - Telegram Mini App

Приложение для изучения турецкого языка для работы в отелях.

---

## 🚀 Быстрый старт

### Вариант 1: Локальное тестирование (в браузере)

```bash
# 1. Запустите бэкенд
cd backend
npm install
node server.js

# 2. Откройте frontend/index.html в браузере
```

✅ **Готово!** Приложение работает на http://localhost:8000

---

### Вариант 2: Тестирование в Telegram с Ngrok

```bash
# Запустите скрипт (автоматически настроит всё)
./start-ngrok.sh
```

Скрипт:
- ✅ Запустит бэкенд
- ✅ Создаст ngrok туннель
- ✅ Обновит конфигурацию
- ✅ Выведет URL для Telegram

---

### Вариант 3: Деплой в продакшн

Читайте подробную инструкцию: **[ДЕПЛОЙ_В_TELEGRAM.md](./ДЕПЛОЙ_В_TELEGRAM.md)**

Кратко:
1. Разместите бэкенд на Heroku/Railway
2. Разместите фронтенд на GitHub Pages/Netlify
3. Настройте бота через @BotFather
4. Измените `API_BASE_URL` в `frontend/app.js`

---

## ⚙️ Настройка для Telegram

### ⚠️ ВАЖНО! Перед запуском в Telegram:

Откройте `frontend/app.js`, найдите строку 8:

```javascript
return 'https://YOUR_BACKEND_URL/api'; // ← ИЗМЕНИТЕ ЗДЕСЬ
```

Замените на ваш реальный URL:

```javascript
return 'https://your-backend.herokuapp.com/api';
```

Подробнее: **[НАСТРОЙКА_API.md](./НАСТРОЙКА_API.md)**

---

## 📁 Структура проекта

```
turkish-hotel-app/
├── frontend/           # Frontend (HTML, CSS, JS)
│   ├── index.html
│   ├── app.js         # ← НАСТРОЙТЕ API_BASE_URL ЗДЕСЬ
│   └── styles.css
├── backend/           # Backend API (Express.js)
│   ├── server.js
│   └── data/
│       └── phrases.json
├── bot/               # Telegram Bot
│   └── bot.js
└── start-ngrok.sh    # Скрипт для быстрого тестирования
```

---

## 🔧 Разработка

### Бэкенд
```bash
cd backend
npm install
node server.js        # Порт 3000
```

### Telegram Bot
```bash
cd bot
npm install
# Создайте .env файл:
# BOT_TOKEN=ваш_токен
# WEBAPP_URL=url_фронтенда
node bot.js
```

---

## 📚 Документация

- **[ДЕПЛОЙ_В_TELEGRAM.md](./ДЕПЛОЙ_В_TELEGRAM.md)** - Полная инструкция по деплою
- **[НАСТРОЙКА_API.md](./НАСТРОЙКА_API.md)** - Настройка API URL
- **[API_EXAMPLES.md](./API_EXAMPLES.md)** - Примеры использования API

---

## 🐛 Отладка

### Проверка бэкенда
```bash
curl http://localhost:3000/api/health
# Должно вернуть: {"status":"ok","timestamp":"..."}
```

### Просмотр логов в Telegram
1. Откройте Telegram Desktop
2. Нажмите `Ctrl+Shift+I` (Windows) или `Cmd+Option+I` (Mac)
3. Перейдите на вкладку Console
4. Ищите сообщения с эмодзи:
   - 🌐 = URL конфигурация
   - 📍 = Загрузка позиций
   - ✅ = Успех
   - ❌ = Ошибка

### Типичные проблемы

**Проблема**: "API URL не настроен"  
**Решение**: Измените `YOUR_BACKEND_URL` в `app.js`

**Проблема**: "Failed to fetch"  
**Решение**: Проверьте что бэкенд запущен и доступен

**Проблема**: Пустой экран в Telegram  
**Решение**: Откройте консоль в Telegram Desktop и посмотрите ошибки

---

## 🎯 Функции

- ✅ Выбор языка перевода (Русский/Казахский → Турецкий)
- ✅ 8 позиций работы (от Guest Relations до Уборщика)
- ✅ Категории для жизни и работы
- ✅ 6500+ турецких фраз с транслитерацией
- ✅ Озвучка фраз (Text-to-Speech)
- ✅ Избранное
- ✅ Поиск по фразам
- ✅ Темная/светлая тема (адаптируется к Telegram)

---

## 📝 Лицензия

MIT

---

## 👥 Поддержка

Email: mielesenn@gmail.com

---

## 🎉 Готово!

Следуйте инструкциям выше и ваше приложение заработает в Telegram!

Для быстрого теста используйте: `./start-ngrok.sh`  
Для продакшн деплоя читайте: `ДЕПЛОЙ_В_TELEGRAM.md`
