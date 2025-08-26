const logger = require('../utils/logger');

class SimpleFaceAnalysisService {
    constructor() {
        this.isInitialized = true; // Всегда готов к работе
    }

    async initialize() {
        // Ничего не делаем, сервис всегда готов
        return true;
    }

    async analyzeFace(imageBuffer) {
        try {
            // Симуляция анализа лица
            // В реальном проекте здесь будет face-api.js
            
            // Генерируем случайные данные для демонстрации
            const descriptor = this.generateRandomDescriptor();
            const expressions = this.generateRandomExpressions();
            const dominantExpression = this.getDominantExpression(expressions);
            const faceFeatures = this.generateRandomFaceFeatures();

            return {
                descriptor,
                expressions,
                dominantExpression,
                faceFeatures,
                confidence: 0.8 + Math.random() * 0.2 // 80-100% уверенность
            };

        } catch (error) {
            logger.error('Ошибка анализа лица:', error);
            throw new Error('Лицо не обнаружено');
        }
    }

    generateRandomDescriptor() {
        // Генерируем случайный дескриптор лица (128 чисел)
        const descriptor = [];
        for (let i = 0; i < 128; i++) {
            descriptor.push(Math.random() * 2 - 1); // От -1 до 1
        }
        return descriptor;
    }

    generateRandomExpressions() {
        const emotions = ['neutral', 'happy', 'sad', 'angry', 'fearful', 'disgusted', 'surprised'];
        const expressions = {};
        
        emotions.forEach(emotion => {
            expressions[emotion] = Math.random();
        });
        
        // Нормализация
        const sum = Object.values(expressions).reduce((a, b) => a + b, 0);
        emotions.forEach(emotion => {
            expressions[emotion] = expressions[emotion] / sum;
        });
        
        return expressions;
    }

    getDominantExpression(expressions) {
        const emotions = Object.keys(expressions);
        let maxEmotion = emotions[0];
        let maxScore = expressions[maxEmotion];

        for (const emotion of emotions) {
            if (expressions[emotion] > maxScore) {
                maxScore = expressions[emotion];
                maxEmotion = emotion;
            }
        }

        return {
            emotion: maxEmotion,
            confidence: maxScore
        };
    }

    generateRandomFaceFeatures() {
        return {
            eyeDistance: 50 + Math.random() * 20,
            faceHeight: 100 + Math.random() * 30,
            ratio: 0.3 + Math.random() * 0.4
        };
    }

    calculateCompatibility(face1, face2) {
        try {
            // Косинусное сходство между дескрипторами лиц
            const similarity = this.cosineSimilarity(face1.descriptor, face2.descriptor);
            
            // Базовый процент совместимости
            let compatibility = similarity * 100;
            
            // Бонус за схожие эмоции
            const emotionBonus = this.calculateEmotionBonus(face1.dominantExpression, face2.dominantExpression);
            compatibility += emotionBonus;
            
            // Бонус за схожие черты лица
            const featureBonus = this.calculateFeatureBonus(face1.faceFeatures, face2.faceFeatures);
            compatibility += featureBonus;
            
            // Рандомизация для уникальности результатов
            const randomization = process.env.COMPATIBILITY_RANDOMIZATION || 5;
            const randomFactor = (Math.random() - 0.5) * 2 * randomization;
            compatibility += randomFactor;
            
            // Ограничение в пределах 0-100
            compatibility = Math.max(0, Math.min(100, compatibility));
            
            return Math.round(compatibility);
            
        } catch (error) {
            logger.error('Ошибка расчета совместимости:', error);
            return 50; // Среднее значение по умолчанию
        }
    }

    cosineSimilarity(vector1, vector2) {
        if (vector1.length !== vector2.length) {
            throw new Error('Векторы должны иметь одинаковую длину');
        }

        let dotProduct = 0;
        let norm1 = 0;
        let norm2 = 0;

        for (let i = 0; i < vector1.length; i++) {
            dotProduct += vector1[i] * vector2[i];
            norm1 += vector1[i] * vector1[i];
            norm2 += vector2[i] * vector2[i];
        }

        norm1 = Math.sqrt(norm1);
        norm2 = Math.sqrt(norm2);

        if (norm1 === 0 || norm2 === 0) {
            return 0;
        }

        return dotProduct / (norm1 * norm2);
    }

    calculateEmotionBonus(emotion1, emotion2) {
        // Бонус за схожие эмоции
        if (emotion1.emotion === emotion2.emotion) {
            return 5;
        }
        
        // Бонус за позитивные эмоции
        const positiveEmotions = ['happy', 'surprised'];
        const isPositive1 = positiveEmotions.includes(emotion1.emotion);
        const isPositive2 = positiveEmotions.includes(emotion2.emotion);
        
        if (isPositive1 && isPositive2) {
            return 3;
        }
        
        return 0;
    }

    calculateFeatureBonus(features1, features2) {
        // Бонус за схожие пропорции лица
        const ratioDiff = Math.abs(features1.ratio - features2.ratio);
        
        if (ratioDiff < 0.1) {
            return 2;
        } else if (ratioDiff < 0.2) {
            return 1;
        }
        
        return 0;
    }
}

module.exports = new SimpleFaceAnalysisService(); 