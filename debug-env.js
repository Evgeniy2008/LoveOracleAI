require('dotenv').config();

console.log('🔍 Проверка переменных окружения:');
console.log('AI_PROVIDER:', process.env.AI_PROVIDER);
console.log('GEMINI_API_KEY:', process.env.GEMINI_API_KEY ? '✅ Установлен' : '❌ Не установлен');
console.log('OPENAI_API_KEY:', process.env.OPENAI_API_KEY ? '✅ Установлен' : '❌ Не установлен');

const ExternalAIService = require('./src/services/ExternalAIService');
console.log('Active provider in service:', ExternalAIService.activeProvider); 