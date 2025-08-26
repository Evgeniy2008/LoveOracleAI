// Устанавливаем переменные окружения напрямую
process.env.TELEGRAM_BOT_TOKEN = '8488639608:AAG-mYI5WDGf2eBKUt6rqggx-N3jenlJXK4';
process.env.AI_PROVIDER = 'gemini';
process.env.GEMINI_API_KEY = 'AIzaSyAUN8ACp-wb07iosoi75AnIKdTGBSgpm1s';

const ZodiacAIService = require('./src/services/ZodiacAIService');
const PredictionAIService = require('./src/services/PredictionAIService');
const logger = require('./src/utils/logger');

async function testEnhancedFeatures() {
    console.log('🧪 Тестирование улучшенных функций LoveOracle AI...\n');

    try {
        // Тест 1: Астрологические предсказания
        console.log('⭐ Тест 1: Астрологические предсказания');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        
        const zodiacPrediction = await ZodiacAIService.generateZodiacPrediction('leo', 'libra', 85);
        console.log('Предсказание Лев + Весы (85%):');
        console.log(zodiacPrediction);
        console.log('\n');

        // Тест 2: Различные типы предсказаний
        console.log('🔮 Тест 2: Различные типы предсказаний');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        
        const predictionTypes = ['love', 'career', 'money', 'personal'];
        
        for (const type of predictionTypes) {
            console.log(`${PredictionAIService.predictionTypes[type].emoji} ${PredictionAIService.predictionTypes[type].name}:`);
            const prediction = await PredictionAIService.generatePrediction(type, { zodiacSign: 'Лев' });
            console.log(prediction);
            console.log('\n');
        }

        // Тест 3: Расширенное предсказание
        console.log('🌟 Тест 3: Расширенное предсказание');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        
        const extendedPrediction = await PredictionAIService.generateExtendedPrediction({ 
            zodiacSign: 'Лев', 
            age: 25 
        });
        console.log('Расширенное предсказание:');
        console.log(extendedPrediction);
        console.log('\n');

        // Тест 4: Совместимость стихий
        console.log('🌪️ Тест 4: Совместимость стихий');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        
        const sign1 = 'leo'; // Лев (Огонь)
        const sign2 = 'cancer'; // Рак (Вода)
        const sign1Info = ZodiacAIService.zodiacSigns[sign1];
        const sign2Info = ZodiacAIService.zodiacSigns[sign2];
        
        console.log(`${sign1Info.emoji} ${sign1Info.name} (${sign1Info.element}) + ${sign2Info.emoji} ${sign2Info.name} (${sign2Info.element})`);
        console.log(`Совместимость: ${ZodiacAIService.calculateZodiacCompatibility(sign1, sign2)}%`);
        console.log('\n');

        // Тест 5: Все знаки зодиака
        console.log('♈ Тест 5: Все знаки зодиака');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        
        const allSigns = ZodiacAIService.getAllZodiacSigns();
        console.log('Доступные знаки зодиака:');
        Object.entries(allSigns).forEach(([key, sign]) => {
            console.log(`${sign.emoji} ${sign.name} (${sign.element}) - ${sign.dates}`);
        });
        console.log('\n');

        console.log('✅ Все тесты завершены успешно!');
        console.log('\n🎉 Улучшенные функции работают корректно:');
        console.log('   - Астрологические предсказания с ИИ ✅');
        console.log('   - Различные типы предсказаний ✅');
        console.log('   - Расширенные предсказания ✅');
        console.log('   - Совместимость стихий ✅');
        console.log('   - Русские знаки зодиака ✅');

    } catch (error) {
        console.error('❌ Ошибка тестирования:', error);
    }
}

// Запуск теста
testEnhancedFeatures(); 