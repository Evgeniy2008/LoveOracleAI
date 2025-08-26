const FaceAnalysisService = require('../services/AIFaceAnalysisService');
const ReadingService = require('../services/AIReadingService');
const ImageGeneratorService = require('../services/SimpleImageGeneratorService');
const ZodiacAIService = require('../services/ZodiacAIService');
const PredictionAIService = require('../services/PredictionAIService');
const DescriptionAnalysisService = require('../services/DescriptionAnalysisService');
const NavigationService = require('../data/navigation');
const { 
    welcomeText, 
    aboutText, 
    photoInstructions, 
    processingText, 
    noFaceError, 
    zodiacPrompt,
    resultText 
} = require('../data/texts');
const { getZodiacSign, calculateAstrologicalCompatibility } = require('../data/zodiac');
const logger = require('../utils/logger');

class BotHandler {
    constructor(bot) {
        this.bot = bot;
        this.userStates = new Map(); // Состояния пользователей
        this.userPhotos = new Map(); // Фотографии пользователей
        this.userData = new Map(); // Данные пользователей (знаки зодиака, предпочтения)
        this.setupHandlers();
    }

    setupHandlers() {
        // Обработка команды /start
        this.bot.onText(/\/start/, this.handleStart.bind(this));

        // Обработка команды /about
        this.bot.onText(/\/about/, this.handleAbout.bind(this));

        // Обработка текстовых сообщений
        this.bot.on('message', this.handleMessage.bind(this));

        // Обработка callback запросов (кнопки)
        this.bot.on('callback_query', this.handleCallbackQuery.bind(this));

        logger.info('Обработчики бота настроены');
    }

    async handleStart(msg) {
        const chatId = msg.chat.id;
        const userId = msg.from.id;

        try {
            // Сброс состояния пользователя
            this.userStates.set(userId, NavigationService.states.START);
            this.userPhotos.delete(userId);
            this.userData.delete(userId);

            await this.bot.sendMessage(chatId, welcomeText, {
                parse_mode: 'Markdown',
                reply_markup: NavigationService.getMainMenu().reply_markup
            });

            logger.info(`Пользователь ${userId} запустил бота`);
        } catch (error) {
            logger.error('Ошибка обработки команды /start:', error);
            await this.sendErrorMessage(chatId);
        }
    }

    async handleAbout(msg) {
        const chatId = msg.chat.id;

        try {
            const keyboard = {
                inline_keyboard: [
                    [{ text: '🔮 Начать расклад', callback_data: 'start_reading' }]
                ]
            };

            await this.bot.sendMessage(chatId, aboutText, {
                parse_mode: 'Markdown',
                reply_markup: keyboard
            });
        } catch (error) {
            logger.error('Ошибка обработки команды /about:', error);
            await this.sendErrorMessage(chatId);
        }
    }

    async handleMessage(msg) {
        const chatId = msg.chat.id;
        const userId = msg.from.id;
        const text = msg.text;
        const photo = msg.photo;

        try {
            // Игнорируем команды, которые обрабатываются отдельно
            if (text && (text.startsWith('/start') || text.startsWith('/about'))) {
                return;
            }

            const userState = this.userStates.get(userId) || 'start';

            if (photo) {
                await this.handlePhoto(msg, userState);
            } else if (text) {
                await this.handleText(msg, userState);
            }
        } catch (error) {
            logger.error('Ошибка обработки сообщения:', error);
            await this.sendErrorMessage(chatId);
        }
    }

