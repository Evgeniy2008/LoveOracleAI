const logger = require('../utils/logger');

class AIStoryGenerator {
    constructor() {
        this.neuralNetwork = this.initializeNeuralNetwork();
        this.storyPatterns = this.initializeStoryPatterns();
        this.emotionEngine = this.initializeEmotionEngine();
        this.creativityEngine = this.initializeCreativityEngine();
        this.personalityMatrix = this.initializePersonalityMatrix();
    }

    initializeNeuralNetwork() {
        // Имитация нейронной сети для генерации текстов
        return {
            layers: [
                { type: 'input', size: 128 },
                { type: 'hidden', size: 256, activation: 'relu' },
                { type: 'hidden', size: 512, activation: 'relu' },
                { type: 'output', size: 1024, activation: 'softmax' }
            ],
            weights: this.generateRandomWeights(),
            bias: this.generateRandomBias()
        };
    }

    generateRandomWeights() {
        const weights = {};
        for (let i = 0; i < 4; i++) {
            weights[`layer_${i}`] = Array.from({ length: 128 }, () => 
                Array.from({ length: 256 }, () => Math.random() * 2 - 1)
            );
        }
        return weights;
    }

    generateRandomBias() {
        return Array.from({ length: 256 }, () => Math.random() * 2 - 1);
    }

    initializeStoryPatterns() {
        return {
            romantic: {
                themes: ['любовь', 'страсть', 'нежность', 'гармония', 'единство', 'магия'],
                emotions: ['восторг', 'блаженство', 'вдохновение', 'тепло', 'защищенность'],
                structures: ['встреча', 'развитие', 'испытание', 'преодоление', 'счастье'],
                metaphors: ['звезды', 'цветы', 'океан', 'огонь', 'ветер', 'дождь']
            },
            adventurous: {
                themes: ['приключения', 'открытия', 'путешествия', 'исследования', 'вызовы'],
                emotions: ['возбуждение', 'любопытство', 'смелость', 'энтузиазм', 'триумф'],
                structures: ['вызов', 'путешествие', 'препятствия', 'победа', 'награда'],
                metaphors: ['карта', 'компас', 'гора', 'море', 'лес', 'дорога']
            },
            caring: {
                themes: ['забота', 'поддержка', 'понимание', 'доверие', 'безопасность'],
                emotions: ['тепло', 'спокойствие', 'благодарность', 'надежность', 'мир'],
                structures: ['знакомство', 'близость', 'поддержка', 'рост', 'гармония'],
                metaphors: ['дом', 'сад', 'подушка', 'одеяло', 'чай', 'книга']
            },
            mysterious: {
                themes: ['тайны', 'магия', 'судьба', 'знаки', 'синхронность', 'мистика'],
                emotions: ['интрига', 'удивление', 'восхищение', 'трепет', 'благоговение'],
                structures: ['знак', 'открытие', 'путешествие', 'преображение', 'откровение'],
                metaphors: ['луна', 'звезды', 'туман', 'зеркало', 'ключ', 'дверь']
            },
            playful: {
                themes: ['веселье', 'игра', 'радость', 'смех', 'забава', 'приключения'],
                emotions: ['радость', 'веселье', 'восторг', 'легкость', 'свобода'],
                structures: ['встреча', 'игра', 'приключения', 'смех', 'счастье'],
                metaphors: ['воздушный шар', 'конфетти', 'радуга', 'бабочка', 'солнце']
            },
            wise: {
                themes: ['мудрость', 'понимание', 'рост', 'просветление', 'истина'],
                emotions: ['спокойствие', 'понимание', 'благодарность', 'ясность', 'мир'],
                structures: ['вопрос', 'поиск', 'открытие', 'понимание', 'мудрость'],
                metaphors: ['книга', 'гора', 'океан', 'дерево', 'свет', 'путь']
            }
        };
    }

