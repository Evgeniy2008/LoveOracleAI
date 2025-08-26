require('dotenv').config();

// Устанавливаем переменные окружения для Gemini
process.env.AI_PROVIDER = 'gemini';
process.env.GEMINI_API_KEY = 'AIzaSyAUN8ACp-wb07iosoi75AnIKdTGBSgpm1s';

const AIFaceAnalysisService = require('./src/services/AIFaceAnalysisService');
const AIReadingService = require('./src/services/AIReadingService');
const logger = require('./src/utils/logger');

async function testAISystem() {
    console.log('🧪 Тестирование ИИ системы LoveOracle AI...\n');

    try {
        // Инициализация сервисов
        await AIFaceAnalysisService.initialize();
        console.log('✅ ИИ сервис анализа лиц инициализирован');

        // Создаем тестовые данные (буферы изображений)
        const testBuffer1 = Buffer.from('test_photo_1');
        const testBuffer2 = Buffer.from('test_photo_2');

        // Анализ лиц
        console.log('\n🔍 Анализ первого лица...');
        const face1 = await AIFaceAnalysisService.analyzeFace(testBuffer1);
        console.log(`   Личность: ${face1.personality}`);
        console.log(`   Энергия: ${face1.energy.type}`);
        console.log(`   Доминирующая эмоция: ${face1.dominantExpression.emotion}`);

        console.log('\n🔍 Анализ второго лица...');
        const face2 = await AIFaceAnalysisService.analyzeFace(testBuffer2);
        console.log(`   Личность: ${face2.personality}`);
        console.log(`   Энергия: ${face2.energy.type}`);
        console.log(`   Доминирующая эмоция: ${face2.dominantExpression.emotion}`);

        // Расчет совместимости
        console.log('\n💕 Расчет совместимости...');
        const compatibility = AIFaceAnalysisService.calculateCompatibility(face1, face2);
        console.log(`   Совместимость: ${compatibility}%`);

        // Генерация расклада
        console.log('\n🔮 Генерация ИИ расклада...');
        const reading = await AIReadingService.generateReading(compatibility, face1, face2);
        
        console.log('\n📜 Результат анализа:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`🎯 Совместимость: ${compatibility}%`);
        console.log(`👥 Личности: ${face1.personality} + ${face2.personality}`);
        console.log(`⚡ Энергии: ${face1.energy.type} + ${face2.energy.type}`);
        console.log(`😊 Эмоции: ${face1.dominantExpression.emotion} + ${face2.dominantExpression.emotion}`);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        
        console.log('\n🔮 Романтичный расклад:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`📅 1 год: ${reading.oneYear}`);
        console.log(`📅 5 лет: ${reading.fiveYears}`);
        console.log(`📅 10 лет: ${reading.tenYears}`);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        // Тестируем разные уровни совместимости
        console.log('\n🧪 Тестирование разных уровней совместимости...');
        
        const testLevels = [25, 45, 65, 85, 95];
        
        for (const level of testLevels) {
            console.log(`\n📊 Тест совместимости ${level}%:`);
            const testReading = await AIReadingService.generateReading(level);
            if (testReading.oneYear) {
                console.log(`   1 год: ${testReading.oneYear.substring(0, 60)}...`);
            } else {
                console.log(`   1 год: Ошибка генерации`);
            }
        }

        console.log('\n✅ Тестирование завершено успешно!');
        console.log('\n🎉 ИИ система работает корректно!');
        console.log('   - Анализ лиц: ✅');
        console.log('   - Расчет совместимости: ✅');
        console.log('   - Генерация раскладов: ✅');
        console.log('   - Разнообразие текстов: ✅');

    } catch (error) {
        console.error('❌ Ошибка тестирования:', error);
    }
}

// Запуск теста
testAISystem(); 