    async handlePhoto(msg, userState) {
        const chatId = msg.chat.id;
        const userId = msg.from.id;
        const photo = msg.photo[msg.photo.length - 1]; // Самое качественное фото

        try {
            if (userState === 'waiting_first_photo' || userState === 'waiting_second_photo') {
                // Получение файла
                const file = await this.bot.getFile(photo.file_id);
                const photoBuffer = await this.downloadFile(file.file_path);

                // Сохранение фото
                if (!this.userPhotos.has(userId)) {
                    this.userPhotos.set(userId, {});
                }
                const userPhotos = this.userPhotos.get(userId);

                if (userState === 'waiting_first_photo') {
                    userPhotos.photo1 = photoBuffer;
                    this.userStates.set(userId, 'waiting_second_photo');
                    await this.bot.sendMessage(chatId, '📸 *Отлично! Теперь отправьте второе фото (девушка)*', {
                        parse_mode: 'Markdown',
                        reply_markup: NavigationService.getBackButton('main_menu').reply_markup
                    });
                } else if (userState === 'waiting_second_photo') {
                    userPhotos.photo2 = photoBuffer;
                    this.userStates.set(userId, 'processing');
                    await this.processPhotos(chatId, userId);
                }
            } else {
                await this.bot.sendMessage(chatId, 'Пожалуйста, сначала нажмите "Начать расклад"', {
                    reply_markup: NavigationService.getBackButton('main_menu').reply_markup
                });
            }
        } catch (error) {
            logger.error('Ошибка обработки фото:', error);
            await this.sendErrorMessage(chatId);
        }
    }

    async handleText(msg, userState) {
        const chatId = msg.chat.id;
        const userId = msg.from.id;
        const text = msg.text;

        try {
            if (userState === 'waiting_zodiac') {
                await this.handleZodiacInput(chatId, userId, text);
            } else if (userState === 'waiting_first_description') {
                await this.handleDescriptionInput(chatId, userId, text, true);
            } else if (userState === 'waiting_second_description') {
                await this.handleDescriptionInput(chatId, userId, text, false);
            } else if (text === '/start') {
                await this.handleStart(msg);
            } else if (text === '/about') {
                await this.handleAbout(msg);
            } else {
                await this.bot.sendMessage(chatId, 'Пожалуйста, используйте кнопки для навигации', {
                    reply_markup: NavigationService.getBackButton('main_menu').reply_markup
                });
            }
        } catch (error) {
            logger.error('Ошибка обработки текста:', error);
            await this.sendErrorMessage(chatId);
        }
    }

    async handleCallbackQuery(query) {
        const chatId = query.message.chat.id;
        const userId = query.from.id;
        const data = query.data;

        try {
            // Обработка навигации "Назад"
            if (data.startsWith('back_to_')) {
                await this.handleBackNavigation(chatId, userId, data);
                await this.bot.answerCallbackQuery(query.id);
                return;
            }

            // Обработка выбора знаков зодиака
            if (data.startsWith('zodiac_first_')) {
                await this.handleZodiacFirstSelection(chatId, userId, data);
                await this.bot.answerCallbackQuery(query.id);
                return;
            }

            if (data.startsWith('zodiac_second_')) {
                await this.handleZodiacSecondSelection(chatId, userId, data);
                await this.bot.answerCallbackQuery(query.id);
                return;
            }

            // Обработка предсказаний
            if (data.endsWith('_prediction')) {
                await this.handlePredictionRequest(chatId, userId, data);
                await this.bot.answerCallbackQuery(query.id);
                return;
            }

            switch (data) {
                case 'start_reading':
                case 'photo_analysis':
                    await this.startReading(chatId, userId);
                    break;
                case 'zodiac_reading':
                    await this.startZodiacReading(chatId, userId);
                    break;
                case 'description_analysis':
                    await this.startDescriptionAnalysis(chatId, userId);
                    break;
                case 'predictions':
                case 'back_to_predictions':
                    await this.showPredictionsMenu(chatId, userId);
                    break;
                case 'about':
                    await this.handleAbout({ chat: { id: chatId } });
                    break;
                case 'help':
                case 'back_to_help':
                    await this.showHelpMenu(chatId, userId);
                    break;
                case 'main_menu':
                case 'back_to_main_menu':
                    await this.showMainMenu(chatId, userId);
                    break;
                case 'add_zodiac':
                    await this.requestZodiac(chatId, userId);
                    break;
                case 'new_reading':
                    await this.startReading(chatId, userId);
                    break;
                case 'new_zodiac':
                    await this.startZodiacReading(chatId, userId);
                    break;
                case 'extended_prediction':
                    await this.generateExtendedPrediction(chatId, userId);
                    break;
                case 'element_compatibility':
                    await this.showElementCompatibility(chatId, userId);
                    break;
                case 'enhance_result':
                    await this.enhanceResult(chatId, userId);
                    break;
                case 'detailed_analysis':
                    await this.showDetailedAnalysis(chatId, userId);
                    break;
                case 'add_photos':
                    await this.startReading(chatId, userId);
                    break;
                case 'change_first_sign':
                case 'zodiac_first':
                case 'back_to_zodiac_first':
                    await this.startZodiacReading(chatId, userId);
                    break;
                case 'how_to_use':
                case 'reading_types':
                case 'zodiac_info':
                case 'photo_info':
                    await this.showHelpInfo(chatId, userId, data);
                    break;
                default:
                    logger.warn(`Неизвестный callback_data: ${data}`);
            }

            // Отвечаем на callback query
            await this.bot.answerCallbackQuery(query.id);
        } catch (error) {
            logger.error('Ошибка обработки callback query:', error);
            await this.sendErrorMessage(chatId);
        }
    }

