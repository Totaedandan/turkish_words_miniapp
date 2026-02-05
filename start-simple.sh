#!/bin/bash

# 🚀 Упрощенный скрипт - backend раздаёт frontend (один ngrok туннель)

echo "🏨 Turkish Hotel App - Simple Setup"
echo "===================================="
echo ""

# Проверки
if ! command -v ngrok &> /dev/null; then
    echo "❌ ngrok не установлен!"
    echo "📥 Установите: https://ngrok.com/download"
    exit 1
fi

if ! command -v node &> /dev/null; then
    echo "❌ Node.js не установлен!"
    exit 1
fi

echo "✅ Все зависимости установлены"
echo ""

# Cleanup функция
cleanup() {
    echo ""
    echo "🛑 Останавливаем все процессы..."
    kill $(jobs -p) 2>/dev/null
    # Восстанавливаем бэкап
    if [ -f backend/server.js.backup ]; then
        mv backend/server.js.backup backend/server.js
        echo "✅ Файлы восстановлены"
    fi
    exit
}

trap cleanup SIGINT SIGTERM

# Создаём временные файлы для логов
BACKEND_LOG=$(mktemp)
NGROK_LOG=$(mktemp)

echo "📝 Логи: $BACKEND_LOG"
echo ""

# Делаем бэкап server.js
cp backend/server.js backend/server.js.backup

# Временно изменяем server.js чтобы он раздавал статику всегда
cat > backend/server.js.tmp << 'EOF'
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const crypto = require('crypto');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));

// CORS для Telegram Mini Apps
const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    const allowedOrigins = [
      'https://web.telegram.org',
      'http://localhost:8000',
      'http://localhost:3000',
      'http://127.0.0.1:8000',
      'http://127.0.0.1:3000'
    ];
    if (allowedOrigins.indexOf(origin) !== -1 || origin.includes('telegram') || origin.includes('ngrok')) {
      callback(null, true);
    } else {
      callback(null, true);
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Telegram-Init-Data']
};

app.use(cors(corsOptions));
app.use(express.json());

// Загрузка данных из JSON
const phrasesData = require('./data/phrases.json');

// Telegram WebApp validation
function validateTelegramWebAppData(initData, botToken) {
  try {
    const urlParams = new URLSearchParams(initData);
    const hash = urlParams.get('hash');
    urlParams.delete('hash');

    const dataCheckString = Array.from(urlParams.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n');

    const secretKey = crypto
      .createHmac('sha256', 'WebAppData')
      .update(botToken)
      .digest();

    const calculatedHash = crypto
      .createHmac('sha256', secretKey)
      .update(dataCheckString)
      .digest('hex');

    return calculatedHash === hash;
  } catch (error) {
    return false;
  }
}

// API Routes
app.options('*', cors(corsOptions));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/positions', (req, res) => {
  const positions = [
    { id: 'guest-relations', name: 'Guest Relations', icon: '🎯', nameRu: 'Guest Relations', nameKz: 'Guest Relations' },
    { id: 'reception', name: 'Reception', icon: '🏨', nameRu: 'Ресепшен', nameKz: 'Қабылдау' },
    { id: 'waiter', name: 'Waiter', icon: '🍽️', nameRu: 'Официант', nameKz: 'Даршы' },
    { id: 'bartender', name: 'Bartender', icon: '🍹', nameRu: 'Бар официант', nameKz: 'Бар даршысы' },
    { id: 'animator', name: 'Animator', icon: '🎭', nameRu: 'Аниматор', nameKz: 'Аниматор' },
    { id: 'kitchen-assistant', name: 'Kitchen Assistant', icon: '👨‍🍳', nameRu: 'Помощник повара', nameKz: 'Аспаз көмекшісі' },
    { id: 'housekeeping', name: 'Housekeeping', icon: '🧹', nameRu: 'Горничная', nameKz: 'Үй қызметшісі' },
    { id: 'cleaner', name: 'Cleaner', icon: '🧼', nameRu: 'Уборщик', nameKz: 'Тазалаушы' }
  ];
  res.json(positions);
});

