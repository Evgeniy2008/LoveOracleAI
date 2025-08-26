const axios = require('axios');
const logger = require('../utils/logger');

class ExternalAIService {
    constructor() {
        this.providers = {
            openai: {
                name: 'OpenAI GPT-4',
                baseURL: 'https://api.openai.com/v1',
                headers: {
                    'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            },
            claude: {
                name: 'Claude AI',
                baseURL: 'https://api.anthropic.com/v1',
                headers: {
                    'x-api-key': process.env.CLAUDE_API_KEY,
                    'Content-Type': 'application/json',
                    'anthropic-version': '2023-06-01'
                }
            },
            gemini: {
                name: 'Google Gemini',
                baseURL: 'https://generativelanguage.googleapis.com/v1beta',
                headers: {
                    'Content-Type': 'application/json',
                    'X-goog-api-key': process.env.GEMINI_API_KEY
                }
            },
            yandex: {
                name: 'Yandex GPT',
                baseURL: 'https://llm.api.cloud.yandex.net/foundationModels/v1',
                headers: {
                    'Authorization': `Api-Key ${process.env.YANDEX_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        };
        
        this.activeProvider = process.env.AI_PROVIDER || 'openai';
    }

    async generateLoveStory(compatibility, personality, timeFrame, face1 = null, face2 = null) {
        try {
            const prompt = this.buildPrompt(compatibility, personality, timeFrame, face1, face2);
            
            switch (this.activeProvider) {
                case 'openai':
                    return await this.callOpenAI(prompt);
                case 'claude':
                    return await this.callClaude(prompt);
                case 'gemini':
                    return await this.callGemini(prompt);
                case 'yandex':
                    return await this.callYandex(prompt);
                default:
                    throw new Error(`Неизвестный провайдер ИИ: ${this.activeProvider}`);
            }
        } catch (error) {
            logger.error('Ошибка генерации через внешний ИИ:', error);
            return null; // Возвращаем null для fallback на локальный ИИ
        }
    }

    buildPrompt(compatibility, personality, timeFrame, face1, face2) {
        const timeFrameText = {
            '1_year': '1 год',
            '5_years': '5 лет', 
            '10_years': '10 лет'
        };

        const personalityText = {
            'romantic': 'романтичная',
            'adventurous': 'приключенческая',
            'caring': 'заботливая',
            'mysterious': 'мистическая',
            'playful': 'игривая',
            'wise': 'мудрая'
        };

        const compatibilityLevel = this.getCompatibilityLevel(compatibility);
        
        let faceInfo = '';
        if (face1 && face2) {
            faceInfo = `
Данные о лицах:
- Первое лицо: ${face1.personality || 'неизвестно'}, энергия: ${face1.energy?.type || 'неизвестно'}
- Второе лицо: ${face2.personality || 'неизвестно'}, энергия: ${face2.energy?.type || 'неизвестно'}
`;
        }

        return `Ты - профессиональный ИИ-оракул любви LoveOracle AI. Создай уникальное, персонализированное предсказание для пары.

Параметры:
- Совместимость: ${compatibility}% (${compatibilityLevel})
- Личность: ${personalityText[personality] || personality}
- Период: ${timeFrameText[timeFrame] || timeFrame}
${faceInfo}

Требования к тексту:
1. Стиль: романтичный, мистический, образный
2. Длина: 2-3 предложения
3. Язык: только русский
4. Тон: адаптированный под уровень совместимости
5. Элементы: метафоры, сравнения, эмодзи
6. Уникальность: каждый раз новое предсказание

Уровни совместимости:
- 15-35%: ироничный, с юмором
- 36-60%: дружеский, оптимистичный  
- 61-85%: романтичный, страстный
- 86-100%: судьбоносный, магический

Создай предсказание:`;
    }

    getCompatibilityLevel(compatibility) {
        if (compatibility >= 15 && compatibility <= 35) return 'низкая';
        if (compatibility >= 36 && compatibility <= 60) return 'средняя';
        if (compatibility >= 61 && compatibility <= 85) return 'высокая';
        if (compatibility >= 86 && compatibility <= 100) return 'идеальная';
        return 'неизвестная';
    }

    async callOpenAI(prompt) {
        try {
            const response = await axios.post(
                `${this.providers.openai.baseURL}/chat/completions`,
                {
                    model: 'gpt-4',
                    messages: [
                        {
                            role: 'system',
                            content: 'Ты - профессиональный ИИ-оракул любви. Создавай уникальные, романтичные предсказания на русском языке.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    max_tokens: 300,
                    temperature: 0.8,
                    presence_penalty: 0.1,
                    frequency_penalty: 0.1
                },
                { headers: this.providers.openai.headers }
            );

            return response.data.choices[0].message.content.trim();
        } catch (error) {
            logger.error('Ошибка OpenAI API:', error.response?.data || error.message);
            return null;
        }
    }

    async callClaude(prompt) {
        try {
            const response = await axios.post(
                `${this.providers.claude.baseURL}/messages`,
                {
                    model: 'claude-3-sonnet-20240229',
                    max_tokens: 300,
                    messages: [
                        {
                            role: 'user',
                            content: prompt
                        }
                    ]
                },
                { headers: this.providers.claude.headers }
            );

            return response.data.content[0].text.trim();
        } catch (error) {
            logger.error('Ошибка Claude API:', error.response?.data || error.message);
            return null;
        }
    }

    async callGemini(prompt) {
        try {
            const response = await axios.post(
                `${this.providers.gemini.baseURL}/models/gemini-2.0-flash:generateContent`,
                {
                    contents: [
                        {
                            parts: [
                                {
                                    text: prompt
                                }
                            ]
                        }
                    ]
                },
                { headers: this.providers.gemini.headers }
            );

            return response.data.candidates[0].content.parts[0].text.trim();
        } catch (error) {
            logger.error('Ошибка Gemini API:', error.response?.data || error.message);
            return null;
        }
    }

    async callYandex(prompt) {
        try {
            const response = await axios.post(
                `${this.providers.yandex.baseURL}/completion`,
                {
                    modelUri: 'gpt://b1g8c7mokhqkqjqjqjqj/yandexgpt-lite',
                    completionOptions: {
                        temperature: 0.8,
                        maxTokens: 300
                    },
                    messages: [
                        {
                            role: 'user',
                            text: prompt
                        }
                    ]
                },
                { headers: this.providers.yandex.headers }
            );

            return response.data.result.alternatives[0].message.text.trim();
        } catch (error) {
            logger.error('Ошибка Yandex API:', error.response?.data || error.message);
            return null;
        }
    }

    // Метод для проверки доступности провайдера
    async testProvider(provider = null) {
        const testProvider = provider || this.activeProvider;
        
        try {
            const testPrompt = 'Создай короткое романтичное предсказание на русском языке.';
            
            switch (testProvider) {
                case 'openai':
                    return await this.callOpenAI(testPrompt);
                case 'claude':
                    return await this.callClaude(testPrompt);
                case 'gemini':
                    return await this.callGemini(testPrompt);
                case 'yandex':
                    return await this.callYandex(testPrompt);
                default:
                    return false;
            }
        } catch (error) {
            logger.error(`Ошибка тестирования провайдера ${testProvider}:`, error);
            return false;
        }
    }

    // Метод для получения информации о провайдерах
    getProvidersInfo() {
        return Object.keys(this.providers).map(key => ({
            key,
            name: this.providers[key].name,
            active: key === this.activeProvider,
            hasKey: !!process.env[`${key.toUpperCase()}_API_KEY`]
        }));
    }
}

module.exports = new ExternalAIService(); 