    async startReading(chatId, userId) {
        try {
            this.userStates.set(userId, 'waiting_first_photo');
            this.userPhotos.delete(userId);

            await this.bot.sendMessage(chatId, photoInstructions, {
                parse_mode: 'Markdown',
                reply_markup: NavigationService.getBackButton('main_menu').reply_markup
            });
        } catch (error) {
            logger.error('Ошибка начала чтения:', error);
            await this.sendErrorMessage(chatId);
        }
    }

    async processPhotos(chatId, userId) {
        try {
            // Отправка сообщения о обработке
            const processingMsg = await this.bot.sendMessage(chatId, processingText, {
                parse_mode: 'Markdown'
            });

            const userPhotos = this.userPhotos.get(userId);
            
            // Анализ лиц
            const face1 = await FaceAnalysisService.analyzeFace(userPhotos.photo1);
            const face2 = await FaceAnalysisService.analyzeFace(userPhotos.photo2);

            // Расчет совместимости
            const compatibility = FaceAnalysisService.calculateCompatibility(face1, face2);

            // Генерация расклада с ИИ
            const reading = await ReadingService.generateReading(compatibility, face1, face2);

            // Генерация результата
            const result = resultText(compatibility, reading);

            // Удаление сообщения о обработке
            await this.bot.deleteMessage(chatId, processingMsg.message_id);

            // Отправка результата
            await this.bot.sendMessage(chatId, result, {
                parse_mode: 'Markdown'
            });

            // Кнопки после результата
            await this.bot.sendMessage(chatId, '🔮 *Что дальше?*', {
                parse_mode: 'Markdown',
                reply_markup: NavigationService.getPhotoResultMenu().reply_markup
            });

            // Сброс состояния
            this.userStates.set(userId, NavigationService.states.PHOTO_RESULT);

        } catch (error) {
            logger.error('Ошибка обработки фотографий:', error);
            
            if (error.message === 'Лицо не обнаружено') {
                await this.bot.sendMessage(chatId, noFaceError, {
                    parse_mode: 'Markdown',
                    reply_markup: NavigationService.getBackButton('main_menu').reply_markup
                });
                this.userStates.set(userId, 'waiting_first_photo');
            } else {
                await this.sendErrorMessage(chatId);
            }
        }
    }

    async requestZodiac(chatId, userId) {
        try {
            this.userStates.set(userId, 'waiting_zodiac');
            
            await this.bot.sendMessage(chatId, zodiacPrompt, {
                parse_mode: 'Markdown',
                reply_markup: NavigationService.getBackButton('main_menu').reply_markup
            });
        } catch (error) {
            logger.error('Ошибка запроса знаков зодиака:', error);
            await this.sendErrorMessage(chatId);
        }
    }