app.get('/api/categories', (req, res) => {
  const { type, positionId } = req.query;
  let categories = [];

  if (type === 'life' || !type) {
    categories.push(
      { id: 'greetings', name: 'Приветствия', nameKz: 'Сәлемдесулер', type: 'life', icon: '👋', sort: 1 },
      { id: 'politeness', name: 'Вежливость', nameKz: 'Сыпайылық', type: 'life', icon: '🙏', sort: 2 },
      { id: 'numbers', name: 'Числа', nameKz: 'Сандар', type: 'life', icon: '🔢', sort: 3 },
      { id: 'time', name: 'Время', nameKz: 'Уақыт', type: 'life', icon: '⏰', sort: 4 },
      { id: 'transport', name: 'Транспорт', nameKz: 'Көлік', type: 'life', icon: '🚌', sort: 5 },
      { id: 'directions', name: 'Направления', nameKz: 'Бағыттар', type: 'life', icon: '🗺️', sort: 6 },
      { id: 'shop', name: 'Магазин', nameKz: 'Дүкен', type: 'life', icon: '🛒', sort: 7 },
      { id: 'food', name: 'Еда и напитки', nameKz: 'Тамақ', type: 'life', icon: '🍽️', sort: 8 },
      { id: 'accommodation', name: 'Жильё', nameKz: 'Тұрғын үй', type: 'life', icon: '🏠', sort: 9 },
      { id: 'weather', name: 'Погода', nameKz: 'Ауа райы', type: 'life', icon: '🌤️', sort: 10 },
      { id: 'health', name: 'Здоровье и аптека', nameKz: 'Денсаулық', type: 'life', icon: '💊', sort: 11 },
      { id: 'communication', name: 'Связь', nameKz: 'Байланыс', type: 'life', icon: '📞', sort: 12 },
      { id: 'emergency', name: 'Экстренно', nameKz: 'Жедел жағдай', type: 'life', icon: '⚠️', sort: 13 }
    );
  }

  if (type === 'work' || !type) {
    categories.push({ id: 'service-phrases', name: 'Общие фразы сервиса', nameKz: 'Жалпы қызмет сөйлемдері', type: 'work', icon: '💼', sort: 1 });

    if (!positionId || positionId === 'reception') {
      categories.push(
        { id: 'reception-checkin', name: 'Ресепшен: заезд/выезд', nameKz: 'Қабылдау: кіру/шығу', type: 'work', icon: '🏨', sort: 2 },
        { id: 'reception-keys', name: 'Ресепшен: ключи и доступ', nameKz: 'Қабылдау: кілттер', type: 'work', icon: '🔑', sort: 3 },
        { id: 'reception-service', name: 'Ресепшен: направления и сервис', nameKz: 'Қабылдау: қызмет', type: 'work', icon: '🛎️', sort: 4 },
        { id: 'reception-problems', name: 'Ресепшен: проблемы', nameKz: 'Қабылдау: мәселелер', type: 'work', icon: '🔧', sort: 5 }
      );
    }

    if (!positionId || positionId === 'guest-relations') {
      categories.push(
        { id: 'gr-communication', name: 'Guest Relations: общение', nameKz: 'Guest Relations: қарым-қатынас', type: 'work', icon: '💬', sort: 2 },
        { id: 'gr-service', name: 'Guest Relations: сервис', nameKz: 'Guest Relations: қызмет', type: 'work', icon: '✨', sort: 3 },
        { id: 'gr-complaints', name: 'Guest Relations: жалобы', nameKz: 'Guest Relations: шағымдар', type: 'work', icon: '📋', sort: 4 }
      );
    }

    if (!positionId || positionId === 'waiter') {
      categories.push(
        { id: 'waiter-menu', name: 'Официант: меню и заказ', nameKz: 'Даршы: мәзір', type: 'work', icon: '📋', sort: 2 },
        { id: 'waiter-service', name: 'Официант: обслуживание', nameKz: 'Даршы: қызмет', type: 'work', icon: '🍽️', sort: 3 },
        { id: 'waiter-payment', name: 'Официант: счет и оплата', nameKz: 'Даршы: төлем', type: 'work', icon: '💳', sort: 4 }
      );
    }

    if (!positionId || positionId === 'bartender') {
      categories.push(
        { id: 'bar-drinks', name: 'Бар: напитки', nameKz: 'Бар: сусындар', type: 'work', icon: '🍹', sort: 2 },
        { id: 'bar-service', name: 'Бар: обслуживание', nameKz: 'Бар: қызмет', type: 'work', icon: '🍸', sort: 3 }
      );
    }

    if (!positionId || positionId === 'animator') {
      categories.push(
        { id: 'animation-activities', name: 'Анимация: активности', nameKz: 'Анимация: белсенділік', type: 'work', icon: '🎯', sort: 2 },
        { id: 'animation-show', name: 'Анимация: вечернее шоу', nameKz: 'Анимация: кешкі шоу', type: 'work', icon: '🎭', sort: 3 }
      );
    }

    if (!positionId || positionId === 'kitchen-assistant') {
      categories.push(
        { id: 'kitchen-processes', name: 'Кухня: процессы', nameKz: 'Ас үй: процестер', type: 'work', icon: '👨‍🍳', sort: 2 },
        { id: 'kitchen-safety', name: 'Кухня: безопасность', nameKz: 'Ас үй: қауіпсіздік', type: 'work', icon: '⚠️', sort: 3 }
      );
    }

    if (!positionId || positionId === 'housekeeping') {
      categories.push(
        { id: 'housekeeping-cleaning', name: 'Хаускипинг: уборка', nameKz: 'Үй шаруашылығы: тазалау', type: 'work', icon: '🧹', sort: 2 },
        { id: 'housekeeping-linen', name: 'Хаускипинг: бельё', nameKz: 'Үй шаруашылығы: жаймалар', type: 'work', icon: '🛏️', sort: 3 }
      );
    }

    if (!positionId || positionId === 'cleaner') {
      categories.push(
        { id: 'cleaning-zones', name: 'Уборка: зоны', nameKz: 'Тазалау: аймақтар', type: 'work', icon: '🏢', sort: 2 },
        { id: 'cleaning-warnings', name: 'Уборка: предупреждения', nameKz: 'Тазалау: ескертулер', type: 'work', icon: '⚠️', sort: 3 }
      );
    }
  }

  res.json(categories);
});

