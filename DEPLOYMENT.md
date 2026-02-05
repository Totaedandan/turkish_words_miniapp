# 🚀 Инструкция по деплою Turkish Hotel Mini App

## Обзор

Приложение состоит из трех компонентов:
1. **Frontend** (Mini App) - статические файлы HTML/CSS/JS
2. **Backend** (API) - Node.js сервер
3. **Bot** - Telegram бот

## 📋 Пошаговая инструкция

### 1. Подготовка

#### Создайте Telegram Bot

1. Откройте [@BotFather](https://t.me/botfather) в Telegram
2. Отправьте `/newbot`
3. Придумайте название: например, `Turkish Hotel Helper`
4. Придумайте username: например, `turkish_hotel_bot`
5. Сохраните полученный токен (выглядит как `1234567890:ABCdefGHIjklMNOpqrsTUVwxyz`)

### 2. Деплой Backend (Render.com)

#### Регистрация и настройка

1. Зайдите на [render.com](https://render.com) и создайте аккаунт
2. Нажмите "New +" → "Web Service"
3. Подключите ваш GitHub репозиторий
4. Настройки:
   - **Name**: `turkish-hotel-backend`
   - **Region**: Europe (West) или ближайший к вам
   - **Branch**: main
   - **Root Directory**: `backend`
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free

5. Environment Variables:
   ```
   PORT=3000
   BOT_TOKEN=ваш_токен_от_botfather
   NODE_ENV=production
   ```

6. Нажмите "Create Web Service"
7. Дождитесь деплоя (3-5 минут)
8. Сохраните URL (например: `https://turkish-hotel-backend.onrender.com`)

#### Альтернатива: Railway.app

1. Зайдите на [railway.app](https://railway.app)
2. "New Project" → "Deploy from GitHub repo"
3. Выберите репозиторий
4. В настройках укажите:
   - Root Directory: `backend`
   - Start Command: `npm start`
5. Добавьте Environment Variables
6. Deploy!

### 3. Деплой Frontend (GitHub Pages)

#### Метод 1: Через веб-интерфейс GitHub

1. Создайте новый репозиторий на GitHub
2. Загрузите файлы из папки `frontend`
3. Перейдите в Settings → Pages
4. Source: Deploy from a branch
5. Branch: main, папка: / (root)
6. Save
7. Через несколько минут ваш сайт будет доступен

#### Метод 2: Через Git

```bash
cd frontend
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/username/turkish-hotel-app.git
git push -u origin main
```

Затем включите GitHub Pages в настройках репозитория.

#### Обновление app.js

Отредактируйте файл `app.js`:

```javascript
const API_BASE_URL = 'https://turkish-hotel-backend.onrender.com/api';
const USE_MOCK_DATA = false; // Переключите на false
```

Закоммитьте и запушьте изменения.

#### Альтернативные платформы для Frontend

**Vercel**:
```bash
npm i -g vercel
cd frontend
vercel
```

**Netlify**:
1. Drag & drop папку `frontend` на netlify.com
2. Готово!

### 4. Настройка Telegram Bot

#### Подключение Mini App к боту

1. Откройте [@BotFather](https://t.me/botfather)
2. Отправьте `/mybots`
3. Выберите вашего бота
4. "Bot Settings" → "Menu Button"
5. "Configure menu button"
6. Отправьте:
   - Button text: `Открыть приложение`
   - Web App URL: `https://username.github.io/turkish-hotel-app/`

#### Деплой бота (Railway.app)

1. Создайте новый проект на Railway
2. "Deploy from GitHub repo"
3. В настройках:
   - Root Directory: `bot`
   - Start Command: `npm start`
4. Environment Variables:
   ```
   BOT_TOKEN=ваш_токен_от_botfather
   WEB_APP_URL=https://username.github.io/turkish-hotel-app/
   ```
5. Deploy!

#### Альтернатива: VPS/Dedicated Server

```bash
# Подключитесь к серверу
ssh user@your-server.com

# Установите Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Клонируйте репозиторий
git clone https://github.com/username/turkish-hotel-app.git
cd turkish-hotel-app/bot

# Установите зависимости
npm install

# Создайте .env файл
nano .env
# Вставьте ваши credentials

# Установите PM2 для запуска в фоне
sudo npm install -g pm2

# Запустите бота
pm2 start bot.js --name turkish-hotel-bot
pm2 save
pm2 startup
```

### 5. Проверка работоспособности

#### Backend
```bash
curl https://turkish-hotel-backend.onrender.com/health
# Должен вернуть: {"status":"ok","timestamp":"..."}
```

#### Frontend
Откройте в браузере: `https://username.github.io/turkish-hotel-app/`

#### Bot
1. Найдите вашего бота в Telegram
2. Отправьте `/start`
3. Нажмите кнопку "Открыть приложение"
4. Проверьте, что Mini App открывается

### 6. Настройка домена (опционально)

#### Backend на Render
1. Settings → Custom Domain
2. Добавьте ваш домен (например, api.turkishhotel.com)
3. Настройте DNS записи у регистратора

#### Frontend на GitHub Pages
1. Settings → Pages → Custom domain
2. Добавьте домен (например, app.turkishhotel.com)
3. Настройте DNS: CNAME → username.github.io

## 🔧 Troubleshooting

### Backend не отвечает
- Проверьте логи на Render/Railway
- Убедитесь, что все environment variables установлены
- Проверьте, что порт правильный (используйте процесс.env.PORT)

### Frontend не загружается
- Проверьте, что GitHub Pages включен
- Убедитесь, что API_BASE_URL правильный
- Откройте консоль браузера (F12) и проверьте ошибки

### Bot не отвечает
- Проверьте, что токен правильный
- Убедитесь, что бот запущен (проверьте логи)
- Попробуйте остановить и запустить заново

### CORS ошибки
Добавьте в backend/server.js:
```javascript
app.use(cors({
  origin: 'https://username.github.io'
}));
```

### Mini App не открывается
- Проверьте, что URL правильно настроен в BotFather
- Убедитесь, что URL начинается с https://
- Попробуйте открыть URL напрямую в браузере

## 📊 Мониторинг

### Логи Backend (Render)
Dashboard → Logs → View logs

### Логи Bot (Railway)
Dashboard → Deployments → View logs

### Логи Frontend
Откройте консоль браузера (F12)

## 🔄 Обновление приложения

### Backend/Bot
1. Закоммитьте изменения в Git
2. Запушьте в GitHub
3. Render/Railway автоматически задеплоят

### Frontend
1. Обновите файлы в репозитории
2. GitHub Pages автоматически обновится

## 💡 Советы

1. **Используйте HTTPS везде** - Telegram требует HTTPS для Mini Apps
2. **Тестируйте локально** - Используйте ngrok для тестирования
3. **Мониторьте логи** - Регулярно проверяйте на ошибки
4. **Backup данных** - Регулярно сохраняйте phrases.json
5. **Версионирование** - Используйте Git tags для релизов

## 🆘 Получение помощи

- GitHub Issues: создайте issue в репозитории
- Telegram: @turkishhotel_support
- Email: support@turkishhotel.com

---

Удачи с деплоем! 🚀