    async handleZodiacInput(chatId, userId, text) {
        try {
            // Парсинг дат рождения (формат: ДД.ММ.ГГГГ ДД.ММ.ГГГГ)
            const dates = text.split(' ').filter(date => /^\d{2}\.\d{2}\.\d{4}$/.test(date));
            
            if (dates.length !== 2) {
                await this.bot.sendMessage(chatId, 
                    'Пожалуйста, введите даты в формате: ДД.ММ.ГГГГ ДД.ММ.ГГГГ\n' +
                    'Пример: 15.03.1995 22.07.1993', {
                    reply_markup: NavigationService.getBackButton('main_menu').reply_markup
                });
                return;
            }

            const [date1, date2] = dates;
            const [day1, month1, year1] = date1.split('.').map(Number);
            const [day2, month2, year2] = date2.split('.').map(Number);

            const sign1 = getZodiacSign(month1, day1);
            const sign2 = getZodiacSign(month2, day2);

            if (!sign1 || !sign2) {
                await this.bot.sendMessage(chatId, 'Ошибка в датах рождения. Проверьте правильность ввода.', {
                    reply_markup: NavigationService.getBackButton('main_menu').reply_markup
                });
                return;
            }

            // Расчет астрологической совместимости
            const astroCompatibility = calculateAstrologicalCompatibility(sign1, sign2);
            
            // Генерация астрологического текста
            const zodiacInfo = ReadingService.generateAstrologicalReading(sign1, sign2, astroCompatibility);

            await this.bot.sendMessage(chatId, 
                `⭐ *Астрологический анализ:*\n\n${zodiacInfo}\n\n` +
                `📊 *Совместимость по знакам зодиака: ${astroCompatibility}%*`, {
                parse_mode: 'Markdown',
                reply_markup: NavigationService.getZodiacResultMenu().reply_markup
            });

            // Устанавливаем правильное состояние
            this.userStates.set(userId, NavigationService.states.ZODIAC_RESULT);

        } catch (error) {
            logger.error('Ошибка обработки знаков зодиака:', error);
            await this.sendErrorMessage(chatId);
        }
    }

    async downloadFile(filePath) {
        try {
            const response = await fetch(`https://api.telegram.org/file/bot${process.env.TELEGRAM_BOT_TOKEN}/${filePath}`);
            const arrayBuffer = await response.arrayBuffer();
            return Buffer.from(arrayBuffer);
        } catch (error) {
            logger.error('Ошибка загрузки файла:', error);
            throw error;
        }
    }

    async sendErrorMessage(chatId) {
        try {
            await this.bot.sendMessage(chatId, 
                '❌ Произошла ошибка. Пожалуйста, попробуйте еще раз или используйте /start для перезапуска.', {
                reply_markup: NavigationService.getBackButton('main_menu').reply_markup
            });
        } catch (error) {
            logger.error('Ошибка отправки сообщения об ошибке:', error);
        }
    }

    // Новые методы для навигации и функций

    async handleBackNavigation(chatId, userId, data) {
        const previousState = data.replace('back_to_', '');
        this.userStates.set(userId, previousState);
        
        switch (previousState) {
            case 'main_menu':
                await this.showMainMenu(chatId, userId);
                break;
            case 'zodiac_first':
                await this.startZodiacReading(chatId, userId);
                break;
            case 'help':
                await this.showHelpMenu(chatId, userId);
                break;
            case 'predictions':
                await this.showPredictionsMenu(chatId, userId);
                break;
            default:
                await this.showMainMenu(chatId, userId);
        }
    }

