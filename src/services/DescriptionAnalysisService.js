const logger = require('../utils/logger');

class DescriptionAnalysisService {
    constructor() {
        this.personalityTraits = {
            // Положительные черты
            positive: ['общительный', 'добрый', 'веселый', 'умный', 'творческий', 'ответственный', 'заботливый', 'честный', 'верный', 'оптимистичный', 'энергичный', 'романтичный', 'нежный', 'понимающий', 'поддерживающий'],
            // Отрицательные черты
            negative: ['замкнутый', 'грубый', 'пессимистичный', 'ленивый', 'эгоистичный', 'ревнивый', 'контролирующий', 'неуверенный', 'агрессивный', 'манипулятивный'],
            // Эмоциональные черты
            emotional: ['эмоциональный', 'чувствительный', 'страстный', 'впечатлительный', 'эмпатичный'],
            // Рациональные черты
            rational: ['рациональный', 'логичный', 'аналитический', 'практичный', 'организованный'],
            // Социальные черты
            social: ['общительный', 'экстравертный', 'дружелюбный', 'коммуникабельный', 'открытый'],
            // Интровертные черты
            introverted: ['замкнутый', 'интровертный', 'скромный', 'застенчивый', 'сдержанный']
        };
    }

    async analyzeCompatibilityByDescription(description1, description2) {
        try {
            const traits1 = this.extractTraits(description1.toLowerCase());
            const traits2 = this.extractTraits(description2.toLowerCase());
            
            const compatibility = this.calculateCompatibility(traits1, traits2);
            const analysis = this.generateAnalysis(traits1, traits2, compatibility);
            
            return {
                compatibility: compatibility,
                analysis: analysis,
                traits1: traits1,
                traits2: traits2
            };
        } catch (error) {
            logger.error('Ошибка анализа совместимости по описанию:', error);
            return {
                compatibility: 50,
                analysis: "Анализ показал среднюю совместимость. Ваши характеры имеют как общие черты, так и различия, что может создать интересную динамику в отношениях.",
                traits1: [],
                traits2: []
            };
        }
    }

    extractTraits(description) {
        const traits = [];
        
        // Ищем черты характера в описании
        Object.keys(this.personalityTraits).forEach(category => {
            this.personalityTraits[category].forEach(trait => {
                if (description.includes(trait)) {
                    traits.push({ trait, category });
                }
            });
        });

        return traits;
    }

    calculateCompatibility(traits1, traits2) {
        if (traits1.length === 0 && traits2.length === 0) {
            return 50; // Средняя совместимость если черты не найдены
        }

        let compatibility = 50; // Базовая совместимость
        let positiveMatches = 0;
        let negativeMatches = 0;
        let totalComparisons = 0;

        // Анализируем совместимость черт
        traits1.forEach(trait1 => {
            traits2.forEach(trait2 => {
                totalComparisons++;
                
                // Положительные совпадения
                if (trait1.category === trait2.category && trait1.category === 'positive') {
                    positiveMatches++;
                }
                
                // Отрицательные совпадения
                if (trait1.category === trait2.category && trait1.category === 'negative') {
                    negativeMatches++;
                }
                
                // Дополнительные совпадения
                if (trait1.trait === trait2.trait) {
                    positiveMatches++;
                }
            });
        });

        // Корректируем совместимость
        if (totalComparisons > 0) {
            const positiveRatio = positiveMatches / totalComparisons;
            const negativeRatio = negativeMatches / totalComparisons;
            
            compatibility += (positiveRatio * 30) - (negativeRatio * 20);
        }

        // Ограничиваем результат
        return Math.max(10, Math.min(95, Math.round(compatibility)));
    }

    generateAnalysis(traits1, traits2, compatibility) {
        const positiveTraits1 = traits1.filter(t => t.category === 'positive').map(t => t.trait);
        const positiveTraits2 = traits2.filter(t => t.category === 'positive').map(t => t.trait);
        const negativeTraits1 = traits1.filter(t => t.category === 'negative').map(t => t.trait);
        const negativeTraits2 = traits2.filter(t => t.category === 'negative').map(t => t.trait);

        let analysis = '';

        if (compatibility >= 80) {
            analysis = `Отличная совместимость! У вас много общих положительных черт характера. `;
            if (positiveTraits1.length > 0 && positiveTraits2.length > 0) {
                analysis += `Вы оба проявляете такие качества как ${positiveTraits1.slice(0, 3).join(', ')} и ${positiveTraits2.slice(0, 3).join(', ')}. `;
            }
            analysis += `Это создает прочную основу для гармоничных отношений.`;
        } else if (compatibility >= 60) {
            analysis = `Хорошая совместимость! Ваши характеры дополняют друг друга. `;
            if (positiveTraits1.length > 0 || positiveTraits2.length > 0) {
                analysis += `Положительные черты характера помогут вам преодолеть различия. `;
            }
            analysis += `Вам нужно будет работать над взаимопониманием.`;
        } else if (compatibility >= 40) {
            analysis = `Средняя совместимость. У вас есть как общие черты, так и различия. `;
            if (negativeTraits1.length > 0 || negativeTraits2.length > 0) {
                analysis += `Обратите внимание на потенциальные конфликтные черты характера. `;
            }
            analysis += `Открытое общение поможет улучшить отношения.`;
        } else {
            analysis = `Низкая совместимость. Ваши характеры сильно различаются. `;
            if (negativeTraits1.length > 0 || negativeTraits2.length > 0) {
                analysis += `Возможны конфликты из-за различий в характерах. `;
            }
            analysis += `Потребуется много усилий для построения гармоничных отношений.`;
        }

        return analysis;
    }
}

module.exports = new DescriptionAnalysisService(); 