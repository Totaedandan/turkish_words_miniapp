# ⚡ Быстрый старт Turkish Hotel

## 🎯 За 5 минут

### 1. Создайте Telegram Bot (2 минуты)

1. Откройте [@BotFather](https://t.me/botfather)
2. Отправьте: `/newbot`
3. Имя: `Turkish Hotel Bot`
4. Username: `your_unique_name_bot`
5. **Сохраните токен!** (выглядит как `1234567890:ABCdefGHI...`)

### 2. Тестовый запуск (3 минуты)

```bash
# Клонируйте репозиторий
git clone https://github.com/yourusername/turkish-hotel-app.git
cd turkish-hotel-app

# Установите зависимости
npm run install-all

# Настройте backend
cd backend
echo "BOT_TOKEN=ваш_токен_здесь" > .env
echo "PORT=3000" >> .env
npm start
# Оставьте этот терминал открытым

# В новом терминале настройте бота
cd bot
echo "BOT_TOKEN=ваш_токен_здесь" > .env
echo "WEB_APP_URL=http://localhost:8000" >> .env
npm start
# Оставьте этот терминал открытым

# В третьем терминале запустите frontend
cd frontend
python3 -m http.server 8000
# Или используйте: npx serve
```

### 3. Тестирование

1. Откройте frontend: http://localhost:8000
2. Все должно работать с mock данными!

### 4. Подключите к Telegram

#### Используйте ngrok для тестирования:

```bash
# Установите ngrok
npm install -g ngrok

# Запустите туннель
ngrok http 8000
```

Скопируйте HTTPS URL (например: `https://abc123.ngrok.io`)

#### Настройте бота:

1. [@BotFather](https://t.me/botfather) → `/mybots`
2. Выберите бота → Bot Settings → Menu Button
3. Configure menu button
4. URL: `https://abc123.ngrok.io`

#### Обновите .env бота:

```env
WEB_APP_URL=https://abc123.ngrok.io
```

Перезапустите бота.

### 5. Проверьте!

1. Найдите вашего бота в Telegram
2. `/start`
3. Нажмите "🚀 Открыть приложение"
4. Работает! 🎉

## 🚀 Продакшен деплой

Смотрите подробную инструкцию в [DEPLOYMENT.md](DEPLOYMENT.md)

### Быстрый деплой:

**Frontend** → GitHub Pages (бесплатно)
**Backend** → Render.com (бесплатно)
**Bot** → Railway.app (бесплатно)

Всего: **0₽** в месяц! 💰

## 🐛 Проблемы?

### Backend не запускается
```bash
# Проверьте Node.js версию
node --version  # Должно быть 16+

# Переустановите зависимости
cd backend
rm -rf node_modules
npm install
```

### Bot не отвечает
```bash
# Проверьте токен
echo $BOT_TOKEN

# Проверьте, что бот запущен
ps aux | grep node
```

### Frontend не загружается
```bash
# Попробуйте другой порт
python3 -m http.server 9000

# Или используйте
npx http-server -p 9000
```

## 📚 Что дальше?

1. ✅ Прочитайте [README.md](README.md) для полной документации
2. ✅ Изучите [DEPLOYMENT.md](DEPLOYMENT.md) для деплоя
3. ✅ Добавьте свои фразы в `backend/data/phrases.json`
4. ✅ Кастомизируйте дизайн в `frontend/styles.css`
5. ✅ Поделитесь проектом! 🌟

## 💡 Советы

- 🔥 Используйте VS Code для разработки
- 🎨 Тестируйте на мобильном устройстве
- 📱 Установите Telegram Desktop для удобства
- 🐛 Проверяйте консоль браузера (F12)
- 💾 Делайте коммиты часто

## 🆘 Нужна помощь?

- 📧 Email: support@turkishhotel.com
- 💬 Telegram: @turkishhotel_support
- 🐙 GitHub Issues: [создать issue](https://github.com/yourusername/turkish-hotel-app/issues)

---

Удачи! Вы справитесь! 💪
