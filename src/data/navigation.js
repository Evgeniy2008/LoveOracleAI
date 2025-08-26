const { InlineKeyboard } = require('node-telegram-bot-api');

class NavigationService {
    constructor() {
        this.states = {
            START: 'start',
            MAIN_MENU: 'main_menu',
            PHOTO_UPLOAD: 'photo_upload',
            ZODIAC_SELECTION: 'zodiac_selection',
            ZODIAC_FIRST: 'zodiac_first',
            ZODIAC_SECOND: 'zodiac_second',
            ZODIAC_RESULT: 'zodiac_result',
            PHOTO_RESULT: 'photo_result',
            ABOUT: 'about',
            HELP: 'help'
        };
    }

    // Главное меню
    getMainMenu() {
        return {
            reply_markup: {
                inline_keyboard: [
                    [
                        { text: '🔮 Начать расклад', callback_data: 'start_reading' },
                        { text: '📝 Анализ по описанию', callback_data: 'description_analysis' }
                    ],
                    [
                        { text: '⭐ Знаки зодиака', callback_data: 'zodiac_reading' },
                        { text: '💫 Предсказания', callback_data: 'predictions' }
                    ],
                    [
                        { text: 'ℹ️ О проекте', callback_data: 'about' },
                        { text: '❓ Помощь', callback_data: 'help' }
                    ]
                ]
            }
        };
    }

    // Кнопка "Назад"
    getBackButton(previousState) {
        return {
            reply_markup: {
                inline_keyboard: [
                    [{ text: '⬅️ Назад', callback_data: `back_to_${previousState}` }]
                ]
            }
        };
    }

    // Меню после анализа фото
    getPhotoResultMenu() {
        return {
            reply_markup: {
                inline_keyboard: [
                    [
                        { text: '🔄 Новый расклад', callback_data: 'new_reading' },
                        { text: '⭐ Добавить знаки зодиака', callback_data: 'add_zodiac' }
                    ],
                    [
                        { text: '💫 Улучшить результат', callback_data: 'enhance_result' },
                        { text: '📊 Подробный анализ', callback_data: 'detailed_analysis' }
                    ],
                    [
                        { text: '⬅️ Главное меню', callback_data: 'main_menu' }
                    ]
                ]
            }
        };
    }

    // Меню после астрологического анализа
    getZodiacResultMenu() {
        return {
            reply_markup: {
                inline_keyboard: [
                    [
                        { text: '🔄 Новый расклад', callback_data: 'new_zodiac' },
                        { text: '📸 Добавить фото', callback_data: 'add_photos' }
                    ],
                    [
                        { text: '💫 Расширенное предсказание', callback_data: 'extended_prediction' },
                        { text: '📊 Совместимость стихий', callback_data: 'element_compatibility' }
                    ],
                    [
                        { text: '⭐ Знаки зодиака', callback_data: 'zodiac_reading' },
                        { text: '💫 Предсказания', callback_data: 'predictions' }
                    ],
                    [
                        { text: 'ℹ️ О проекте', callback_data: 'about' },
                        { text: '❓ Помощь', callback_data: 'help' }
                    ],
                    [
                        { text: '⬅️ Главное меню', callback_data: 'main_menu' }
                    ]
                ]
            }
        };
    }

    // Выбор знака зодиака (первый партнер)
    getZodiacSelectionFirst() {
        const zodiacSigns = [
            ['♈ Овен', '♉ Телец', '♊ Близнецы'],
            ['♋ Рак', '♌ Лев', '♍ Дева'],
            ['♎ Весы', '♏ Скорпион', '♐ Стрелец'],
            ['♑ Козерог', '♒ Водолей', '♓ Рыбы'],
            [{ text: '⬅️ Назад', callback_data: 'main_menu' }]
        ];

        return {
            reply_markup: {
                inline_keyboard: zodiacSigns.map(row => 
                    row.map(sign => {
                        if (typeof sign === 'string') {
                            const signName = sign.split(' ')[1];
                            const signKey = this.getZodiacKey(signName);
                            return {
                                text: sign,
                                callback_data: `zodiac_first_${signKey}`
                            };
                        } else {
                            return {
                                text: sign.text,
                                callback_data: sign.callback_data
                            };
                        }
                    })
                )
            }
        };
    }

