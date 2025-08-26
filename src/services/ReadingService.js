const { readingTemplates } = require('../data/texts');
const logger = require('../utils/logger');

class ReadingService {
    constructor() {
        this.templates = readingTemplates;
    }

    generateReading(compatibility) {
        try {
            // Определение уровня совместимости
            const level = this.getCompatibilityLevel(compatibility);
            
            // Получение шаблонов для данного уровня
            const templates = this.templates[level];
            
            // Генерация случайных раскладов
            const oneYear = this.getRandomTemplate(templates.oneYear);
            const fiveYears = this.getRandomTemplate(templates.fiveYears);
            const tenYears = this.getRandomTemplate(templates.tenYears);
            
            return {
                oneYear,
                fiveYears,
                tenYears,
                level
            };
            
        } catch (error) {
            logger.error('Ошибка генерации расклада:', error);
            return this.getDefaultReading();
        }
    }

    getCompatibilityLevel(compatibility) {
        if (compatibility >= 0 && compatibility <= 30) return 'low';
        if (compatibility >= 31 && compatibility <= 60) return 'medium';
        if (compatibility >= 61 && compatibility <= 85) return 'high';
        if (compatibility >= 86 && compatibility <= 100) return 'perfect';
        
        return 'medium'; // По умолчанию
    }

    getRandomTemplate(templates) {
        const randomIndex = Math.floor(Math.random() * templates.length);
        return templates[randomIndex];
    }

    getDefaultReading() {
        return {
            oneYear: "В первый год ваших отношений вас ждут интересные открытия и новые впечатления.",
            fiveYears: "Через 5 лет ваша связь окрепнет, если вы будете работать над ней вместе.",
            tenYears: "Через 10 лет вы будете благодарны за этот опыт, который сделал вас сильнее.",
            level: 'medium'
        };
    }

    generateAstrologicalReading(sign1, sign2, compatibility) {
        try {
            const { zodiacSigns, getElementCompatibility } = require('../data/zodiac');
            
            const sign1Info = zodiacSigns[sign1];
            const sign2Info = zodiacSigns[sign2];
            
            if (!sign1Info || !sign2Info) {
                return "Звезды показывают интересную динамику в ваших отношениях.";
            }
            
            const elementCompatibility = getElementCompatibility(sign1Info.element, sign2Info.element);
            
            let reading = `Вы — ${sign1Info.name} и ${sign2Info.name}. `;
            
            if (compatibility >= 80) {
                reading += `Звезды подсказывают, что между вами сильная эмоциональная связь. ${elementCompatibility}.`;
            } else if (compatibility >= 60) {
                reading += `Астрология показывает гармоничное сочетание ваших знаков. ${elementCompatibility}.`;
            } else if (compatibility >= 40) {
                reading += `Звезды указывают на интересную динамику в ваших отношениях. ${elementCompatibility}.`;
            } else {
                reading += `Астрология показывает, что вам нужно будет приложить усилия для гармонии. ${elementCompatibility}.`;
            }
            
            return reading;
            
        } catch (error) {
            logger.error('Ошибка генерации астрологического расклада:', error);
            return "Звезды показывают интересную динамику в ваших отношениях.";
        }
    }

    generatePersonalizedReading(compatibility, zodiacInfo = null) {
        const baseReading = this.generateReading(compatibility);
        
        let personalizedReading = {
            ...baseReading,
            zodiacInfo: null
        };
        
        if (zodiacInfo) {
            personalizedReading.zodiacInfo = zodiacInfo;
        }
        
        return personalizedReading;
    }
}

module.exports = new ReadingService(); 