app.get('/api/entries', (req, res) => {
  const { categoryId, positionId, limit = 100, offset = 0 } = req.query;
  let filteredData = phrasesData;

  const categoryMapping = {
    'greetings': 'Приветствия', 'politeness': 'Вежливость', 'numbers': 'Числа', 'time': 'Время',
    'transport': 'Транспорт', 'directions': 'Направления', 'shop': 'Магазин', 'food': 'Еда и напитки',
    'accommodation': 'Жильё', 'weather': 'Погода', 'health': 'Здоровье и аптека', 'communication': 'Связь',
    'emergency': 'Экстренно', 'service-phrases': 'Общие фразы сервиса', 'reception-checkin': 'Ресепшен: заезд/выезд',
    'reception-keys': 'Ресепшен: ключи и доступ', 'reception-service': 'Ресепшен: направления и сервис',
    'reception-problems': 'Ресепшен: проблемы', 'gr-communication': 'Guest Relations: общение',
    'gr-service': 'Guest Relations: сервис', 'gr-complaints': 'Guest Relations: жалобы',
    'waiter-menu': 'Официант: меню и заказ', 'waiter-service': 'Официант: обслуживание',
    'waiter-payment': 'Официант: счет и оплата', 'bar-drinks': 'Бар: напитки', 'bar-service': 'Бар: обслуживание',
    'animation-activities': 'Анимация: активности', 'animation-show': 'Анимация: вечернее шоу',
    'kitchen-processes': 'Кухня: процессы', 'kitchen-safety': 'Кухня: безопасность',
    'housekeeping-cleaning': 'Хаускипинг: уборка', 'housekeeping-linen': 'Хаускипинг: бельё',
    'cleaning-zones': 'Уборка: зоны', 'cleaning-warnings': 'Уборка: предупреждения'
  };

  if (categoryId && categoryMapping[categoryId]) {
    filteredData = filteredData.filter(item => item.category === categoryMapping[categoryId]);
  }

  const positionMapping = {
    'guest-relations': 'Guest Relations', 'reception': 'Reception', 'waiter': 'Официант',
    'bartender': 'Бар официант', 'animator': 'Аниматор', 'kitchen-assistant': 'Помощник повара',
    'housekeeping': 'Горничная', 'cleaner': 'Уборщик'
  };

  if (positionId && positionMapping[positionId]) {
    filteredData = filteredData.filter(item => item.position === 'ALL' || item.position === positionMapping[positionId]);
  }

  const start = parseInt(offset);
  const end = start + parseInt(limit);
  const paginatedData = filteredData.slice(start, end);

  res.json({ data: paginatedData, total: filteredData.length, limit: parseInt(limit), offset: parseInt(offset) });
});

