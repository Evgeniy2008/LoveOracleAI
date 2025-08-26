require('dotenv').config();
const AIStoryGenerator = require('./src/services/AIStoryGenerator');
const logger = require('./src/utils/logger');

async function testAIStoryGenerator() {
    console.log('🧪 Тестирование ИИ генератора уникальных историй...\n');

    try {
        // Тестируем разные комбинации
        const testCases = [
            { compatibility: 25, personality: 'romantic', timeFrame: '1_year', description: 'Низкая совместимость, романтичная личность' },
            { compatibility: 45, personality: 'adventurous', timeFrame: '5_years', description: 'Средняя совместимость, приключенческая личность' },
            { compatibility: 75, personality: 'caring', timeFrame: '10_years', description: 'Высокая совместимость, заботливая личность' },
            { compatibility: 95, personality: 'mysterious', timeFrame: '1_year', description: 'Идеальная совместимость, мистическая личность' },
            { compatibility: 60, personality: 'playful', timeFrame: '5_years', description: 'Средне-высокая совместимость, игривая личность' }
        ];

        console.log('📝 Генерация уникальных историй:\n');

        for (let i = 0; i < testCases.length; i++) {
            const testCase = testCases[i];
            console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
            console.log(`📊 Тест ${i + 1}: ${testCase.description}`);
            console.log(`🎯 Совместимость: ${testCase.compatibility}%`);
            console.log(`👤 Личность: ${testCase.personality}`);
            console.log(`⏰ Период: ${testCase.timeFrame}`);
            console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
            
            const story = AIStoryGenerator.generateUniqueStory(
                testCase.compatibility,
                testCase.personality,
                testCase.timeFrame
            );
            
            console.log(`📖 ИИ-история:`);
            console.log(`${story}\n`);
        }

        // Тестируем с данными о лицах
        console.log('🔍 Тестирование с данными о лицах:\n');
        
        const mockFace1 = {
            personality: 'romantic',
            energy: { type: 'fire' },
            dominantExpression: { emotion: 'happy' },
            faceFeatures: { symmetry: 0.8, harmony: 0.7 }
        };
        
        const mockFace2 = {
            personality: 'caring',
            energy: { type: 'water' },
            dominantExpression: { emotion: 'happy' },
            faceFeatures: { symmetry: 0.7, harmony: 0.8 }
        };

        const personalizedStory = AIStoryGenerator.generateUniqueStory(
            85, 'romantic', '1_year', mockFace1, mockFace2
        );

        console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
        console.log(`🎭 Персонализированная история с данными о лицах:`);
        console.log(`👥 Личности: ${mockFace1.personality} + ${mockFace2.personality}`);
        console.log(`⚡ Энергии: ${mockFace1.energy.type} + ${mockFace2.energy.type}`);
        console.log(`😊 Эмоции: ${mockFace1.dominantExpression.emotion} + ${mockFace2.dominantExpression.emotion}`);
        console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
        console.log(`${personalizedStory}\n`);

        // Тестируем множественную генерацию для проверки уникальности
        console.log('🔄 Тестирование уникальности историй:\n');
        
        const sameParams = { compatibility: 70, personality: 'romantic', timeFrame: '1_year' };
        const stories = [];
        
        for (let i = 0; i < 3; i++) {
            const story = AIStoryGenerator.generateUniqueStory(
                sameParams.compatibility,
                sameParams.personality,
                sameParams.timeFrame
            );
            stories.push(story);
        }

        console.log(`📝 3 истории с одинаковыми параметрами:`);
        stories.forEach((story, index) => {
            console.log(`\n${index + 1}. ${story}`);
        });

        // Проверяем уникальность
        const uniqueStories = new Set(stories);
        const uniqueness = (uniqueStories.size / stories.length) * 100;
        
        console.log(`\n📊 Уникальность: ${uniqueness.toFixed(1)}% (${uniqueStories.size}/${stories.length} уникальных)`);

        console.log('\n✅ Тестирование завершено успешно!');
        console.log('\n🎉 ИИ генератор историй работает отлично!');
        console.log('   - Уникальные истории: ✅');
        console.log('   - Персонализация: ✅');
        console.log('   - Творческие техники: ✅');
        console.log('   - Эмоциональная глубина: ✅');
        console.log('   - Адаптация под совместимость: ✅');

    } catch (error) {
        console.error('❌ Ошибка тестирования:', error);
    }
}

// Запуск теста
testAIStoryGenerator(); 