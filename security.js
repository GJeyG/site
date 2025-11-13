// ========== БЕЗОПАСНОСТЬ ==========

// ВАЖНО: Это клиентская реализация для демонстрации.
// В продакшене хеширование паролей ДОЛЖНО выполняться на сервере с использованием bcrypt или Argon2.
// PBKDF2 используется здесь как компромисс, так как bcrypt недоступен в браузере.

// Хеширование паролей с использованием PBKDF2 (более безопасно, чем SHA-256)
// PBKDF2 - специализированный алгоритм для паролей с солью и итерациями
async function hashPassword(password) {
    try {
        const encoder = new TextEncoder();
        const passwordData = encoder.encode(password);
        
        // Генерируем случайную соль для каждого пароля
        const salt = crypto.getRandomValues(new Uint8Array(16));
        
        // Импортируем пароль как ключ
        const keyMaterial = await crypto.subtle.importKey(
            'raw',
            passwordData,
            { name: 'PBKDF2' },
            false,
            ['deriveBits']
        );
        
        // Выполняем PBKDF2 с 100,000 итерациями (рекомендуется минимум 10,000)
        // В продакшене можно увеличить до 600,000+ для большей безопасности
        const iterations = 100000;
        const hashBuffer = await crypto.subtle.deriveBits(
            {
                name: 'PBKDF2',
                salt: salt,
                iterations: iterations,
                hash: 'SHA-256'
            },
            keyMaterial,
            256 // 256 бит = 32 байта
        );
        
        // Конвертируем хеш и соль в строку для хранения
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        const saltHex = Array.from(salt).map(b => b.toString(16).padStart(2, '0')).join('');
        
        // Формат: iterations:salt:hash
        return `${iterations}:${saltHex}:${hashHex}`;
    } catch (error) {
        console.error('Ошибка хеширования пароля:', error);
        throw new Error('Ошибка хеширования пароля');
    }
}

// Проверка пароля
async function verifyPassword(password, storedHash) {
    try {
        // Проверка на пустой или невалидный хеш
        if (!storedHash || typeof storedHash !== 'string') {
            console.error('Ошибка: storedHash пустой или невалидный', storedHash);
            return false;
        }
        
        // Парсим сохраненный хеш: iterations:salt:hash
        const parts = storedHash.split(':');
        if (parts.length !== 3) {
            // Fallback для старых SHA-256 хешей (для обратной совместимости)
            // ВАЖНО: В продакшене нужно мигрировать все старые хеши
            console.warn('Обнаружен старый формат хеша. Рекомендуется обновить пароль.');
            const encoder = new TextEncoder();
            const data = encoder.encode(password);
            const hashBuffer = await crypto.subtle.digest('SHA-256', data);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
            return hashHex === storedHash;
        }
        
        const iterations = parseInt(parts[0]);
        const saltHex = parts[1];
        const storedHashHex = parts[2];
        
        // Проверка валидности параметров
        if (isNaN(iterations) || iterations <= 0 || !saltHex || !storedHashHex) {
            console.error('Ошибка: невалидный формат хеша PBKDF2', { iterations, saltHex: saltHex?.substring(0, 10), storedHashHex: storedHashHex?.substring(0, 10) });
            return false;
        }
        
        // Конвертируем соль обратно в Uint8Array
        const saltMatch = saltHex.match(/.{1,2}/g);
        if (!saltMatch || saltMatch.length === 0) {
            console.error('Ошибка: невалидный формат соли', saltHex);
            return false;
        }
        
        const salt = new Uint8Array(saltMatch.map(byte => parseInt(byte, 16)));
        
        const encoder = new TextEncoder();
        const passwordData = encoder.encode(password);
        
        // Импортируем пароль как ключ
        const keyMaterial = await crypto.subtle.importKey(
            'raw',
            passwordData,
            { name: 'PBKDF2' },
            false,
            ['deriveBits']
        );
        
        // Выполняем PBKDF2 с теми же параметрами
        const hashBuffer = await crypto.subtle.deriveBits(
            {
                name: 'PBKDF2',
                salt: salt,
                iterations: iterations,
                hash: 'SHA-256'
            },
            keyMaterial,
            256
        );
        
        // Сравниваем хеши
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        
        return hashHex === storedHashHex;
    } catch (error) {
        console.error('Ошибка проверки пароля:', error);
        return false;
    }
}

