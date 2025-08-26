require('dotenv').config();

// Устанавливаем переменные окружения напрямую
process.env.TELEGRAM_BOT_TOKEN = '8488639608:AAG-mYI5WDGf2eBKUt6rqggx-N3jenlJXK4';
process.env.AI_PROVIDER = 'gemini';
process.env.GEMINI_API_KEY = 'AIzaSyAUN8ACp-wb07iosoi75AnIKdTGBSgpm1s';

const TelegramBot = require('node-telegram-bot-api');
const BotHandler = require('./bot/BotHandler');
const logger = require('./utils/logger');

// Проверка наличия токена
if (!process.env.TELEGRAM_BOT_TOKEN) {
    logger.error('TELEGRAM_BOT_TOKEN не найден в переменных окружения');
    process.exit(1);
}

// Создание экземпляра бота
const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });

// Инициализация обработчика бота
const botHandler = new BotHandler(bot);

// Обработка ошибок
bot.on('error', (error) => {
    logger.error('Ошибка Telegram бота:', error);
});

bot.on('polling_error', (error) => {
    logger.error('Ошибка polling:', error);
});

// Обработка завершения процесса
process.on('SIGINT', () => {
    logger.info('Получен сигнал SIGINT, завершение работы...');
    bot.stopPolling();
    process.exit(0);
});

process.on('SIGTERM', () => {
    logger.info('Получен сигнал SIGTERM, завершение работы...');
    bot.stopPolling();
    process.exit(0);
});

logger.info('LoveOracle AI бот запущен! 🚀'); 