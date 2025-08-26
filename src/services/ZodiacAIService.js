const ExternalAIService = require('./ExternalAIService');
const logger = require('../utils/logger');

class ZodiacAIService {
    constructor() {
        this.zodiacSigns = {
            aries: { name: 'Овен', element: 'Огонь', dates: '21 марта - 20 апреля', emoji: '♈' },
            taurus: { name: 'Телец', element: 'Земля', dates: '21 апреля - 20 мая', emoji: '♉' },
            gemini: { name: 'Близнецы', element: 'Воздух', dates: '21 мая - 21 июня', emoji: '♊' },
            cancer: { name: 'Рак', element: 'Вода', dates: '22 июня - 22 июля', emoji: '♋' },
            leo: { name: 'Лев', element: 'Огонь', dates: '23 июля - 22 августа', emoji: '♌' },
            virgo: { name: 'Дева', element: 'Земля', dates: '23 августа - 22 сентября', emoji: '♍' },
            libra: { name: 'Весы', element: 'Воздух', dates: '23 сентября - 22 октября', emoji: '♎' },
            scorpio: { name: 'Скорпион', element: 'Вода', dates: '23 октября - 21 ноября', emoji: '♏' },
            sagittarius: { name: 'Стрелец', element: 'Огонь', dates: '22 ноября - 21 декабря', emoji: '♐' },
            capricorn: { name: 'Козерог', element: 'Земля', dates: '22 декабря - 19 января', emoji: '♑' },
            aquarius: { name: 'Водолей', element: 'Воздух', dates: '20 января - 18 февраля', emoji: '♒' },
            pisces: { name: 'Рыбы', element: 'Вода', dates: '19 февраля - 20 марта', emoji: '♓' }
        };
    }

    async generateZodiacPrediction(sign1, sign2, compatibility, timeFrame = 'general') {
        try {
            const prompt = this.buildZodiacPrompt(sign1, sign2, compatibility, timeFrame);
            
            // Используем Gemini для генерации предсказания
            const prediction = await ExternalAIService.generateLoveStory(
                compatibility, 
                'mysterious', 
                timeFrame === 'general' ? '1_year' : timeFrame,
                { zodiac: sign1 },
                { zodiac: sign2 }
            );

            if (prediction) {
                return prediction;
            }

            // Fallback на локальную генерацию
            return this.generateLocalZodiacPrediction(sign1, sign2, compatibility, timeFrame);
        } catch (error) {
            logger.error('Ошибка генерации астрологического предсказания:', error);
            return this.generateLocalZodiacPrediction(sign1, sign2, compatibility, timeFrame);
        }
    }

    buildZodiacPrompt(sign1, sign2, compatibility, timeFrame) {
        const sign1Info = this.zodiacSigns[sign1];
        const sign2Info = this.zodiacSigns[sign2];
        
        const timeFrameText = {
            'general': 'общее',
            '1_year': '1 год',
            '5_years': '5 лет',
            '10_years': '10 лет'
        };

        const compatibilityLevel = this.getCompatibilityLevel(compatibility);

        return `Ты - профессиональный астролог-оракул LoveOracle AI. Создай уникальное астрологическое предсказание для пары.

ЗНАКИ ЗОДИАКА:
- Первый партнер: ${sign1Info.emoji} ${sign1Info.name} (${sign1Info.element})
- Второй партнер: ${sign2Info.emoji} ${sign2Info.name} (${sign2Info.element})
- Период: ${timeFrameText[timeFrame]}
- Совместимость: ${compatibility}% (${compatibilityLevel})

ТРЕБОВАНИЯ:
1. Стиль: мистический, астрологический, романтичный
2. Длина: 3-4 предложения
3. Язык: только русский
4. Включи: эмодзи знаков зодиака, стихии, астрологические символы
5. Тон: адаптированный под уровень совместимости
6. Уникальность: каждый раз новое предсказание

УРОВНИ СОВМЕСТИМОСТИ:
- 15-35%: кармические уроки, испытания
- 36-60%: дружеская связь, развитие
- 61-85%: романтичная гармония, страсть
- 86-100%: судьбоносная связь, душевное родство

Создай астрологическое предсказание:`;
    }

    generateLocalZodiacPrediction(sign1, sign2, compatibility, timeFrame) {
        const sign1Info = this.zodiacSigns[sign1];
        const sign2Info = this.zodiacSigns[sign2];
        const compatibilityLevel = this.getCompatibilityLevel(compatibility);

        const predictions = {
            low: [
                `${sign1Info.emoji} ${sign1Info.name} и ${sign2Info.emoji} ${sign2Info.name} встретят кармические испытания, которые помогут им расти и развиваться. Звезды говорят о важных уроках, которые нужно пройти вместе. 💫`,
                `Стихии ${sign1Info.element} и ${sign2Info.element} создают уникальную динамику, где каждый партнер учится у другого. Это время для глубокого понимания и принятия различий. 🌟`,
                `Астрологический прогноз показывает период трансформации и роста. Ваша связь - это мост между прошлым и будущим, где каждый день приносит новые открытия. ✨`
            ],
            medium: [
                `${sign1Info.emoji} ${sign1Info.name} и ${sign2Info.emoji} ${sign2Info.name} создают гармоничный союз, где дружба перерастает в нечто большее. Звезды благословляют ваше партнерство. 🌙`,
                `Стихии ${sign1Info.element} и ${sign2Info.element} дополняют друг друга, создавая баланс и стабильность. Ваша связь развивается естественно и красиво. ⭐`,
                `Астрологический прогноз обещает период взаимопонимания и поддержки. Вместе вы создаете прочный фундамент для будущего. 💫`
            ],
            high: [
                `${sign1Info.emoji} ${sign1Info.name} и ${sign2Info.emoji} ${sign2Info.name} - это союз, благословленный звездами! Ваша страсть и гармония создают магическую связь. 🔥`,
                `Стихии ${sign1Info.element} и ${sign2Info.element} сливаются в прекрасном танце, создавая невероятную химию и взаимное притяжение. 🌟`,
                `Астрологический прогноз предвещает глубокую романтическую связь, полную страсти, понимания и взаимной поддержки. ✨`
            ],
            perfect: [
                `${sign1Info.emoji} ${sign1Info.name} и ${sign2Info.emoji} ${sign2Info.name} - это душевное родство, предопределенное звездами! Ваша связь выходит за рамки обычной любви. 💫`,
                `Стихии ${sign1Info.element} и ${sign2Info.element} создают божественную гармонию, где каждый партнер находит свою половинку. 🌟`,
                `Астрологический прогноз говорит о судьбоносной встрече, которая изменит ваши жизни навсегда. Это любовь, о которой мечтают все. ✨`
            ]
        };

        const level = compatibility <= 35 ? 'low' : 
                     compatibility <= 60 ? 'medium' : 
                     compatibility <= 85 ? 'high' : 'perfect';

        const levelPredictions = predictions[level];
        return levelPredictions[Math.floor(Math.random() * levelPredictions.length)];
    }