    async showMainMenu(chatId, userId) {
        this.userStates.set(userId, NavigationService.states.MAIN_MENU);
        await this.bot.sendMessage(chatId, '🔮 *LoveOracle AI - Ваш персональный астролог* 🔮\n\nВыберите тип анализа:', {
            parse_mode: 'Markdown',
            reply_markup: NavigationService.getMainMenu().reply_markup
        });
    }

    async startZodiacReading(chatId, userId) {
        this.userStates.set(userId, NavigationService.states.ZODIAC_FIRST);
        await this.bot.sendMessage(chatId, '♈ *Выберите знак зодиака первого партнера:*', {
            parse_mode: 'Markdown',
            reply_markup: NavigationService.getZodiacSelectionFirst().reply_markup
        });
    }

    async handleZodiacFirstSelection(chatId, userId, data) {
        const sign = data.replace('zodiac_first_', '');
        this.userData.set(userId, { ...this.userData.get(userId), firstSign: sign });
        this.userStates.set(userId, NavigationService.states.ZODIAC_SECOND);
        
        await this.bot.sendMessage(chatId, '♈ *Выберите знак зодиака второго партнера:*', {
            parse_mode: 'Markdown',
            reply_markup: NavigationService.getZodiacSelectionSecond(sign).reply_markup
        });
    }

    async handleZodiacSecondSelection(chatId, userId, data) {
        const sign = data.replace('zodiac_second_', '');
        const userData = this.userData.get(userId) || {};
        userData.secondSign = sign;
        this.userData.set(userId, userData);
        
        await this.processZodiacCompatibility(chatId, userId);
    }

    async processZodiacCompatibility(chatId, userId) {
        try {
            const userData = this.userData.get(userId);
            const sign1 = userData.firstSign;
            const sign2 = userData.secondSign;
            
            // Расчет совместимости
            const compatibility = ZodiacAIService.calculateZodiacCompatibility(sign1, sign2);
            
            // Генерация ИИ-предсказания
            const prediction = await ZodiacAIService.generateZodiacPrediction(sign1, sign2, compatibility);
            
            const sign1Info = ZodiacAIService.zodiacSigns[sign1];
            const sign2Info = ZodiacAIService.zodiacSigns[sign2];
            
            const result = `⭐ *Астрологический анализ LoveOracle AI* ⭐\n\n` +
                          `${sign1Info.emoji} *${sign1Info.name}* (${sign1Info.element}) + ` +
                          `${sign2Info.emoji} *${sign2Info.name}* (${sign2Info.element})\n\n` +
                          `📊 *Совместимость: ${compatibility}%*\n\n` +
                          `🔮 *Предсказание:*\n${prediction}`;
            
            await this.bot.sendMessage(chatId, result, {
                parse_mode: 'Markdown',
                reply_markup: NavigationService.getZodiacResultMenu().reply_markup
            });
            
            this.userStates.set(userId, NavigationService.states.ZODIAC_RESULT);
            
        } catch (error) {
            logger.error('Ошибка обработки астрологической совместимости:', error);
            await this.sendErrorMessage(chatId);
        }
    }

    async showPredictionsMenu(chatId, userId) {
        this.userStates.set(userId, 'predictions');
        await this.bot.sendMessage(chatId, '🔮 *Выберите тип предсказания:*', {
            parse_mode: 'Markdown',
            reply_markup: NavigationService.getPredictionsMenu().reply_markup
        });
    }

    async handlePredictionRequest(chatId, userId, data) {
        const predictionType = data.replace('_prediction', '');
        await this.generatePrediction(chatId, userId, predictionType);
    }

    async generatePrediction(chatId, userId, type) {
        try {
            const userData = this.userData.get(userId) || {};
            const prediction = await PredictionAIService.generatePrediction(type, userData);
            
            const typeInfo = PredictionAIService.predictionTypes[type];
            const result = `${typeInfo.emoji} *${typeInfo.name}* ${typeInfo.emoji}\n\n${prediction}`;
            
            await this.bot.sendMessage(chatId, result, {
                parse_mode: 'Markdown',
                reply_markup: NavigationService.getBackButton('main_menu').reply_markup
            });
            
        } catch (error) {
            logger.error('Ошибка генерации предсказания:', error);
            await this.sendErrorMessage(chatId);
        }
    }

