require('dotenv').config();
const ExternalAIService = require('./src/services/ExternalAIService');
const logger = require('./src/utils/logger');

async function testExternalAI() {
    console.log('🤖 Тестирование интеграции с внешними ИИ-сервисами...\n');

    try {
        // Получаем информацию о провайдерах
        const providersInfo = ExternalAIService.getProvidersInfo();
        
        console.log('📊 Доступные провайдеры ИИ:');
        providersInfo.forEach(provider => {
            const status = provider.hasKey ? '✅' : '❌';
            const active = provider.active ? ' (АКТИВНЫЙ)' : '';
            console.log(`${status} ${provider.name}${active}`);
        });
        
        console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('🧪 Тестирование активного провайдера...\n');

        // Тестируем активный провайдер
        const testResult = await ExternalAIService.testProvider();
        
        if (testResult) {
            console.log('✅ Тест успешен!');
            console.log('📝 Результат:');
            console.log(testResult);
        } else {
            console.log('❌ Тест не прошел. Проверьте API ключ и настройки.');
        }

        console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('🎯 Тестирование генерации историй...\n');

        // Тестируем генерацию историй
        const testCases = [
            { compatibility: 75, personality: 'romantic', timeFrame: '1_year', description: 'Высокая совместимость, романтичная личность' },
            { compatibility: 45, personality: 'adventurous', timeFrame: '5_years', description: 'Средняя совместимость, приключенческая личность' },
            { compatibility: 95, personality: 'mysterious', timeFrame: '10_years', description: 'Идеальная совместимость, мистическая личность' }
        ];

        for (let i = 0; i < testCases.length; i++) {
            const testCase = testCases[i];
            console.log(`📊 Тест ${i + 1}: ${testCase.description}`);
            console.log(`🎯 Совместимость: ${testCase.compatibility}%`);
            console.log(`👤 Личность: ${testCase.personality}`);
            console.log(`⏰ Период: ${testCase.timeFrame}`);
            
            const story = await ExternalAIService.generateLoveStory(
                testCase.compatibility,
                testCase.personality,
                testCase.timeFrame
            );
            
            if (story) {
                console.log(`📖 ИИ-история:`);
                console.log(`${story}\n`);
            } else {
                console.log(`❌ Ошибка генерации истории\n`);
            }
            
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        }

        console.log('\n🎉 Тестирование завершено!');
        console.log('\n📋 Рекомендации:');
        console.log('1. Убедитесь, что у вас есть API ключ для выбранного провайдера');
        console.log('2. Проверьте баланс на аккаунте провайдера');
        console.log('3. Убедитесь, что интернет-соединение стабильно');
        console.log('4. При ошибках система автоматически переключится на локальный ИИ');

    } catch (error) {
        console.error('❌ Ошибка тестирования:', error);
    }
}

// Запуск теста
testExternalAI(); 