app.get('/api/search', (req, res) => {
  const { q, lang = 'ru', positionId } = req.query;

  if (!q || q.length < 2) {
    return res.json({ data: [], total: 0 });
  }

  const query = q.toLowerCase();
  let results = phrasesData.filter(item => {
    const turkishMatch = item.turkish.toLowerCase().includes(query);
    const transliterationMatch = item.transliteration.toLowerCase().includes(query);
    const translationMatch = lang === 'ru' ? item.ru.toLowerCase().includes(query) : item.kz.toLowerCase().includes(query);
    return turkishMatch || transliterationMatch || translationMatch;
  });

  if (positionId) {
    const positionMapping = {
      'guest-relations': 'Guest Relations', 'reception': 'Reception', 'waiter': 'Официант',
      'bartender': 'Бар официант', 'animator': 'Аниматор', 'kitchen-assistant': 'Помощник повара',
      'housekeeping': 'Горничная', 'cleaner': 'Уборщик'
    };

    if (positionMapping[positionId]) {
      results = results.filter(item => item.position === 'ALL' || item.position === positionMapping[positionId]);
    }
  }

  res.json({ data: results, total: results.length });
});

const userPreferences = new Map();

app.post('/api/user/preferences', (req, res) => {
  const { userId, language, position } = req.body;
  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }
  userPreferences.set(userId, { language, position, updatedAt: new Date() });
  res.json({ success: true, preferences: userPreferences.get(userId) });
});

app.get('/api/user/preferences/:userId', (req, res) => {
  const { userId } = req.params;
  const preferences = userPreferences.get(userId) || { language: 'ru', position: null };
  res.json(preferences);
});

// Serve static files - ВСЕГДА включено
app.use(express.static(path.join(__dirname, '../frontend')));

// Catch-all для SPA
app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: 'Not found' });
  }
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Loaded ${phrasesData.length} phrases`);
  console.log(`🌐 Serving frontend from ${path.join(__dirname, '../frontend')}`);
});
EOF

mv backend/server.js.tmp backend/server.js

echo "🔧 Запуск Backend сервера (с frontend)..."
cd backend
npm install > /dev/null 2>&1
node server.js > "$BACKEND_LOG" 2>&1 &
BACKEND_PID=$!
cd ..

sleep 3

if ! kill -0 $BACKEND_PID 2>/dev/null; then
    echo "❌ Ошибка запуска Backend"
    cat "$BACKEND_LOG"
    mv backend/server.js.backup backend/server.js
    exit 1
fi

echo "✅ Backend запущен (PID: $BACKEND_PID)"
echo ""

# Запуск ngrok
echo "🌐 Запуск ngrok..."
ngrok http 3000 --log=stdout > "$NGROK_LOG" 2>&1 &
NGROK_PID=$!

sleep 5

# Получаем URL от ngrok
APP_URL=$(curl -s http://localhost:4040/api/tunnels | grep -o '"public_url":"https://[^"]*' | grep -o 'https://[^"]*' | head -1)

if [ -z "$APP_URL" ]; then
    echo "❌ Не удалось получить ngrok URL"
    echo "💡 Попробуйте открыть: http://localhost:4040"
    cat "$NGROK_LOG"
    mv backend/server.js.backup backend/server.js
    cleanup
fi

echo "✅ Приложение доступно по адресу: $APP_URL"
echo ""
echo "======================================"
echo "✨ Всё готово!"
echo "======================================"
echo ""
echo "📱 Настройте Telegram Bot:"
echo "   1. Откройте @BotFather в Telegram"
echo "   2. Введите команду: /setmenubutton"
echo "   3. Выберите вашего бота"
echo "   4. Отправьте этот URL:"
echo ""
echo "      $APP_URL"
echo ""
echo "   5. Откройте вашего бота в Telegram"
echo "   6. Нажмите кнопку Menu"
echo ""
echo "🔗 Ссылки:"
echo "   Приложение: $APP_URL"
echo "   Тест API:   $APP_URL/api/health"
echo "   ngrok UI:   http://localhost:4040"
echo ""
echo "📊 Проверка работы:"
echo "   curl $APP_URL/api/health"
echo ""
echo "📝 Логи:"
echo "   Backend: tail -f $BACKEND_LOG"
echo "   ngrok:   tail -f $NGROK_LOG"
echo ""
echo "🛑 Для остановки нажмите Ctrl+C"
echo ""

# Ждём Ctrl+C
wait