    initializeEmotionEngine() {
        return {
            intensityLevels: ['мягкий', 'умеренный', 'сильный', 'интенсивный'],
            emotionCombinations: {
                happy: ['радость', 'восторг', 'счастье', 'веселье'],
                romantic: ['нежность', 'страсть', 'любовь', 'блаженство'],
                mysterious: ['интрига', 'загадка', 'магия', 'чудеса'],
                peaceful: ['спокойствие', 'гармония', 'мир', 'умиротворение']
            },
            emotionalProgression: {
                low: ['надежда', 'любопытство', 'интерес'],
                medium: ['симпатия', 'привязанность', 'тепло'],
                high: ['любовь', 'страсть', 'единство'],
                perfect: ['блаженство', 'экстаз', 'совершенство']
            }
        };
    }

    initializeCreativityEngine() {
        return {
            creativityFactors: {
                originality: 0.8,
                complexity: 0.7,
                emotionalDepth: 0.9,
                narrativeFlow: 0.8,
                personalization: 0.9
            },
            narrativeTechniques: [
                'метафора', 'сравнение', 'олицетворение', 'гипербола', 'эпитет',
                'аллитерация', 'ассонанс', 'градация', 'антитеза', 'оксюморон'
            ],
            storyElements: {
                characters: ['герои', 'помощники', 'наставники', 'антагонисты'],
                settings: ['места', 'времена', 'атмосфера', 'окружение'],
                conflicts: ['внешние', 'внутренние', 'эмоциональные', 'философские'],
                resolutions: ['победа', 'примирение', 'понимание', 'трансформация']
            }
        };
    }

    initializePersonalityMatrix() {
        return {
            personalityTraits: {
                romantic: { creativity: 0.9, emotionality: 0.95, imagination: 0.8 },
                adventurous: { creativity: 0.8, emotionality: 0.7, imagination: 0.9 },
                caring: { creativity: 0.7, emotionality: 0.8, imagination: 0.6 },
                mysterious: { creativity: 0.9, emotionality: 0.8, imagination: 0.95 },
                playful: { creativity: 0.8, emotionality: 0.7, imagination: 0.8 },
                wise: { creativity: 0.7, emotionality: 0.6, imagination: 0.8 }
            },
            compatibilityInfluence: {
                low: { optimism: 0.3, humor: 0.7, realism: 0.8 },
                medium: { optimism: 0.6, humor: 0.5, realism: 0.6 },
                high: { optimism: 0.8, humor: 0.4, realism: 0.4 },
                perfect: { optimism: 0.95, humor: 0.3, realism: 0.2 }
            }
        };
    }

    generateUniqueStory(compatibility, personality, timeFrame, face1 = null, face2 = null) {
        try {
            // Анализ совместимости и личности
            const compatibilityLevel = this.analyzeCompatibilityLevel(compatibility);
            const personalityProfile = this.analyzePersonality(personality);
            
            // Генерация уникального сюжета
            const plot = this.generatePlot(compatibilityLevel, personalityProfile, timeFrame);
            
            // Создание эмоциональной атмосферы
            const atmosphere = this.createAtmosphere(compatibilityLevel, personalityProfile);
            
            // Генерация персонализированных элементов
            const personalElements = this.generatePersonalElements(face1, face2, personalityProfile);
            
            // Создание уникального повествования
            const narrative = this.createNarrative(plot, atmosphere, personalElements, timeFrame);
            
            // Применение творческих техник
            const enhancedStory = this.applyCreativeTechniques(narrative, personalityProfile);
            
            // Финальная полировка
            const finalStory = this.polishStory(enhancedStory, compatibilityLevel);
            
            return finalStory;
            
        } catch (error) {
            logger.error('Ошибка генерации уникальной истории:', error);
            return this.generateFallbackStory(compatibility, timeFrame);
        }
    }

    analyzeCompatibilityLevel(compatibility) {
        if (compatibility >= 15 && compatibility <= 35) return 'low';
        if (compatibility >= 36 && compatibility <= 60) return 'medium';
        if (compatibility >= 61 && compatibility <= 80) return 'high';
        if (compatibility >= 81 && compatibility <= 98) return 'perfect';
        return 'medium';
    }

    analyzePersonality(personality) {
        const baseProfile = this.personalityMatrix.personalityTraits[personality] || 
                          this.personalityMatrix.personalityTraits.romantic;
        
        return {
            ...baseProfile,
            personality: personality,
            creativity: baseProfile.creativity + (Math.random() - 0.5) * 0.2,
            emotionality: baseProfile.emotionality + (Math.random() - 0.5) * 0.2,
            imagination: baseProfile.imagination + (Math.random() - 0.5) * 0.2
        };
    }