    // Выбор знака зодиака (второй партнер)
    getZodiacSelectionSecond(firstSign) {
        const zodiacSigns = [
            ['♈ Овен', '♉ Телец', '♊ Близнецы'],
            ['♋ Рак', '♌ Лев', '♍ Дева'],
            ['♎ Весы', '♏ Скорпион', '♐ Стрелец'],
            ['♑ Козерог', '♒ Водолей', '♓ Рыбы'],
            [
                { text: '⬅️ Назад', callback_data: 'zodiac_first' },
                { text: '🔄 Изменить первый знак', callback_data: 'change_first_sign' }
            ]
        ];

        return {
            reply_markup: {
                inline_keyboard: zodiacSigns.map(row => 
                    row.map(sign => {
                        if (typeof sign === 'string') {
                            const signName = sign.split(' ')[1];
                            const signKey = this.getZodiacKey(signName);
                            return {
                                text: sign,
                                callback_data: `zodiac_second_${signKey}`
                            };
                        } else {
                            return {
                                text: sign.text,
                                callback_data: sign.callback_data
                            };
                        }
                    })
                )
            }
        };
    }

    // Меню предсказаний
    getPredictionsMenu() {
        return {
            reply_markup: {
                inline_keyboard: [
                    [
                        { text: '💕 Любовное предсказание', callback_data: 'love_prediction' },
                        { text: '🌟 Карьерное предсказание', callback_data: 'career_prediction' }
                    ],
                    [
                        { text: '💰 Финансовое предсказание', callback_data: 'money_prediction' },
                        { text: '🌙 Личное предсказание', callback_data: 'personal_prediction' }
                    ],
                    [
                        { text: '⬅️ Главное меню', callback_data: 'main_menu' }
                    ]
                ]
            }
        };
    }

    // Меню помощи
    getHelpMenu() {
        return {
            reply_markup: {
                inline_keyboard: [
                    [
                        { text: '📖 Как пользоваться', callback_data: 'how_to_use' },
                        { text: '🔮 Типы раскладов', callback_data: 'reading_types' }
                    ],
                    [
                        { text: '⭐ Знаки зодиака', callback_data: 'zodiac_info' },
                        { text: '📸 Анализ фото', callback_data: 'photo_info' }
                    ],
                    [
                        { text: '⬅️ Главное меню', callback_data: 'main_menu' }
                    ]
                ]
            }
        };
    }

    // Получить состояние по callback_data
    getStateFromCallback(callbackData) {
        if (callbackData.startsWith('back_to_')) {
            return callbackData.replace('back_to_', '');
        }
        
        const stateMap = {
            'main_menu': this.states.MAIN_MENU,
            'start_reading': this.states.PHOTO_UPLOAD,
            'zodiac_reading': this.states.ZODIAC_SELECTION,
            'photo_analysis': this.states.PHOTO_UPLOAD,
            'predictions': this.states.PREDICTIONS,
            'about': this.states.ABOUT,
            'help': this.states.HELP,
            'zodiac_first': this.states.ZODIAC_FIRST,
            'new_reading': this.states.MAIN_MENU,
            'new_zodiac': this.states.ZODIAC_SELECTION
        };

        return stateMap[callbackData] || this.states.START;
    }

    // Получить предыдущее состояние
    getPreviousState(currentState) {
        const stateFlow = {
            [this.states.MAIN_MENU]: this.states.START,
            [this.states.PHOTO_UPLOAD]: this.states.MAIN_MENU,
            [this.states.ZODIAC_SELECTION]: this.states.MAIN_MENU,
            [this.states.ZODIAC_FIRST]: this.states.ZODIAC_SELECTION,
            [this.states.ZODIAC_SECOND]: this.states.ZODIAC_FIRST,
            [this.states.PHOTO_RESULT]: this.states.PHOTO_UPLOAD,
            [this.states.ZODIAC_RESULT]: this.states.ZODIAC_SECOND,
            [this.states.ABOUT]: this.states.MAIN_MENU,
            [this.states.HELP]: this.states.MAIN_MENU
        };

        return stateFlow[currentState] || this.states.START;
    }

    // Преобразование русских названий знаков в ключи
    getZodiacKey(russianName) {
        const signMap = {
            'Овен': 'aries',
            'Телец': 'taurus',
            'Близнецы': 'gemini',
            'Рак': 'cancer',
            'Лев': 'leo',
            'Дева': 'virgo',
            'Весы': 'libra',
            'Скорпион': 'scorpio',
            'Стрелец': 'sagittarius',
            'Козерог': 'capricorn',
            'Водолей': 'aquarius',
            'Рыбы': 'pisces'
        };
        return signMap[russianName] || 'aries';
    }
}

module.exports = new NavigationService(); 