    getCompatibilityLevel(compatibility) {
        if (compatibility >= 15 && compatibility <= 35) return 'низкая';
        if (compatibility >= 36 && compatibility <= 60) return 'средняя';
        if (compatibility >= 61 && compatibility <= 85) return 'высокая';
        if (compatibility >= 86 && compatibility <= 100) return 'идеальная';
        return 'неизвестная';
    }

    getZodiacSign(month, day) {
        if ((month === 3 && day >= 21) || (month === 4 && day <= 20)) return 'aries';
        if ((month === 4 && day >= 21) || (month === 5 && day <= 20)) return 'taurus';
        if ((month === 5 && day >= 21) || (month === 6 && day <= 21)) return 'gemini';
        if ((month === 6 && day >= 22) || (month === 7 && day <= 22)) return 'cancer';
        if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return 'leo';
        if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return 'virgo';
        if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return 'libra';
        if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return 'scorpio';
        if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return 'sagittarius';
        if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return 'capricorn';
        if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return 'aquarius';
        if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return 'pisces';
        return null;
    }

    calculateZodiacCompatibility(sign1, sign2) {
        const compatibilityMatrix = {
            aries: { aries: 70, taurus: 45, gemini: 85, cancer: 40, leo: 90, virgo: 50, libra: 80, scorpio: 60, sagittarius: 95, capricorn: 35, aquarius: 75, pisces: 55 },
            taurus: { aries: 45, taurus: 80, gemini: 50, cancer: 85, leo: 60, virgo: 90, libra: 65, scorpio: 95, sagittarius: 40, capricorn: 85, aquarius: 55, pisces: 80 },
            gemini: { aries: 85, taurus: 50, gemini: 75, cancer: 55, leo: 80, virgo: 60, libra: 90, scorpio: 45, sagittarius: 85, capricorn: 50, aquarius: 95, pisces: 65 },
            cancer: { aries: 40, taurus: 85, gemini: 55, cancer: 80, leo: 65, virgo: 85, libra: 60, scorpio: 90, sagittarius: 50, capricorn: 80, aquarius: 45, pisces: 95 },
            leo: { aries: 90, taurus: 60, gemini: 80, cancer: 65, leo: 85, virgo: 55, libra: 95, scorpio: 70, sagittarius: 90, capricorn: 60, aquarius: 80, pisces: 70 },
            virgo: { aries: 50, taurus: 90, gemini: 60, cancer: 85, leo: 55, virgo: 80, libra: 65, scorpio: 85, sagittarius: 50, capricorn: 90, aquarius: 60, pisces: 85 },
            libra: { aries: 80, taurus: 65, gemini: 90, cancer: 60, leo: 95, virgo: 65, libra: 85, scorpio: 55, sagittarius: 80, capricorn: 65, aquarius: 90, pisces: 70 },
            scorpio: { aries: 60, taurus: 95, gemini: 45, cancer: 90, leo: 70, virgo: 85, libra: 55, scorpio: 85, sagittarius: 65, capricorn: 85, aquarius: 50, pisces: 90 },
            sagittarius: { aries: 95, taurus: 40, gemini: 85, cancer: 50, leo: 90, virgo: 50, libra: 80, scorpio: 65, sagittarius: 80, capricorn: 55, aquarius: 85, pisces: 60 },
            capricorn: { aries: 35, taurus: 85, gemini: 50, cancer: 80, leo: 60, virgo: 90, libra: 65, scorpio: 85, sagittarius: 55, capricorn: 85, aquarius: 60, pisces: 80 },
            aquarius: { aries: 75, taurus: 55, gemini: 95, cancer: 45, leo: 80, virgo: 60, libra: 90, scorpio: 50, sagittarius: 85, capricorn: 60, aquarius: 80, pisces: 65 },
            pisces: { aries: 55, taurus: 80, gemini: 65, cancer: 95, leo: 70, virgo: 85, libra: 70, scorpio: 90, sagittarius: 60, capricorn: 80, aquarius: 65, pisces: 85 }
        };

        return compatibilityMatrix[sign1]?.[sign2] || 50;
    }

    getAllZodiacSigns() {
        return this.zodiacSigns;
    }
}

module.exports = new ZodiacAIService(); 