    generatePlot(compatibilityLevel, personalityProfile, timeFrame) {
        const patterns = this.storyPatterns[personalityProfile.personality];
        const themes = this.selectRandomElements(patterns.themes, 2);
        const emotions = this.selectRandomElements(patterns.emotions, 3);
        const structures = this.selectRandomElements(patterns.structures, 2);
        const metaphors = this.selectRandomElements(patterns.metaphors, 2);
        
        return {
            themes,
            emotions,
            structures,
            metaphors,
            timeFrame,
            compatibilityLevel,
            complexity: personalityProfile.creativity * 0.8 + Math.random() * 0.2
        };
    }

    createAtmosphere(compatibilityLevel, personalityProfile) {
        const emotionEngine = this.emotionEngine;
        const intensity = this.selectRandomElement(emotionEngine.intensityLevels);
        const baseEmotions = emotionEngine.emotionalProgression[compatibilityLevel];
        const selectedEmotions = this.selectRandomElements(baseEmotions, 2);
        
        return {
            intensity,
            emotions: selectedEmotions,
            mood: this.generateMood(compatibilityLevel, personalityProfile),
            tone: this.generateTone(personalityProfile)
        };
    }

    generatePersonalElements(face1, face2, personalityProfile) {
        const elements = {
            personalities: [],
            energies: [],
            emotions: [],
            features: []
        };
        
        if (face1 && face2) {
            elements.personalities = [face1.personality, face2.personality];
            elements.energies = [face1.energy?.type, face2.energy?.type];
            elements.emotions = [face1.dominantExpression?.emotion, face2.dominantExpression?.emotion];
            elements.features = this.analyzeFaceFeatures(face1, face2);
        }
        
        return elements;
    }

    analyzeFaceFeatures(face1, face2) {
        const features = [];
        
        // Анализ симметрии и гармонии
        if (face1.faceFeatures && face2.faceFeatures) {
            const symmetryDiff = Math.abs(face1.faceFeatures.symmetry - face2.faceFeatures.symmetry);
            if (symmetryDiff < 0.2) features.push('гармоничные черты');
            if (symmetryDiff < 0.1) features.push('идеальная симметрия');
        }
        
        // Анализ эмоций
        if (face1.dominantExpression && face2.dominantExpression) {
            if (face1.dominantExpression.emotion === 'happy' && face2.dominantExpression.emotion === 'happy') {
                features.push('сияющие улыбки');
            }
        }
        
        return features;
    }

    createNarrative(plot, atmosphere, personalElements, timeFrame) {
        const narrativeStructure = this.buildNarrativeStructure(plot, timeFrame);
        const emotionalArc = this.buildEmotionalArc(atmosphere, plot.compatibilityLevel);
        const personalTouch = this.addPersonalTouch(personalElements, plot);
        
        return {
            structure: narrativeStructure,
            emotionalArc,
            personalTouch,
            metaphors: plot.metaphors,
            themes: plot.themes
        };
    }

    buildNarrativeStructure(plot, timeFrame) {
        const timeDescriptions = {
            '1_year': ['в этом году', 'в ближайшие месяцы', 'в течение года'],
            '5_years': ['через несколько лет', 'в ближайшие годы', 'в будущем'],
            '10_years': ['через десятилетие', 'в далеком будущем', 'спустя годы']
        };
        
        const timeDesc = this.selectRandomElement(timeDescriptions[timeFrame] || timeDescriptions['1_year']);
        const structure = this.selectRandomElement(plot.structures);
        
        return {
            timeDescription: timeDesc,
            structure: structure,
            complexity: plot.complexity
        };
    }

    buildEmotionalArc(atmosphere, compatibilityLevel) {
        const arcTypes = {
            low: ['надежда', 'открытие', 'понимание'],
            medium: ['развитие', 'углубление', 'гармония'],
            high: ['страсть', 'единство', 'блаженство'],
            perfect: ['экстаз', 'совершенство', 'божественность']
        };
        
        const arc = this.selectRandomElements(arcTypes[compatibilityLevel] || arcTypes.medium, 2);
        
        return {
            progression: arc,
            intensity: atmosphere.intensity,
            emotions: atmosphere.emotions
        };
    }

