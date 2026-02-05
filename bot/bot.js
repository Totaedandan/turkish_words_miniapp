const TelegramBot = require('node-telegram-bot-api');
require('dotenv').config();

const token = process.env.BOT_TOKEN;
const webAppUrl = process.env.WEB_APP_URL || 'https://your-mini-app-url.com';

const bot = new TelegramBot(token, { polling: true });

console.log('🤖 Turkish Hotel Bot started!');

// Start command
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    const firstName = msg.from.first_name || 'друг';
    
    const welcomeMessage = `
Привет, ${firstName}! 👋

🏨 Добро пожаловать в Turkish Hotel - ваш помощник для изучения турецкого языка для работы в отелях!

С помощью этого приложения вы сможете:
✅ Выучить основные фразы для работы
✅ Освоить повседневный турецкий язык
✅ Прослушать правильное произношение
✅ Найти нужные фразы за секунды

Нажмите кнопку ниже, чтобы начать! 👇
    `.trim();
    
    bot.sendMessage(chatId, welcomeMessage, {
        reply_markup: {
            keyboard: [
                [{ text: '🚀 Открыть приложение', web_app: { url: webAppUrl } }]
            ],
            resize_keyboard: true
        }
    });
});

// Help command
bot.onText(/\/help/, (msg) => {
    const chatId = msg.chat.id;
    
    const helpMessage = `
📚 Помощь по использованию

Команды бота:
/start - Начать работу с приложением
/help - Показать эту справку
/position - Выбрать позицию работы

Как пользоваться приложением:
1️⃣ Выберите язык перевода (Русский или Казахский)
2️⃣ Выберите вашу позицию в отеле
3️⃣ Изучайте фразы по категориям
4️⃣ Используйте поиск для быстрого доступа
5️⃣ Добавляйте важные фразы в избранное

Нужна помощь? Напишите нам: support@turkishhotel.com
    `.trim();
    
    bot.sendMessage(chatId, helpMessage, {
        reply_markup: {
            keyboard: [
                [{ text: '🚀 Открыть приложение', web_app: { url: webAppUrl } }]
            ],
            resize_keyboard: true
        }
    });
});

// Position command
bot.onText(/\/position/, (msg) => {
    const chatId = msg.chat.id;
    
    bot.sendMessage(chatId, '💼 Выберите вашу позицию в приложении', {
        reply_markup: {
            keyboard: [
                [{ text: '🚀 Открыть приложение', web_app: { url: webAppUrl } }]
            ],
            resize_keyboard: true
        }
    });
});

// Handle any other messages
bot.on('message', (msg) => {
    if (!msg.text || msg.text.startsWith('/')) return;
    
    const chatId = msg.chat.id;
    
    bot.sendMessage(chatId, '👋 Используйте команду /help для получения справки или нажмите кнопку ниже, чтобы открыть приложение:', {
        reply_markup: {
            keyboard: [
                [{ text: '🚀 Открыть приложение', web_app: { url: webAppUrl } }]
            ],
            resize_keyboard: true
        }
    });
});

// Handle errors
bot.on('polling_error', (error) => {
    console.error('Polling error:', error);
});

process.on('SIGINT', () => {
    console.log('\n🛑 Bot stopped');
    process.exit();
});
