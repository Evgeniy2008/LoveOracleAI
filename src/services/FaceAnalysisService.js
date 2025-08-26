const faceapi = require('face-api.js');
const canvas = require('canvas');
const logger = require('../utils/logger');

// Настройка canvas для face-api.js
const { Canvas, Image, ImageData } = canvas;
faceapi.env.monkeyPatch({ Canvas, Image, ImageData });

class FaceAnalysisService {
    constructor() {
        this.isInitialized = false;
        this.modelsPath = './models'; // Путь к моделям face-api.js
    }

    async initialize() {
        if (this.isInitialized) return;

        try {
            logger.info('Инициализация моделей face-api.js...');
            
            // Загрузка моделей (в продакшене нужно будет скачать модели)
            await faceapi.nets.tinyFaceDetector.loadFromUri(this.modelsPath);
            await faceapi.nets.faceLandmark68Net.loadFromUri(this.modelsPath);
            await faceapi.nets.faceRecognitionNet.loadFromUri(this.modelsPath);
            await faceapi.nets.faceExpressionNet.loadFromUri(this.modelsPath);
            
            this.isInitialized = true;
            logger.info('Модели face-api.js успешно загружены');
        } catch (error) {
            logger.error('Ошибка инициализации моделей face-api.js:', error);
            throw new Error('Не удалось инициализировать анализ лиц');
        }
    }

    async analyzeFace(imageBuffer) {
        if (!this.isInitialized) {
            await this.initialize();
        }

        try {
            // Создание изображения из буфера
            const img = new Image();
            img.src = imageBuffer;

            // Обнаружение лиц
            const detections = await faceapi.detectAllFaces(img, {
                inputSize: 224,
                scoreThreshold: 0.5
            }).withFaceLandmarks().withFaceExpressions();

            if (detections.length === 0) {
                throw new Error('Лицо не обнаружено');
            }

            if (detections.length > 1) {
                logger.warn('Обнаружено несколько лиц, используется первое');
            }

            const face = detections[0];
            
            // Извлечение дескриптора лица
            const descriptor = await faceapi.computeFaceDescriptor(img);
            
            // Анализ эмоций
            const expressions = face.expressions;
            const dominantExpression = this.getDominantExpression(expressions);
            
            // Анализ черт лица
            const landmarks = face.landmarks;
            const faceFeatures = this.analyzeFaceFeatures(landmarks);

            return {
                descriptor: Array.from(descriptor),
                expressions,
                dominantExpression,
                faceFeatures,
                confidence: face.detection.score
            };

        } catch (error) {
            logger.error('Ошибка анализа лица:', error);
            throw error;
        }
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

    analyzeFaceFeatures(landmarks) {
        // Простой анализ пропорций лица
        const points = landmarks.positions;
        
        // Расстояние между глазами
        const leftEye = points[36];
        const rightEye = points[45];
        const eyeDistance = Math.sqrt(
            Math.pow(rightEye.x - leftEye.x, 2) + 
            Math.pow(rightEye.y - leftEye.y, 2)
        );

        // Высота лица
        const chin = points[8];
        const nose = points[30];
        const faceHeight = Math.sqrt(
            Math.pow(chin.x - nose.x, 2) + 
            Math.pow(chin.y - nose.y, 2)
        );

        return {
            eyeDistance,
            faceHeight,
            ratio: eyeDistance / faceHeight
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

module.exports = new FaceAnalysisService(); 