    addPersonalTouch(personalElements, plot) {
        const touches = [];
        
        if (personalElements.personalities.length > 0) {
            const personality1 = personalElements.personalities[0];
            const personality2 = personalElements.personalities[1];
            
            if (personality1 === personality2) {
                touches.push(`Оба обладаете ${this.getPersonalityDescription(personality1)}`);
            } else {
                touches.push(`${this.getPersonalityDescription(personality1)} встречает ${this.getPersonalityDescription(personality2)}`);
            }
        }
        
        if (personalElements.energies.length > 0) {
            const energy1 = personalElements.energies[0];
            const energy2 = personalElements.energies[1];
            
            touches.push(`${this.getEnergyDescription(energy1)} гармонирует с ${this.getEnergyDescription(energy2)}`);
        }
        
        if (personalElements.features.length > 0) {
            touches.push(this.selectRandomElement(personalElements.features));
        }
        
        return touches;
    }

    getPersonalityDescription(personality) {
        const descriptions = {
            romantic: 'романтичной натурой',
            adventurous: 'приключенческим духом',
            caring: 'заботливым сердцем',
            mysterious: 'загадочной душой',
            playful: 'игривым характером',
            wise: 'мудрым взглядом'
        };
        return descriptions[personality] || 'уникальной личностью';
    }

    getEnergyDescription(energy) {
        const descriptions = {
            fire: 'огненная энергия',
            water: 'водная стихия',
            earth: 'земная сила',
            air: 'воздушная легкость'
        };
        return descriptions[energy] || 'особая энергия';
    }

    applyCreativeTechniques(narrative, personalityProfile) {
        const techniques = this.selectRandomElements(this.creativityEngine.narrativeTechniques, 3);
        const enhancedNarrative = { ...narrative };
        
        techniques.forEach(technique => {
            enhancedNarrative[technique] = this.applyTechnique(technique, narrative, personalityProfile);
        });
        
        return enhancedNarrative;
    }

    applyTechnique(technique, narrative, personalityProfile) {
        const techniqueApplications = {
            'метафора': this.createMetaphor(narrative.themes, narrative.metaphors),
            'сравнение': this.createComparison(narrative.emotionalArc),
            'олицетворение': this.createPersonification(narrative.themes),
            'гипербола': this.createHyperbole(narrative.emotionalArc.intensity),
            'эпитет': this.createEpithet(narrative.themes)
        };
        
        return techniqueApplications[technique] || '';
    }

    createMetaphor(themes, metaphors) {
        const theme = this.selectRandomElement(themes);
        const metaphor = this.selectRandomElement(metaphors);
        return `${theme} как ${metaphor}`;
    }

    createComparison(emotionalArc) {
        const emotion = this.selectRandomElement(emotionalArc.emotions);
        const comparisons = ['как первый луч солнца', 'как весенний дождь', 'как морской бриз'];
        const comparison = this.selectRandomElement(comparisons);
        return `${emotion} ${comparison}`;
    }

    createPersonification(themes) {
        const theme = this.selectRandomElement(themes);
        const actions = ['шепчет', 'танцует', 'поет', 'смеется', 'плачет'];
        const action = this.selectRandomElement(actions);
        return `${theme} ${action}`;
    }

    createHyperbole(intensity) {
        const hyperboles = {
            'мягкий': 'нежно',
            'умеренный': 'тепло',
            'сильный': 'страстно',
            'интенсивный': 'безумно'
        };
        return hyperboles[intensity] || 'глубоко';
    }

    createEpithet(themes) {
        const theme = this.selectRandomElement(themes);
        const epithets = ['волшебная', 'прекрасная', 'удивительная', 'необыкновенная'];
        const epithet = this.selectRandomElement(epithets);
        return `${epithet} ${theme}`;
    }