    async generateExtendedPrediction(chatId, userId) {
        try {
            const userData = this.userData.get(userId) || {};
            const prediction = await PredictionAIService.generateExtendedPrediction(userData);
            
            await this.bot.sendMessage(chatId, prediction, {
                parse_mode: 'Markdown',
                reply_markup: NavigationService.getBackButton('main_menu').reply_markup
            });
            
        } catch (error) {
            logger.error('Ошибка генерации расширенного предсказания:', error);
            await this.sendErrorMessage(chatId);
        }
    }

    async showElementCompatibility(chatId, userId) {
        try {
            const userData = this.userData.get(userId);
            if (!userData || !userData.firstSign || !userData.secondSign) {
                await this.bot.sendMessage(chatId, 'Сначала выберите знаки зодиака для анализа.', {
                    reply_markup: NavigationService.getBackButton('main_menu').reply_markup
                });
                return;
            }
            
            const sign1Info = ZodiacAIService.zodiacSigns[userData.firstSign];
            const sign2Info = ZodiacAIService.zodiacSigns[userData.secondSign];
            
            const result = `🌪️ *Совместимость стихий* 🌪️\n\n` +
                          `${sign1Info.emoji} ${sign1Info.name}: ${sign1Info.element}\n` +
                          `${sign2Info.emoji} ${sign2Info.name}: ${sign2Info.element}\n\n` +
                          `*Анализ стихий:*\n` +
                          this.getElementCompatibilityText(sign1Info.element, sign2Info.element);
            
            await this.bot.sendMessage(chatId, result, {
                parse_mode: 'Markdown',
                reply_markup: NavigationService.getBackButton('main_menu').reply_markup
            });
            
        } catch (error) {
            logger.error('Ошибка показа совместимости стихий:', error);
            await this.sendErrorMessage(chatId);
        }
    }

    getElementCompatibilityText(element1, element2) {
        const compatibility = {
            'Огонь': {
                'Огонь': '🔥 Две огненные стихии создают страстную и энергичную связь. Ваша пара полна энтузиазма и творчества!',
                'Воздух': '💨 Огонь и Воздух - гармоничное сочетание! Воздух раздувает пламя, создавая яркую и вдохновляющую связь.',
                'Земля': '🌋 Огонь и Земля - сложное, но плодотворное сочетание. Огонь согревает землю, а земля стабилизирует огонь.',
                'Вода': '💧 Огонь и Вода - противоположные стихии. Это создает напряжение, но также и сильное притяжение.'
            },
            'Воздух': {
                'Огонь': '💨 Воздух и Огонь - прекрасная гармония! Воздух питает огонь, создавая яркую и динамичную связь.',
                'Воздух': '🌪️ Две воздушные стихии создают легкую и интеллектуальную связь. Ваша пара полна идей и общения!',
                'Земля': '🌪️ Воздух и Земля - сложное сочетание. Воздух может быть нестабильным для земли, но приносит свежесть.',
                'Вода': '💨 Воздух и Вода - интересное сочетание. Воздух может взволновать воду, создавая эмоциональную связь.'
            },
            'Земля': {
                'Огонь': '🌋 Земля и Огонь - стабильная основа для страсти. Земля дает огню опору и стабильность.',
                'Воздух': '🌪️ Земля и Воздух - земля может чувствовать себя неустойчиво с воздухом, но это учит гибкости.',
                'Земля': '🏔️ Две земные стихии создают прочную и стабильную связь. Ваша пара надежна и практична!',
                'Вода': '🌊 Земля и Вода - прекрасная гармония! Вода питает землю, создавая плодородную и заботливую связь.'
            },
            'Вода': {
                'Огонь': '💧 Вода и Огонь - противоположные стихии создают сильное притяжение. Вода может охладить огонь, а огонь согреть воду.',
                'Воздух': '💨 Вода и Воздух - вода может быть взволнована воздухом, создавая эмоциональную и изменчивую связь.',
                'Земля': '🌊 Вода и Земля - гармоничное сочетание! Вода питает землю, создавая глубокую и заботливую связь.',
                'Вода': '🌊 Две водные стихии создают глубокую эмоциональную связь. Ваша пара интуитивна и чувствительна!'
            }
        };
        
        return compatibility[element1]?.[element2] || 'Совместимость стихий нейтральная.';
    }

