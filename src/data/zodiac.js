const zodiacSigns = {
    aries: { name: 'Овен', element: 'fire', dates: '21 марта - 20 апреля' },
    taurus: { name: 'Телец', element: 'earth', dates: '21 апреля - 20 мая' },
    gemini: { name: 'Близнецы', element: 'air', dates: '21 мая - 21 июня' },
    cancer: { name: 'Рак', element: 'water', dates: '22 июня - 22 июля' },
    leo: { name: 'Лев', element: 'fire', dates: '23 июля - 22 августа' },
    virgo: { name: 'Дева', element: 'earth', dates: '23 августа - 22 сентября' },
    libra: { name: 'Весы', element: 'air', dates: '23 сентября - 22 октября' },
    scorpio: { name: 'Скорпион', element: 'water', dates: '23 октября - 21 ноября' },
    sagittarius: { name: 'Стрелец', element: 'fire', dates: '22 ноября - 21 декабря' },
    capricorn: { name: 'Козерог', element: 'earth', dates: '22 декабря - 19 января' },
    aquarius: { name: 'Водолей', element: 'air', dates: '20 января - 18 февраля' },
    pisces: { name: 'Рыбы', element: 'water', dates: '19 февраля - 20 марта' }
};

// Матрица совместимости знаков зодиака (0-100%)
const compatibilityMatrix = {
    aries: {
        aries: 70, taurus: 45, gemini: 85, cancer: 40, leo: 90, virgo: 50,
        libra: 80, scorpio: 60, sagittarius: 95, capricorn: 35, aquarius: 75, pisces: 55
    },
    taurus: {
        aries: 45, taurus: 80, gemini: 50, cancer: 85, leo: 60, virgo: 90,
        libra: 65, scorpio: 95, sagittarius: 40, capricorn: 85, aquarius: 55, pisces: 80
    },
    gemini: {
        aries: 85, taurus: 50, gemini: 75, cancer: 55, leo: 80, virgo: 60,
        libra: 90, scorpio: 45, sagittarius: 85, capricorn: 50, aquarius: 95, pisces: 65
    },
    cancer: {
        aries: 40, taurus: 85, gemini: 55, cancer: 80, leo: 65, virgo: 85,
        libra: 60, scorpio: 90, sagittarius: 50, capricorn: 80, aquarius: 45, pisces: 95
    },
    leo: {
        aries: 90, taurus: 60, gemini: 80, cancer: 65, leo: 85, virgo: 55,
        libra: 95, scorpio: 70, sagittarius: 90, capricorn: 60, aquarius: 80, pisces: 70
    },
    virgo: {
        aries: 50, taurus: 90, gemini: 60, cancer: 85, leo: 55, virgo: 80,
        libra: 65, scorpio: 85, sagittarius: 50, capricorn: 90, aquarius: 60, pisces: 85
    },
    libra: {
        aries: 80, taurus: 65, gemini: 90, cancer: 60, leo: 95, virgo: 65,
        libra: 85, scorpio: 55, sagittarius: 80, capricorn: 65, aquarius: 90, pisces: 70
    },
    scorpio: {
        aries: 60, taurus: 95, gemini: 45, cancer: 90, leo: 70, virgo: 85,
        libra: 55, scorpio: 85, sagittarius: 65, capricorn: 85, aquarius: 50, pisces: 90
    },
    sagittarius: {
        aries: 95, taurus: 40, gemini: 85, cancer: 50, leo: 90, virgo: 50,
        libra: 80, scorpio: 65, sagittarius: 80, capricorn: 55, aquarius: 85, pisces: 60
    },
    capricorn: {
        aries: 35, taurus: 85, gemini: 50, cancer: 80, leo: 60, virgo: 90,
        libra: 65, scorpio: 85, sagittarius: 55, capricorn: 85, aquarius: 60, pisces: 80
    },
    aquarius: {
        aries: 75, taurus: 55, gemini: 95, cancer: 45, leo: 80, virgo: 60,
        libra: 90, scorpio: 50, sagittarius: 85, capricorn: 60, aquarius: 80, pisces: 65
    },
    pisces: {
        aries: 55, taurus: 80, gemini: 65, cancer: 95, leo: 70, virgo: 85,
        libra: 70, scorpio: 90, sagittarius: 60, capricorn: 80, aquarius: 65, pisces: 85
    }
};

// Функция для определения знака зодиака по дате
function getZodiacSign(month, day) {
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

// Функция для расчета астрологической совместимости
function calculateAstrologicalCompatibility(sign1, sign2) {
    if (!compatibilityMatrix[sign1] || !compatibilityMatrix[sign1][sign2]) {
        return 50; // Средняя совместимость по умолчанию
    }
    return compatibilityMatrix[sign1][sign2];
}

// Функция для получения описания совместимости элементов
function getElementCompatibility(element1, element2) {
    const elementCompatibility = {
        fire: { fire: 'Страстная связь', air: 'Гармоничное партнерство', earth: 'Вызовы', water: 'Конфликты' },
        earth: { fire: 'Вызовы', air: 'Конфликты', earth: 'Стабильность', water: 'Гармоничное партнерство' },
        air: { fire: 'Гармоничное партнерство', air: 'Интеллектуальная связь', earth: 'Конфликты', water: 'Вызовы' },
        water: { fire: 'Конфликты', air: 'Вызовы', earth: 'Гармоничное партнерство', water: 'Глубокая связь' }
    };
    
    return elementCompatibility[element1]?.[element2] || 'Нейтральная связь';
}

module.exports = {
    zodiacSigns,
    compatibilityMatrix,
    getZodiacSign,
    calculateAstrologicalCompatibility,
    getElementCompatibility
}; 