// Санитизация HTML для защиты от XSS
function sanitizeHTML(str) {
    if (typeof str !== 'string') return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Экранирование HTML
function escapeHTML(str) {
    if (typeof str !== 'string') return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return str.replace(/[&<>"']/g, m => map[m]);
}

// Безопасная вставка HTML (использует textContent вместо innerHTML)
function safeSetHTML(element, content) {
    if (!element) return;
    if (typeof content === 'string') {
        element.textContent = content;
    } else {
        element.textContent = String(content);
    }
}

// Валидация email
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Валидация телефона (международный формат)
function validatePhone(phone) {
    // Удаляем все нецифровые символы
    const cleaned = phone.replace(/\D/g, '');
    // Проверяем, что номер содержит от 9 до 15 цифр
    return cleaned.length >= 9 && cleaned.length <= 15;
}

// Валидация пароля
function validatePassword(password) {
    // Минимум 8 символов, хотя бы одна буква и одна цифра
    if (password.length < 8) {
        return { valid: false, message: 'Пароль должен содержать минимум 8 символов' };
    }
    if (!/[a-zA-Zа-яА-Я]/.test(password)) {
        return { valid: false, message: 'Пароль должен содержать хотя бы одну букву' };
    }
    if (!/[0-9]/.test(password)) {
        return { valid: false, message: 'Пароль должен содержать хотя бы одну цифру' };
    }
    return { valid: true, message: '' };
}

// Валидация URL
function validateURL(url) {
    try {
        new URL(url);
        return true;
    } catch {
        return false;
    }
}

// Проверка HTTPS
function checkHTTPS() {
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
        console.warn('ВНИМАНИЕ: Сайт работает без HTTPS. Данные передаются незашифрованными!');
        // Можно показать предупреждение пользователю
        if (typeof showNotification === 'function') {
            showNotification('Внимание', 'Сайт работает без HTTPS. Для безопасности рекомендуется использовать защищенное соединение.', 'warning');
        }
    }
}

// ========== CSRF ЗАЩИТА ==========

// Генерация CSRF токена
function generateCSRFToken() {
    const array = new Uint32Array(4);
    crypto.getRandomValues(array);
    return Array.from(array, dec => ('0' + dec.toString(16)).substr(-2)).join('');
}

// Получить или создать CSRF токен для сессии
function getCSRFToken() {
    let token = sessionStorage.getItem('csrfToken');
    if (!token) {
        token = generateCSRFToken();
        sessionStorage.setItem('csrfToken', token);
    }
    return token;
}

// Проверка CSRF токена
function verifyCSRFToken(token) {
    const storedToken = sessionStorage.getItem('csrfToken');
    return storedToken && storedToken === token;
}

// Добавить CSRF токен к форме
function addCSRFTokenToForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return;
    
    // Удаляем старый токен, если есть
    const oldToken = form.querySelector('input[name="csrfToken"]');
    if (oldToken) oldToken.remove();
    
    // Добавляем новый токен
    const tokenInput = document.createElement('input');
    tokenInput.type = 'hidden';
    tokenInput.name = 'csrfToken';
    tokenInput.value = getCSRFToken();
    form.appendChild(tokenInput);
}

// Проверка CSRF токена в данных формы
function validateCSRFToken(formData) {
    const token = formData.get('csrfToken');
    if (!token) {
        return { valid: false, message: 'CSRF токен отсутствует' };
    }
    if (!verifyCSRFToken(token)) {
        return { valid: false, message: 'Неверный CSRF токен' };
    }
    return { valid: true };
}

// ========== ВАЛИДАЦИЯ ДАТ ==========

// Валидация диапазона дат
function validateDateRange(checkIn, checkOut) {
    if (!checkIn || !checkOut) {
        return { valid: false, message: 'Необходимо указать обе даты' };
    }
    
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Проверка что даты в будущем
    if (checkInDate < today) {
        return { valid: false, message: 'Дата заезда не может быть в прошлом' };
    }
    
    if (checkOutDate < today) {
        return { valid: false, message: 'Дата выезда не может быть в прошлом' };
    }
    
    // Проверка что дата выезда позже даты заезда
    if (checkOutDate <= checkInDate) {
        return { valid: false, message: 'Дата выезда должна быть позже даты заезда' };
    }
    
    // Проверка разумного диапазона (например, не более 1 года)
    const maxDays = 365;
    const daysDiff = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    if (daysDiff > maxDays) {
        return { valid: false, message: `Максимальный период бронирования: ${maxDays} дней` };
    }
    
    return { valid: true };
}

// Инициализация проверки безопасности при загрузке
if (typeof window !== 'undefined') {
    checkHTTPS();
}

