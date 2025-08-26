// Устанавливаем переменные окружения напрямую
process.env.AI_PROVIDER = 'gemini';
process.env.GEMINI_API_KEY = 'AIzaSyAUN8ACp-wb07iosoi75AnIKdTGBSgpm1s';

console.log('🔍 Проверка переменных окружения:');
console.log('AI_PROVIDER:', process.env.AI_PROVIDER);
console.log('GEMINI_API_KEY:', process.env.GEMINI_API_KEY ? '✅ Установлен' : '❌ Не установлен');

const ExternalAIService = require('./src/services/ExternalAIService');
console.log('Active provider in service:', ExternalAIService.activeProvider);

async function testGemini() {
    console.log('\n🧪 Тестирование Gemini API...\n');
    
    try {
        const testPrompt = 'Создай короткое романтичное предсказание на русском языке.';
        const result = await ExternalAIService.generateLoveStory(75, 'romantic', '1_year');
        
        if (result) {
            console.log('✅ Gemini API работает!');
            console.log('📝 Результат:');
            console.log(result);
        } else {
            console.log('❌ Ошибка при вызове Gemini API');
        }
    } catch (error) {
        console.error('❌ Ошибка:', error);
    }
}

testGemini(); 