    async showHelpMenu(chatId, userId) {
        const helpText = `❓ *Помощь по LoveOracle AI* ❓\n\n` +
                        `🔮 *Основные функции:*\n` +
                        `• Анализ совместимости по фотографиям\n` +
                        `• Анализ совместимости по описанию\n` +
                        `• Астрологические предсказания\n` +
                        `• Различные типы предсказаний\n\n` +
                        `📸 *Анализ фото:*\n` +
                        `• Загрузите 2 фотографии с лицами\n` +
                        `• ИИ проанализирует совместимость\n` +
                        `• Получите романтичное предсказание\n\n` +
                        `📝 *Анализ по описанию:*\n` +
                        `• Опишите характеры партнеров\n` +
                        `• ИИ проанализирует психологическую совместимость\n` +
                        `• Получите реалистичную оценку\n\n` +
                        `⭐ *Знаки зодиака:*\n` +
                        `• Выберите знаки обоих партнеров\n` +
                        `• Получите астрологический анализ\n` +
                        `• Узнайте совместимость стихий\n\n` +
                        `💫 *Предсказания:*\n` +
                        `• Любовные, карьерные, финансовые\n` +
                        `• Личные и расширенные предсказания\n` +
                        `• Уникальные ИИ-генерированные тексты`;
        
        await this.bot.sendMessage(chatId, helpText, {
            parse_mode: 'Markdown',
            reply_markup: NavigationService.getHelpMenu().reply_markup
        });
    }

    // Новые методы для недостающих функций

    async enhanceResult(chatId, userId) {
        try {
            const userData = this.userData.get(userId) || {};
            const prediction = await PredictionAIService.generateExtendedPrediction(userData);
            
            await this.bot.sendMessage(chatId, `💫 *Улучшенный результат:*\n\n${prediction}`, {
                parse_mode: 'Markdown',
                reply_markup: NavigationService.getBackButton('main_menu').reply_markup
            });
        } catch (error) {
            logger.error('Ошибка улучшения результата:', error);
            await this.sendErrorMessage(chatId);
        }
    }

    async showDetailedAnalysis(chatId, userId) {
        try {
            const userData = this.userData.get(userId) || {};
            const analysis = await PredictionAIService.generateExtendedPrediction(userData);
            
            await this.bot.sendMessage(chatId, `📊 *Подробный анализ:*\n\n${analysis}`, {
                parse_mode: 'Markdown',
                reply_markup: NavigationService.getBackButton('main_menu').reply_markup
            });
        } catch (error) {
            logger.error('Ошибка показа подробного анализа:', error);
            await this.sendErrorMessage(chatId);
        }
    }

