const logger = require('../utils/logger');

class SimpleImageGeneratorService {
    constructor() {
        this.width = parseInt(process.env.IMAGE_WIDTH) || 800;
        this.height = parseInt(process.env.IMAGE_HEIGHT) || 600;
    }

    async generateResultCard(photo1, photo2, compatibility, reading) {
        try {
            // В упрощенной версии возвращаем текстовый результат
            // В реальном проекте здесь можно использовать другие библиотеки
            logger.info('Генерация карточки (упрощенная версия)');
            
            // Создаем простой текстовый результат
            const result = this.createTextResult(compatibility, reading);
            
            // Возвращаем буфер с текстом (можно заменить на реальное изображение)
            return Buffer.from(result, 'utf8');
            
        } catch (error) {
            logger.error('Ошибка генерации карточки:', error);
            throw error;
        }
    }

    createTextResult(compatibility, reading) {
        const level = this.getCompatibilityLevel(compatibility);
        const emoji = this.getLevelEmoji(level);
        
        let result = `🔮 LoveOracle AI - Результат анализа 🔮\n\n`;
        result += `${emoji} ${level}\n`;
        result += `📊 Совместимость: ${compatibility}%\n\n`;
        result += `🔮 Ваш романтичный расклад:\n\n`;
        result += `1 год: ${reading.oneYear}\n\n`;
        result += `5 лет: ${reading.fiveYears}\n\n`;
        result += `10 лет: ${reading.tenYears}\n\n`;
        result += `💫 Создано с любовью LoveOracle AI`;
        
        return result;
    }

    getCompatibilityLevel(compatibility) {
        if (compatibility >= 0 && compatibility <= 30) return 'Низкая совместимость';
        if (compatibility >= 31 && compatibility <= 60) return 'Средняя совместимость';
        if (compatibility >= 61 && compatibility <= 85) return 'Высокая совместимость';
        if (compatibility >= 86 && compatibility <= 100) return 'Идеальная пара';
        return 'Средняя совместимость';
    }

    getLevelEmoji(level) {
        switch (level) {
            case 'Низкая совместимость': return '😅';
            case 'Средняя совместимость': return '🤝';
            case 'Высокая совместимость': return '💕';
            case 'Идеальная пара': return '💖';
            default: return '🤝';
        }
    }

    async generateSimpleCard(compatibility, reading) {
        return this.generateResultCard(null, null, compatibility, reading);
    }
}

module.exports = new SimpleImageGeneratorService(); 