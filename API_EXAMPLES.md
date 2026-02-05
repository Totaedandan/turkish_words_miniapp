# 📡 API Examples

Примеры использования Turkish Hotel API.

## Base URL

```
Production: https://your-backend.onrender.com/api
Development: http://localhost:3000/api
```

## Endpoints

### 1. Health Check

Проверка работоспособности сервера.

```bash
curl https://your-backend.onrender.com/health
```

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-02-04T10:30:00.000Z"
}
```

### 2. Get Positions

Получить список всех доступных позиций.

```bash
curl https://your-backend.onrender.com/api/positions
```

**Response:**
```json
[
  {
    "id": "guest-relations",
    "name": "Guest Relations",
    "icon": "🎯",
    "nameRu": "Guest Relations",
    "nameKz": "Guest Relations"
  },
  {
    "id": "reception",
    "name": "Reception",
    "icon": "🏨",
    "nameRu": "Ресепшен",
    "nameKz": "Қабылдау"
  }
]
```

### 3. Get Categories

Получить категории фраз.

**All categories:**
```bash
curl https://your-backend.onrender.com/api/categories
```

**Life categories only:**
```bash
curl https://your-backend.onrender.com/api/categories?type=life
```

**Work categories only:**
```bash
curl https://your-backend.onrender.com/api/categories?type=work
```

**Response:**
```json
[
  {
    "id": "greetings",
    "name": "Приветствия",
    "nameKz": "Сәлемдесулер",
    "type": "life",
    "icon": "👋",
    "sort": 1
  }
]
```

### 4. Get Entries/Phrases

Получить фразы с фильтрацией и пагинацией.

**By category:**
```bash
curl "https://your-backend.onrender.com/api/entries?categoryId=greetings"
```

**By position:**
```bash
curl "https://your-backend.onrender.com/api/entries?positionId=reception"
```

**With pagination:**
```bash
curl "https://your-backend.onrender.com/api/entries?categoryId=greetings&limit=10&offset=0"
```

**Response:**
```json
{
  "data": [
    {
      "id": 1,
      "turkish": "Merhaba!",
      "transliteration": "mer-ha-ba",
      "ru": "Привет!",
      "kz": "Сәлем!",
      "category": "greetings",
      "tags": ["greeting"],
      "imageUrl": "https://cdn.jsdelivr.net/npm/openmoji@16.0.0/color/svg/1F44B.svg"
    }
  ],
  "total": 65,
  "limit": 10,
  "offset": 0
}
```

### 5. Search

Поиск фраз по тексту.

**Search in Russian:**
```bash
curl "https://your-backend.onrender.com/api/search?q=привет&lang=ru"
```

**Search in Kazakh:**
```bash
curl "https://your-backend.onrender.com/api/search?q=сәлем&lang=kz"
```

**Search in Turkish:**
```bash
curl "https://your-backend.onrender.com/api/search?q=merhaba&lang=ru"
```

**Response:**
```json
{
  "data": [
    {
      "id": 1,
      "turkish": "Merhaba!",
      "transliteration": "mer-ha-ba",
      "ru": "Привет!",
      "kz": "Сәлем!",
      "category": "greetings",
      "tags": ["greeting"],
      "imageUrl": "https://..."
    }
  ],
  "total": 1
}
```

### 6. User Preferences

Сохранение и получение настроек пользователя.

**Save preferences:**
```bash
curl -X POST https://your-backend.onrender.com/api/user/preferences \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "123456789",
    "language": "ru",
    "position": "reception"
  }'
```

**Response:**
```json
{
  "success": true,
  "preferences": {
    "language": "ru",
    "position": "reception",
    "updatedAt": "2025-02-04T10:30:00.000Z"
  }
}
```

**Get preferences:**
```bash
curl https://your-backend.onrender.com/api/user/preferences/123456789
```

**Response:**
```json
{
  "language": "ru",
  "position": "reception",
  "updatedAt": "2025-02-04T10:30:00.000Z"
}
```

## JavaScript Examples

### Fetch API

```javascript
// Get all positions
async function getPositions() {
  const response = await fetch('https://your-backend.onrender.com/api/positions');
  const data = await response.json();
  return data;
}

// Search phrases
async function searchPhrases(query, lang = 'ru') {
  const response = await fetch(
    `https://your-backend.onrender.com/api/search?q=${encodeURIComponent(query)}&lang=${lang}`
  );
  const data = await response.json();
  return data;
}

// Save user preferences
async function savePreferences(userId, language, position) {
  const response = await fetch('https://your-backend.onrender.com/api/user/preferences', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ userId, language, position })
  });
  const data = await response.json();
  return data;
}
```

### Axios

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://your-backend.onrender.com/api'
});

// Get entries by category
const getEntries = async (categoryId) => {
  const { data } = await api.get('/entries', {
    params: { categoryId }
  });
  return data;
};

// Search
const search = async (query, lang = 'ru') => {
  const { data } = await api.get('/search', {
    params: { q: query, lang }
  });
  return data;
};
```

## Error Handling

API возвращает стандартные HTTP коды:

- `200` - Успешно
- `400` - Неверный запрос
- `404` - Не найдено
- `500` - Ошибка сервера

**Error response example:**
```json
{
  "error": "User ID is required"
}
```

## Rate Limiting

В текущей версии rate limiting отсутствует. При необходимости можно добавить с помощью express-rate-limit.

## CORS

API разрешает запросы со всех доменов. В продакшене рекомендуется ограничить:

```javascript
app.use(cors({
  origin: 'https://your-mini-app-url.com'
}));
```

## Testing with Postman

Импортируйте эту коллекцию в Postman:

```json
{
  "info": {
    "name": "Turkish Hotel API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/health"
      }
    },
    {
      "name": "Get Positions",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/api/positions"
      }
    },
    {
      "name": "Search",
      "request": {
        "method": "GET",
        "url": {
          "raw": "{{baseUrl}}/api/search?q=привет&lang=ru",
          "query": [
            {"key": "q", "value": "привет"},
            {"key": "lang", "value": "ru"}
          ]
        }
      }
    }
  ],
  "variable": [
    {
      "key": "baseUrl",
      "value": "https://your-backend.onrender.com"
    }
  ]
}
```

## WebSocket Support (Future)

В будущих версиях планируется добавить WebSocket для:
- Real-time обновления контента
- Push уведомления
- Синхронизация между устройствами

---

Для дополнительной информации см. [README.md](README.md)
