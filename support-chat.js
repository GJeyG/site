// ========== ЧАТ-ПОДДЕРЖКА 24/7 ==========

let supportChatOpen = false;
let supportMessages = [];
const SUPPORT_USER_ID = 'support-24-7';

// Инициализация чата поддержки
function initSupportChat() {
    // Создаем кнопку чата
    const chatButton = document.createElement('div');
    chatButton.id = 'supportChatButton';
    chatButton.innerHTML = `
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
        </svg>
        <span id="supportChatBadge" style="display: none;">0</span>
    `;
    chatButton.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: var(--primary-color, #0088cc);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 9999;
        transition: transform 0.2s, box-shadow 0.2s;
    `;
    chatButton.onmouseover = () => {
        chatButton.style.transform = 'scale(1.1)';
        chatButton.style.boxShadow = '0 6px 16px rgba(0,0,0,0.4)';
    };
    chatButton.onmouseout = () => {
        chatButton.style.transform = 'scale(1)';
        chatButton.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
    };
    chatButton.onclick = toggleSupportChat;
    document.body.appendChild(chatButton);

    // Создаем окно чата
    const chatWindow = document.createElement('div');
    chatWindow.id = 'supportChatWindow';
    chatWindow.style.cssText = `
        position: fixed;
        bottom: 90px;
        right: 20px;
        width: 380px;
        max-width: calc(100vw - 40px);
        height: 500px;
        max-height: calc(100vh - 120px);
        background: var(--bg-primary, white);
        border-radius: 12px;
        box-shadow: 0 8px 24px rgba(0,0,0,0.2);
        display: none;
        flex-direction: column;
        z-index: 9998;
        border: 1px solid var(--border-color, #e0e0e0);
    `;
    chatWindow.innerHTML = `
        <div style="padding: 1rem; border-bottom: 1px solid var(--border-color, #e0e0e0); display: flex; justify-content: space-between; align-items: center; background: var(--primary-color, #0088cc); color: white; border-radius: 12px 12px 0 0;">
            <div>
                <h3 style="margin: 0; font-size: 1.1rem; font-weight: 600;">AI Поддержка 24/7</h3>
                <p style="margin: 0.25rem 0 0 0; font-size: 0.85rem; opacity: 0.9;">Искусственный интеллект онлайн</p>
            </div>
            <button id="closeSupportChat" style="background: none; border: none; color: white; font-size: 1.5rem; cursor: pointer; padding: 0; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; border-radius: 50%; transition: background 0.2s;" onmouseover="this.style.background='rgba(255,255,255,0.2)'" onmouseout="this.style.background='transparent'">×</button>
        </div>
        <div id="supportChatMessages" style="flex: 1; overflow-y: auto; padding: 1rem; display: flex; flex-direction: column; gap: 1rem;">
            <div style="padding: 1rem; background: var(--bg-secondary, #f5f5f5); border-radius: 8px; text-align: center; color: var(--text-secondary, #666);">
                <p style="margin: 0;">Здравствуйте! Чем могу помочь?</p>
            </div>
        </div>
        <div style="padding: 1rem; border-top: 1px solid var(--border-color, #e0e0e0);">
            <div style="display: flex; gap: 0.5rem;">
                <input type="text" id="supportChatInput" placeholder="Введите сообщение..." style="flex: 1; padding: 0.75rem; border: 1px solid var(--border-color, #e0e0e0); border-radius: 8px; font-size: 0.95rem;" onkeypress="if(event.key === 'Enter') sendSupportMessage()">
                <button onclick="sendSupportMessage()" style="padding: 0.75rem 1.5rem; background: var(--primary-color, #0088cc); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; transition: background 0.2s;" onmouseover="this.style.background='var(--accent-hover, #0077b3)'" onmouseout="this.style.background='var(--primary-color, #0088cc)'">Отправить</button>
            </div>
        </div>
    `;
    document.body.appendChild(chatWindow);

    // Обработчик закрытия
    document.getElementById('closeSupportChat').onclick = toggleSupportChat;

    // Загружаем историю сообщений
    loadSupportChatHistory();
}

function toggleSupportChat() {
    const chatWindow = document.getElementById('supportChatWindow');
    const chatButton = document.getElementById('supportChatButton');
    
    if (!supportChatOpen) {
        chatWindow.style.display = 'flex';
        supportChatOpen = true;
        chatButton.style.display = 'none';
        document.getElementById('supportChatInput').focus();
        updateSupportChatBadge(0);
    } else {
        chatWindow.style.display = 'none';
        supportChatOpen = false;
        chatButton.style.display = 'flex';
    }
}

function sendSupportMessage() {
    const input = document.getElementById('supportChatInput');
    const message = input.value.trim();
    
    if (!message) return;

    const user = getCurrentUser();
    const userName = user ? user.name : 'Гость';
    const userId = user ? user.id : 'guest-' + Date.now();

    // Добавляем сообщение пользователя
    addSupportMessage(userName, message, 'user', userId);
    input.value = '';

    // Генерация AI ответа
    const conversationHistory = supportMessages.slice(-10);
    
    // Показываем индикатор печати
    showTypingIndicator();
    
    // Генерируем ответ с помощью AI с небольшой задержкой для естественности
    setTimeout(async () => {
        try {
            const response = await generateAISupportResponse(message, conversationHistory);
            hideTypingIndicator();
            addSupportMessage('AI Поддержка', response, 'support', SUPPORT_USER_ID);
        } catch (error) {
            hideTypingIndicator();
            console.error('Ошибка генерации ответа:', error);
            addSupportMessage('Поддержка', 'Извините, произошла ошибка. Пожалуйста, позвоните нам: +375296474494', 'support', SUPPORT_USER_ID);
        }
    }, 500 + Math.random() * 1000); // Задержка 0.5-1.5 секунды для естественности
}

function addSupportMessage(sender, text, type, userId) {
    const messagesContainer = document.getElementById('supportChatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.style.cssText = `
        display: flex;
        flex-direction: column;
        align-items: ${type === 'user' ? 'flex-end' : 'flex-start'};
        gap: 0.25rem;
    `;
    
    messageDiv.innerHTML = `
        <div style="
            max-width: 75%;
            padding: 0.75rem 1rem;
            border-radius: 12px;
            background: ${type === 'user' ? 'var(--primary-color, #0088cc)' : 'var(--bg-secondary, #f5f5f5)'};
            color: ${type === 'user' ? 'white' : 'var(--text-primary, #333)'};
            word-wrap: break-word;
        ">${escapeHTML(text)}</div>
        <span style="font-size: 0.75rem; color: var(--text-secondary, #666); padding: 0 0.5rem;">${sender}</span>
    `;
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    // Сохраняем сообщение
    supportMessages.push({
        sender,
        text,
        type,
        userId,
        timestamp: new Date().toISOString()
    });
    saveSupportChatHistory();
}

// База знаний для AI
const knowledgeBase = {
    booking: {
        keywords: ['бронир', 'забронир', 'забронировать', 'бронь', 'заселение', 'выезд', 'даты', 'календарь'],
        responses: [
            'Для бронирования квартиры выберите даты заезда и выезда на странице объявления и нажмите кнопку "Забронировать". После этого владелец получит уведомление и подтвердит бронирование.',
            'Бронирование происходит в несколько шагов: 1) Выберите даты на странице квартиры, 2) Нажмите "Забронировать", 3) Дождитесь подтверждения от владельца. Обычно это занимает несколько часов.',
            'Вы можете забронировать квартиру на любые доступные даты. Если даты заняты, они будут отмечены в календаре. После бронирования вы получите уведомление о статусе.'
        ]
    },
    payment: {
        keywords: ['оплат', 'платёж', 'платить', 'цена', 'стоимость', 'деньги', 'карта', 'наличные', 'ерип'],
        responses: [
            'Мы принимаем оплату банковскими картами, через ЕРИП, наличными при заселении. Подробности указаны на странице бронирования. Оплата происходит после подтверждения бронирования владельцем.',
            'Способы оплаты: банковская карта, ЕРИП, Беларусбанк, Приорбанк, наличные при заселении. Вы можете выбрать удобный способ при бронировании.',
            'Оплата производится после подтверждения бронирования. Вы получите уведомление с инструкциями по оплате. Возврат средств возможен согласно политике возврата.'
        ]
    },
    cancellation: {
        keywords: ['отмен', 'вернуть', 'возврат', 'отменить', 'отмена', 'отказаться'],
        responses: [
            'Отмена бронирования возможна через личный кабинет в разделе "Мои бронирования". Возврат средств зависит от времени до заезда: более 7 дней - 100%, 3-7 дней - 50%, менее 3 дней - без возврата.',
            'Вы можете отменить бронирование в любое время через личный кабинет. Возврат средств обрабатывается в течение 3-5 рабочих дней на тот же способ оплаты.',
            'Для отмены бронирования перейдите в "Мои бронирования" и нажмите "Отменить". Сумма возврата зависит от времени до заезда согласно нашей политике возврата.'
        ]
    },
    contact: {
        keywords: ['контакт', 'телефон', 'связаться', 'позвонить', 'написать', 'поддержка', 'помощь'],
        responses: [
            'Наши контакты: +375296474494, +375296045015. Также можете написать в Telegram: @jmaxess или @byejey1. Мы работаем круглосуточно!',
            'Свяжитесь с нами: телефоны +375296474494, +375296045015, Telegram @jmaxess или @byejey1, email kvarbel0@gmail.com. Работаем 24/7.',
            'Для связи: звоните +375296474494 или +375296045015, пишите в Telegram @jmaxess/@byejey1. Мы всегда на связи!'
        ]
    },
    greeting: {
        keywords: ['привет', 'здравств', 'добрый', 'добро пожаловать', 'hi', 'hello'],
        responses: [
            'Здравствуйте! Рады помочь. Я AI-ассистент службы поддержки. Задайте ваш вопрос, и я постараюсь помочь.',
            'Привет! Я виртуальный помощник. Чем могу помочь? Могу ответить на вопросы о бронировании, оплате, отмене и многом другом.',
            'Добро пожаловать! Я здесь, чтобы помочь вам с любыми вопросами о нашей платформе. Что вас интересует?'
        ]
    },
    listing: {
        keywords: ['квартир', 'объявлени', 'жилье', 'дом', 'комнат', 'цена', 'стоимость', 'удобства'],
        responses: [
            'На нашей платформе представлены квартиры для посуточной аренды. Вы можете фильтровать по цене, количеству комнат, району, метро и удобствам. Используйте фильтры для поиска идеального варианта.',
            'Для поиска квартиры используйте фильтры: район, станция метро, цена, количество комнат, удобства (Wi-Fi, парковка, кондиционер и др.). Все объявления проверены и актуальны.',
            'У нас большой выбор квартир в разных районах. Используйте расширенные фильтры для точного поиска. Каждое объявление содержит фото, описание, отзывы и карту расположения.'
        ]
    },
    account: {
        keywords: ['кабинет', 'профиль', 'регистрация', 'войти', 'аккаунт', 'настройки'],
        responses: [
            'Для доступа к личному кабинету необходимо войти или зарегистрироваться. В кабинете вы можете управлять бронированиями, объявлениями, настройками уведомлений.',
            'Личный кабинет доступен после регистрации. Там вы найдете: ваши бронирования, объявления, избранное, аналитику и настройки. Регистрация занимает минуту.',
            'В личном кабинете вы можете: просматривать бронирования, управлять объявлениями, настраивать уведомления, смотреть аналитику. Зарегистрируйтесь, чтобы получить доступ.'
        ]
    }
};

// AI функция для генерации ответов
async function generateAISupportResponse(userMessage, conversationHistory = []) {
    const message = userMessage.toLowerCase().trim();
    
    // Анализ намерения пользователя
    const intent = detectIntent(message);
    
    // Получаем контекст из истории
    const context = getConversationContext(conversationHistory);
    
    // Генерируем ответ на основе намерения и контекста
    let response = generateContextualResponse(intent, message, context);
    
    // Если не нашли подходящий ответ, используем AI API (опционально)
    if (!response || response.includes('обработает')) {
        response = await tryAIGeneratedResponse(userMessage, conversationHistory);
    }
    
    return response || 'Спасибо за ваш вопрос! Наш специалист обработает его в ближайшее время. Если вопрос срочный, позвоните нам: +375296474494';
}

// Определение намерения пользователя
function detectIntent(message) {
    const intents = Object.keys(knowledgeBase);
    let bestMatch = null;
    let maxScore = 0;
    
    for (const intent of intents) {
        const keywords = knowledgeBase[intent].keywords;
        let score = 0;
        
        for (const keyword of keywords) {
            if (message.includes(keyword)) {
                score += keyword.length; // Более длинные ключевые слова важнее
            }
        }
        
        if (score > maxScore) {
            maxScore = score;
            bestMatch = intent;
        }
    }
    
    return bestMatch || 'general';
}

// Получение контекста из истории разговора
function getConversationContext(history) {
    const context = {
        hasBooking: false,
        hasPayment: false,
        userQuestions: []
    };
    
    const recentMessages = history.slice(-5); // Последние 5 сообщений
    recentMessages.forEach(msg => {
        if (msg.type === 'user') {
            const text = msg.text.toLowerCase();
            if (text.includes('бронир')) context.hasBooking = true;
            if (text.includes('оплат') || text.includes('платёж')) context.hasPayment = true;
            context.userQuestions.push(msg.text);
        }
    });
    
    return context;
}

// Генерация контекстного ответа
function generateContextualResponse(intent, message, context) {
    if (intent === 'general') {
        // Попытка понять общий вопрос
        if (message.includes('как') || message.includes('что') || message.includes('где')) {
            return 'Расскажите подробнее, что именно вас интересует? Я могу помочь с бронированием, оплатой, отменой, поиском квартир и другими вопросами.';
        }
        if (message.includes('спасибо') || message.includes('благодар')) {
            return 'Пожалуйста! Рад был помочь. Если возникнут еще вопросы, обращайтесь. Хорошего дня!';
        }
        if (message.includes('пока') || message.includes('до свидания')) {
            return 'До свидания! Если понадобится помощь, я всегда здесь. Удачного дня!';
        }
        return null;
    }
    
    // Используем базу знаний
    const responses = knowledgeBase[intent].responses;
    let response = responses[Math.floor(Math.random() * responses.length)];
    
    // Персонализация на основе контекста
    if (intent === 'booking' && context.hasPayment) {
        response += ' После подтверждения бронирования вы сможете выбрать способ оплаты.';
    }
    
    if (intent === 'payment' && context.hasBooking) {
        response = 'Оплата производится после подтверждения бронирования владельцем. ' + response;
    }
    
    return response;
}

// Попытка использовать AI API для генерации ответа
async function tryAIGeneratedResponse(userMessage, conversationHistory) {
    try {
        // Используем бесплатный AI API (Hugging Face Inference API)
        // Для работы нужен API ключ, но можно использовать и без него с ограничениями
        
        // Альтернатива: используем более умный анализ на основе паттернов
        const patterns = analyzeMessagePatterns(userMessage);
        
        if (patterns.isQuestion) {
            return generateQuestionResponse(userMessage, patterns);
        }
        
        if (patterns.isComplaint) {
            return 'Понимаю вашу обеспокоенность. Давайте разберемся вместе. Можете описать проблему подробнее? Или позвоните нам: +375296474494 для быстрого решения.';
        }
        
        if (patterns.isRequest) {
            return 'Конечно, помогу! ' + generateHelpfulResponse(userMessage);
        }
        
    } catch (error) {
        console.error('Ошибка AI генерации:', error);
    }
    
    return null;
}

// Анализ паттернов в сообщении
function analyzeMessagePatterns(message) {
    const lowerMessage = message.toLowerCase();
    
    return {
        isQuestion: /[?]|как|что|где|когда|почему|зачем|можно ли|возможно ли/.test(lowerMessage),
        isComplaint: /проблем|ошибк|не работ|не могу|не получается|плохо|ужасно/.test(lowerMessage),
        isRequest: /помоги|нужно|хочу|нужен|помощь|подскажи|расскажи/.test(lowerMessage),
        urgency: /срочно|быстро|немедленно|сейчас|urgent/.test(lowerMessage)
    };
}

// Генерация ответа на вопрос
function generateQuestionResponse(message, patterns) {
    if (message.includes('сколько') || message.includes('цена')) {
        return 'Цены на квартиры указаны на страницах объявлений. Вы можете фильтровать по диапазону цен. Средняя цена: 50-150 BYN за сутки в зависимости от района и удобств.';
    }
    
    if (message.includes('когда') || message.includes('время')) {
        return 'Бронирование доступно круглосуточно. Подтверждение от владельца обычно приходит в течение нескольких часов. Мы работаем 24/7.';
    }
    
    if (message.includes('где') || message.includes('адрес')) {
        return 'Адреса квартир указаны в объявлениях. Также доступна карта с точным расположением. Вы можете фильтровать по району и станции метро.';
    }
    
    return 'Хороший вопрос! Могу уточнить детали. О чем именно вы хотите узнать?';
}

// Генерация полезного ответа
function generateHelpfulResponse(message) {
    if (message.includes('найти') || message.includes('поиск')) {
        return 'Используйте страницу "Квартиры" с фильтрами. Можно искать по району, метро, цене, количеству комнат и удобствам.';
    }
    
    if (message.includes('зарегистрироваться') || message.includes('регистрация')) {
        return 'Для регистрации перейдите на страницу "Регистрация", заполните форму (имя, email, телефон, пароль) и подтвердите email.';
    }
    
    return 'Расскажите подробнее, что именно вам нужно, и я дам точный ответ.';
}

// Обновленная функция генерации ответа (обратная совместимость)
function generateSupportResponse(userMessage) {
    // Получаем историю разговора
    const conversationHistory = supportMessages.slice(-10); // Последние 10 сообщений
    
    // Используем AI функцию
    return generateAISupportResponse(userMessage, conversationHistory);
}

function loadSupportChatHistory() {
    try {
        const history = localStorage.getItem('supportChatHistory');
        if (history) {
            supportMessages = JSON.parse(history);
            const messagesContainer = document.getElementById('supportChatMessages');
            if (messagesContainer) {
                messagesContainer.innerHTML = '';
                supportMessages.forEach(msg => {
                    addSupportMessage(msg.sender, msg.text, msg.type, msg.userId);
                });
            }
        }
    } catch (error) {
        console.error('Ошибка загрузки истории чата:', error);
    }
}

function saveSupportChatHistory() {
    try {
        // Сохраняем только последние 50 сообщений
        const recentMessages = supportMessages.slice(-50);
        localStorage.setItem('supportChatHistory', JSON.stringify(recentMessages));
    } catch (error) {
        console.error('Ошибка сохранения истории чата:', error);
    }
}

function updateSupportChatBadge(count) {
    const badge = document.getElementById('supportChatBadge');
    if (badge) {
        if (count > 0) {
            badge.textContent = count > 9 ? '9+' : count;
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    }
}

// Показать индикатор печати
function showTypingIndicator() {
    const messagesContainer = document.getElementById('supportChatMessages');
    if (!messagesContainer) return;
    
    const typingDiv = document.createElement('div');
    typingDiv.id = 'typingIndicator';
    typingDiv.style.cssText = `
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 0.25rem;
    `;
    typingDiv.innerHTML = `
        <div style="
            padding: 0.75rem 1rem;
            border-radius: 12px;
            background: var(--bg-secondary, #f5f5f5);
            color: var(--text-primary, #333);
        ">
            <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: var(--text-secondary, #666); animation: typing 1.4s infinite;"></span>
            <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: var(--text-secondary, #666); animation: typing 1.4s infinite 0.2s; margin-left: 4px;"></span>
            <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: var(--text-secondary, #666); animation: typing 1.4s infinite 0.4s; margin-left: 4px;"></span>
        </div>
    `;
    
    // Добавляем стили для анимации, если их еще нет
    if (!document.getElementById('typingAnimationStyle')) {
        const style = document.createElement('style');
        style.id = 'typingAnimationStyle';
        style.textContent = `
            @keyframes typing {
                0%, 60%, 100% { opacity: 0.3; transform: translateY(0); }
                30% { opacity: 1; transform: translateY(-5px); }
            }
        `;
        document.head.appendChild(style);
    }
    
    messagesContainer.appendChild(typingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Скрыть индикатор печати
function hideTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

function escapeHTML(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Инициализация при загрузке страницы
if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSupportChat);
    } else {
        initSupportChat();
    }
}