    async showHelpInfo(chatId, userId, data) {
        const helpInfo = {
            'how_to_use': `📖 *Как пользоваться LoveOracle AI:*\n\n1. Выберите тип анализа (фото/описание/знаки зодиака)\n2. Следуйте инструкциям бота\n3. Получите уникальное предсказание\n4. Используйте кнопки навигации для перемещения`,
            'reading_types': `🔮 *Типы раскладов:*\n\n• **Фото-анализ**: Анализ совместимости по фотографиям\n• **Описание**: Психологический анализ по описанию характеров\n• **Знаки зодиака**: Астрологический анализ совместимости\n• **Предсказания**: Различные типы предсказаний`,
            'zodiac_info': `⭐ *Знаки зодиака:*\n\n• Выберите знаки обоих партнеров\n• Получите астрологический анализ\n• Узнайте совместимость стихий\n• Расширенные предсказания`,
            'photo_info': `📸 *Анализ фото:*\n\n• Загрузите 2 фотографии с четкими лицами\n• ИИ проанализирует черты лица и эмоции\n• Получите процент совместимости\n• Уникальное романтичное предсказание`
        };

        const info = helpInfo[data] || 'Информация не найдена';
        
        await this.bot.sendMessage(chatId, info, {
            parse_mode: 'Markdown',
            reply_markup: NavigationService.getBackButton('main_menu').reply_markup
        });
    }

    async startDescriptionAnalysis(chatId, userId) {
        try {
            this.userStates.set(userId, 'waiting_first_description');
            this.userData.delete(userId);

            await this.bot.sendMessage(chatId, 
                `📝 *Анализ совместимости по описанию*\n\n` +
                `Опишите характер первого партнера (например: "Общительный, творческий, эмоциональный человек, любит путешествия и новые знакомства")\n\n` +
                `*Примеры черт характера:*\n` +
                `• Общительный/замкнутый\n` +
                `• Эмоциональный/рациональный\n` +
                `• Творческий/практичный\n` +
                `• Авантюрный/традиционный\n` +
                `• Ответственный/свободолюбивый`, {
                parse_mode: 'Markdown',
                reply_markup: NavigationService.getBackButton('main_menu').reply_markup
            });
        } catch (error) {
            logger.error('Ошибка начала анализа по описанию:', error);
            await this.sendErrorMessage(chatId);
        }
    }

    async handleDescriptionInput(chatId, userId, text, isFirst) {
        try {
            if (isFirst) {
                this.userData.set(userId, { firstDescription: text });
                this.userStates.set(userId, 'waiting_second_description');
                
                await this.bot.sendMessage(chatId, 
                    `📝 *Отлично! Теперь опишите характер второго партнера:*`, {
                    parse_mode: 'Markdown',
                    reply_markup: NavigationService.getBackButton('main_menu').reply_markup
                });
            } else {
                const userData = this.userData.get(userId);
                userData.secondDescription = text;
                this.userData.set(userId, userData);
                
                await this.processDescriptionAnalysis(chatId, userId);
            }
        } catch (error) {
            logger.error('Ошибка обработки описания:', error);
            await this.sendErrorMessage(chatId);
        }
    }

    async processDescriptionAnalysis(chatId, userId) {
        try {
            const processingMsg = await this.bot.sendMessage(chatId, 
                `🔍 *Анализирую совместимость по описанию...*\n\n⏳ Пожалуйста, подождите...`, {
                parse_mode: 'Markdown'
            });

            const userData = this.userData.get(userId);
            const result = await DescriptionAnalysisService.analyzeCompatibilityByDescription(
                userData.firstDescription, 
                userData.secondDescription
            );

            await this.bot.deleteMessage(chatId, processingMsg.message_id);

            const resultText = `📝 *Анализ совместимости по описанию* 📝\n\n` +
                             `**Партнер 1:** ${userData.firstDescription}\n\n` +
                             `**Партнер 2:** ${userData.secondDescription}\n\n` +
                             `📊 *Совместимость: ${result.compatibility}%*\n\n` +
                             `🔍 *Психологический анализ:*\n${result.analysis}`;

            await this.bot.sendMessage(chatId, resultText, {
                parse_mode: 'Markdown',
                reply_markup: NavigationService.getPhotoResultMenu().reply_markup
            });

            this.userStates.set(userId, NavigationService.states.PHOTO_RESULT);

        } catch (error) {
            logger.error('Ошибка обработки анализа по описанию:', error);
            await this.sendErrorMessage(chatId);
        }
    }
}

module.exports = BotHandler; 