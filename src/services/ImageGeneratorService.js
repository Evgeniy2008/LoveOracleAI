const { createCanvas, loadImage, registerFont } = require('canvas');
const path = require('path');
const logger = require('../utils/logger');

class ImageGeneratorService {
    constructor() {
        this.width = parseInt(process.env.IMAGE_WIDTH) || 800;
        this.height = parseInt(process.env.IMAGE_HEIGHT) || 600;
        this.setupFonts();
    }

    setupFonts() {
        try {
            // Регистрация шрифтов (если есть)
            const fontPath = path.join(__dirname, '../../assets/fonts');
            registerFont(path.join(fontPath, 'Roboto-Regular.ttf'), { family: 'Roboto' });
            registerFont(path.join(fontPath, 'Roboto-Bold.ttf'), { family: 'Roboto-Bold' });
        } catch (error) {
            logger.warn('Шрифты не найдены, используются системные');
        }
    }

    async generateResultCard(photo1, photo2, compatibility, reading) {
        try {
            const canvas = createCanvas(this.width, this.height);
            const ctx = canvas.getContext('2d');

            // Создание градиентного фона
            this.createGradientBackground(ctx);

            // Добавление декоративных элементов
            this.addDecorations(ctx);

            // Размещение фотографий
            await this.addPhotos(ctx, photo1, photo2);

            // Добавление процента совместимости
            this.addCompatibilityScore(ctx, compatibility);

            // Добавление текста расклада
            this.addReadingText(ctx, reading);

            // Добавление водяного знака
            this.addWatermark(ctx);

            return canvas.toBuffer('image/jpeg', { quality: 0.9 });

        } catch (error) {
            logger.error('Ошибка генерации карточки:', error);
            throw error;
        }
    }

    createGradientBackground(ctx) {
        // Создание романтичного градиента
        const gradient = ctx.createLinearGradient(0, 0, this.width, this.height);
        
        // Выбор цветов в зависимости от совместимости
        gradient.addColorStop(0, '#FF6B9D');
        gradient.addColorStop(0.5, '#C44569');
        gradient.addColorStop(1, '#8B5FBF');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, this.width, this.height);
    }

    addDecorations(ctx) {
        // Добавление звездочек и сердечек
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.font = '20px Arial';
        
        for (let i = 0; i < 10; i++) {
            const x = Math.random() * this.width;
            const y = Math.random() * this.height;
            const symbol = Math.random() > 0.5 ? '⭐' : '💖';
            
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(Math.random() * Math.PI * 2);
            ctx.fillText(symbol, 0, 0);
            ctx.restore();
        }
    }

    async addPhotos(ctx, photo1, photo2) {
        try {
            // Загрузка изображений
            const img1 = await loadImage(photo1);
            const img2 = await loadImage(photo2);

            // Размеры для фотографий
            const photoSize = 120;
            const photoY = 80;
            const spacing = 40;

            // Центрирование фотографий
            const totalWidth = photoSize * 2 + spacing;
            const startX = (this.width - totalWidth) / 2;

            // Рисование рамок для фотографий
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.lineWidth = 3;
            ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
            ctx.shadowBlur = 10;

            // Первое фото
            ctx.strokeRect(startX - 5, photoY - 5, photoSize + 10, photoSize + 10);
            ctx.drawImage(img1, startX, photoY, photoSize, photoSize);

            // Второе фото
            ctx.strokeRect(startX + photoSize + spacing - 5, photoY - 5, photoSize + 10, photoSize + 10);
            ctx.drawImage(img2, startX + photoSize + spacing, photoY, photoSize, photoSize);

            // Сброс теней
            ctx.shadowBlur = 0;

        } catch (error) {
            logger.error('Ошибка добавления фотографий:', error);
            // Рисуем заглушки если фотографии не загрузились
            this.drawPhotoPlaceholders(ctx);
        }
    }

    drawPhotoPlaceholders(ctx) {
        const photoSize = 120;
        const photoY = 80;
        const spacing = 40;
        const totalWidth = photoSize * 2 + spacing;
        const startX = (this.width - totalWidth) / 2;

        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.lineWidth = 3;

        // Заглушки для фотографий
        ctx.fillRect(startX, photoY, photoSize, photoSize);
        ctx.strokeRect(startX, photoY, photoSize, photoSize);
        
        ctx.fillRect(startX + photoSize + spacing, photoY, photoSize, photoSize);
        ctx.strokeRect(startX + photoSize + spacing, photoY, photoSize, photoSize);

        // Иконки
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.font = '40px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('👤', startX + photoSize / 2, photoY + photoSize / 2 + 15);
        ctx.fillText('👤', startX + photoSize + spacing + photoSize / 2, photoY + photoSize / 2 + 15);
    }

    addCompatibilityScore(ctx, compatibility) {
        const scoreY = 250;
        
        // Фон для процента
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        ctx.shadowBlur = 10;
        
        const scoreWidth = 200;
        const scoreHeight = 60;
        const scoreX = (this.width - scoreWidth) / 2;
        
        ctx.fillRect(scoreX, scoreY, scoreWidth, scoreHeight);
        ctx.shadowBlur = 0;

        // Процент совместимости
        ctx.fillStyle = this.getCompatibilityColor(compatibility);
        ctx.font = 'bold 36px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`${compatibility}%`, this.width / 2, scoreY + 40);

        // Текст "Совместимость"
        ctx.fillStyle = '#333';
        ctx.font = '16px Arial';
        ctx.fillText('Совместимость', this.width / 2, scoreY + 55);
    }

    getCompatibilityColor(compatibility) {
        if (compatibility >= 80) return '#FF1493'; // Глубокий розовый
        if (compatibility >= 60) return '#FF69B4'; // Розовый
        if (compatibility >= 40) return '#FFB6C1'; // Светло-розовый
        return '#DDA0DD'; // Светло-фиолетовый
    }

    addReadingText(ctx, reading) {
        const textY = 350;
        const lineHeight = 25;
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.font = '14px Arial';
        ctx.textAlign = 'left';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 3;

        // Заголовок
        ctx.font = 'bold 18px Arial';
        ctx.fillText('🔮 Ваш романтичный расклад:', 50, textY);

        // Текст расклада
        ctx.font = '14px Arial';
        ctx.fillText(`1 год: ${reading.oneYear}`, 50, textY + lineHeight);
        ctx.fillText(`5 лет: ${reading.fiveYears}`, 50, textY + lineHeight * 2);
        ctx.fillText(`10 лет: ${reading.tenYears}`, 50, textY + lineHeight * 3);

        ctx.shadowBlur = 0;
    }

    addWatermark(ctx) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('@LoveOracleAI', this.width / 2, this.height - 20);
    }

    async generateSimpleCard(compatibility, reading) {
        try {
            const canvas = createCanvas(this.width, this.height);
            const ctx = canvas.getContext('2d');

            // Простой градиентный фон
            const gradient = ctx.createLinearGradient(0, 0, this.width, this.height);
            gradient.addColorStop(0, '#FF6B9D');
            gradient.addColorStop(1, '#8B5FBF');
            
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, this.width, this.height);

            // Добавление декоративных элементов
            this.addDecorations(ctx);

            // Процент совместимости
            this.addCompatibilityScore(ctx, compatibility);

            // Текст расклада
            this.addReadingText(ctx, reading);

            // Водяной знак
            this.addWatermark(ctx);

            return canvas.toBuffer('image/jpeg', { quality: 0.9 });

        } catch (error) {
            logger.error('Ошибка генерации простой карточки:', error);
            throw error;
        }
    }
}

module.exports = new ImageGeneratorService(); 