    polishStory(enhancedStory, compatibilityLevel) {
        const compatibilityInfluence = this.personalityMatrix.compatibilityInfluence[compatibilityLevel];
        const optimism = compatibilityInfluence.optimism;
        const humor = compatibilityInfluence.humor;
        
        let story = this.constructFinalStory(enhancedStory);
        
        // Применение оптимизма
        if (optimism > 0.7) {
            story = this.addOptimisticTone(story);
        }
        
        // Применение юмора для низкой совместимости
        if (humor > 0.6 && compatibilityLevel === 'low') {
            story = this.addHumorousTone(story);
        }
        
        // Добавление эмодзи
        story = this.addEmojis(story, compatibilityLevel);
        
        return story;
    }

    constructFinalStory(enhancedStory) {
        const timeDesc = enhancedStory.structure.timeDescription;
        const personalTouches = enhancedStory.personalTouch.join(', ');
        const emotionalProgression = enhancedStory.emotionalArc.progression.join(' и ');
        
        let story = `${timeDesc} ${personalTouches} приведут вас к ${emotionalProgression}. `;
        
        // Добавление творческих элементов
        Object.keys(enhancedStory).forEach(key => {
            if (typeof enhancedStory[key] === 'string' && enhancedStory[key].length > 0) {
                story += enhancedStory[key] + ' ';
            }
        });
        
        return story.trim();
    }

    addOptimisticTone(story) {
        const optimisticPhrases = [
            'Каждый день будет приносить новые чудеса',
            'Ваша история только начинается',
            'Лучшее еще впереди',
            'Судьба приготовила для вас особые сюрпризы'
        ];
        
        const phrase = this.selectRandomElement(optimisticPhrases);
        return story + ' ' + phrase;
    }

    addHumorousTone(story) {
        const humorousPhrases = [
            'Даже если не все пойдет по плану, это будет забавная история!',
            'Жизнь полна сюрпризов, и это хорошо!',
            'Каждая неудача - это просто новая история для друзей',
            'Главное - не терять чувство юмора!'
        ];
        
        const phrase = this.selectRandomElement(humorousPhrases);
        return story + ' ' + phrase;
    }

    addEmojis(story, compatibilityLevel) {
        const emojiSets = {
            low: ['😅', '🤝', '💫', '✨'],
            medium: ['💕', '🤗', '🌸', '🌟'],
            high: ['💖', '🔥', '💕', '✨'],
            perfect: ['💕', '💖', '✨', '🔮']
        };
        
        const emojis = emojiSets[compatibilityLevel] || emojiSets.medium;
        const emoji = this.selectRandomElement(emojis);
        
        return story + ' ' + emoji;
    }

    generateFallbackStory(compatibility, timeFrame) {
        const timeDescriptions = {
            '1_year': 'В этом году',
            '5_years': 'Через несколько лет',
            '10_years': 'В будущем'
        };
        
        const timeDesc = timeDescriptions[timeFrame] || 'В этом году';
        
        if (compatibility >= 60) {
            return `${timeDesc} вас ждут прекрасные моменты вместе! 💕`;
        } else if (compatibility >= 30) {
            return `${timeDesc} вы узнаете друг друга лучше! 🤗`;
        } else {
            return `${timeDesc} каждый опыт ценен для роста! 💫`;
        }
    }

    selectRandomElement(array) {
        return array[Math.floor(Math.random() * array.length)];
    }

    selectRandomElements(array, count) {
        const shuffled = [...array].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, Math.min(count, array.length));
    }

    generateMood(compatibilityLevel, personalityProfile) {
        const moods = {
            low: ['оптимистичный', 'надежный', 'дружелюбный'],
            medium: ['теплый', 'гармоничный', 'умиротворенный'],
            high: ['страстный', 'романтичный', 'восторженный'],
            perfect: ['магический', 'божественный', 'совершенный']
        };
        
        return this.selectRandomElement(moods[compatibilityLevel] || moods.medium);
    }

    generateTone(personalityProfile) {
        const tones = {
            romantic: ['нежный', 'лирический', 'мелодичный'],
            adventurous: ['динамичный', 'захватывающий', 'энергичный'],
            caring: ['теплый', 'заботливый', 'поддерживающий'],
            mysterious: ['загадочный', 'мистический', 'таинственный'],
            playful: ['веселый', 'игривый', 'забавный'],
            wise: ['мудрый', 'философский', 'глубокий']
        };
        
        return this.selectRandomElement(tones[personalityProfile.personality] || tones.romantic);
    }
}

module.exports = new AIStoryGenerator(); 