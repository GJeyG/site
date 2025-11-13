// ========== СИСТЕМА ВЕРИФИКАЦИИ ==========

// ВАЖНО: Это клиентская реализация для демонстрации.
// В продакшене верификация ДОЛЖНА выполняться на сервере с:
// - Реальной отправкой email/SMS через провайдеров (SendGrid, Twilio и т.д.)
// - Хранением кодов в зашифрованном виде на сервере
// - Rate limiting на уровне сервера
// - Защитой от брутфорса

// Rate limiting: ограничение количества попыток
const RATE_LIMIT_CONFIG = {
    maxAttempts: 5, // Максимум попыток ввода кода
    windowMinutes: 15, // Окно времени в минутах
    maxRequests: 3, // Максимум запросов нового кода
    requestWindowMinutes: 60 // Окно для запросов в минутах
};

// Проверка rate limit для запроса кода
function checkRateLimitForRequest(identifier, type = 'email') {
    const key = `rateLimit_${type}_${identifier}`;
    const attempts = JSON.parse(localStorage.getItem(key) || '[]');
    const now = Date.now();
    const windowMs = RATE_LIMIT_CONFIG.requestWindowMinutes * 60 * 1000;
    
    // Удаляем старые попытки
    const recentAttempts = attempts.filter(timestamp => now - timestamp < windowMs);
    
    if (recentAttempts.length >= RATE_LIMIT_CONFIG.maxRequests) {
        const oldestAttempt = recentAttempts[0];
        const waitTime = Math.ceil((oldestAttempt + windowMs - now) / 1000 / 60);
        return {
            allowed: false,
            message: `Слишком много запросов. Попробуйте через ${waitTime} минут.`,
            waitMinutes: waitTime
        };
    }
    
    // Сохраняем текущую попытку
    recentAttempts.push(now);
    localStorage.setItem(key, JSON.stringify(recentAttempts));
    
    return { allowed: true };
}

// Проверка rate limit для ввода кода
function checkRateLimitForVerification(identifier, type = 'email') {
    const key = `rateLimit_verify_${type}_${identifier}`;
    const attempts = JSON.parse(localStorage.getItem(key) || '[]');
    const now = Date.now();
    const windowMs = RATE_LIMIT_CONFIG.windowMinutes * 60 * 1000;
    
    // Удаляем старые попытки
    const recentAttempts = attempts.filter(timestamp => now - timestamp < windowMs);
    
    if (recentAttempts.length >= RATE_LIMIT_CONFIG.maxAttempts) {
        const oldestAttempt = recentAttempts[0];
        const waitTime = Math.ceil((oldestAttempt + windowMs - now) / 1000 / 60);
        return {
            allowed: false,
            message: `Превышено количество попыток. Попробуйте через ${waitTime} минут или запросите новый код.`,
            waitMinutes: waitTime
        };
    }
    
    // Сохраняем текущую попытку
    recentAttempts.push(now);
    localStorage.setItem(key, JSON.stringify(recentAttempts));
    
    return { allowed: true };
}

// Сброс rate limit при успешной верификации
function resetRateLimit(identifier, type = 'email') {
    const requestKey = `rateLimit_${type}_${identifier}`;
    const verifyKey = `rateLimit_verify_${type}_${identifier}`;
    localStorage.removeItem(requestKey);
    localStorage.removeItem(verifyKey);
}

// Простое шифрование кода (для демонстрации)
// ВАЖНО: В продакшене коды должны храниться на сервере в зашифрованном виде
async function encryptCode(code, identifier) {
    try {
        // Используем identifier как часть ключа (в продакшене нужен отдельный секретный ключ)
        const encoder = new TextEncoder();
        const keyData = encoder.encode(identifier + 'secret_salt_change_in_production');
        const codeData = encoder.encode(code);
        
        // Импортируем ключ
        const key = await crypto.subtle.importKey(
            'raw',
            keyData,
            { name: 'PBKDF2' },
            false,
            ['deriveBits', 'deriveKey']
        );
        
        // Генерируем ключ для шифрования
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const derivedKey = await crypto.subtle.deriveKey(
            {
                name: 'PBKDF2',
                salt: salt,
                iterations: 10000,
                hash: 'SHA-256'
            },
            key,
            { name: 'AES-GCM', length: 256 },
            false,
            ['encrypt']
        );
        
        // Шифруем код
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const encrypted = await crypto.subtle.encrypt(
            { name: 'AES-GCM', iv: iv },
            derivedKey,
            codeData
        );
        
        // Сохраняем в формате: salt:iv:encrypted (в base64)
        const saltB64 = btoa(String.fromCharCode(...salt));
        const ivB64 = btoa(String.fromCharCode(...iv));
        const encryptedB64 = btoa(String.fromCharCode(...new Uint8Array(encrypted)));
        
        return `${saltB64}:${ivB64}:${encryptedB64}`;
    } catch (error) {
        console.error('Ошибка шифрования кода:', error);
        // Fallback: простое хеширование (не идеально, но лучше чем открытый текст)
        const encoder = new TextEncoder();
        const data = encoder.encode(code + identifier);
        const hash = await crypto.subtle.digest('SHA-256', data);
        return 'hash:' + btoa(String.fromCharCode(...new Uint8Array(hash)));
    }
}

// Расшифровка кода
async function decryptCode(encryptedCode, identifier) {
    try {
        if (encryptedCode.startsWith('hash:')) {
            // Не можем расшифровать хеш, возвращаем null
            return null;
        }
        
        const [saltB64, ivB64, encryptedB64] = encryptedCode.split(':');
        const salt = new Uint8Array(atob(saltB64).split('').map(c => c.charCodeAt(0)));
        const iv = new Uint8Array(atob(ivB64).split('').map(c => c.charCodeAt(0)));
        const encrypted = new Uint8Array(atob(encryptedB64).split('').map(c => c.charCodeAt(0)));
        
        const encoder = new TextEncoder();
        const keyData = encoder.encode(identifier + 'secret_salt_change_in_production');
        
        const key = await crypto.subtle.importKey(
            'raw',
            keyData,
            { name: 'PBKDF2' },
            false,
            ['deriveBits', 'deriveKey']
        );
        
        const derivedKey = await crypto.subtle.deriveKey(
            {
                name: 'PBKDF2',
                salt: salt,
                iterations: 10000,
                hash: 'SHA-256'
            },
            key,
            { name: 'AES-GCM', length: 256 },
            false,
            ['decrypt']
        );
        
        const decrypted = await crypto.subtle.decrypt(
            { name: 'AES-GCM', iv: iv },
            derivedKey,
            encrypted
        );
        
        const decoder = new TextDecoder();
        return decoder.decode(decrypted);
    } catch (error) {
        console.error('Ошибка расшифровки кода:', error);
        return null;
    }
}

// Генерация кода верификации
function generateVerificationCode(length = 6) {
    // Используем криптографически стойкий генератор случайных чисел
    const array = new Uint32Array(1);
    crypto.getRandomValues(array);
    const random = array[0] / (0xFFFFFFFF + 1);
    return Math.floor(Math.pow(10, length - 1) + random * (Math.pow(10, length) - Math.pow(10, length - 1))).toString();
}

// Отправка кода верификации на email (симуляция)
async function sendEmailVerificationCode(email) {
    // Проверка rate limit
    const rateLimitCheck = checkRateLimitForRequest(email, 'email');
    if (!rateLimitCheck.allowed) {
        return { success: false, message: rateLimitCheck.message };
    }
    
    // В реальном приложении здесь будет отправка email через сервер
    // Для демонстрации сохраняем код в localStorage
    const code = generateVerificationCode();
    
    // Шифруем код перед сохранением
    const encryptedCode = await encryptCode(code, email);
    
    const verificationData = {
        email,
        encryptedCode, // Сохраняем зашифрованный код вместо открытого
        expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(), // Код действителен 15 минут
        attempts: 0 // Счетчик попыток
    };
    
    // Сохраняем код верификации
    const verifications = JSON.parse(localStorage.getItem('emailVerifications') || '[]');
    // Удаляем старые коды для этого email
    const filtered = verifications.filter(v => v.email !== email);
    filtered.push(verificationData);
    localStorage.setItem('emailVerifications', JSON.stringify(filtered));
    
    // В реальном приложении здесь будет отправка email
    // ВАЖНО: В продакшене код НЕ должен логироваться или показываться пользователю
    console.log(`Код верификации для ${email}: ${code} (только для демонстрации)`);
    
    // Для демонстрации показываем код в консоли и alert
    // ВАЖНО: В продакшене это должно быть полностью удалено
    if (typeof showNotification === 'function') {
        showNotification('Код верификации', `Код отправлен на ${email}. Для демонстрации код: ${code}`, 'info');
    } else {
        alert(`Код верификации отправлен на ${email}.\nДля демонстрации код: ${code}\n(В продакшене код будет отправлен на email)`);
    }
    
    return { success: true, message: 'Код верификации отправлен на email' };
}

// Отправка кода верификации на телефон (симуляция)
async function sendPhoneVerificationCode(phone) {
    // Проверка rate limit
    const rateLimitCheck = checkRateLimitForRequest(phone, 'phone');
    if (!rateLimitCheck.allowed) {
        return { success: false, message: rateLimitCheck.message };
    }
    
    // В реальном приложении здесь будет отправка SMS через сервер
    const code = generateVerificationCode();
    
    // Шифруем код перед сохранением
    const encryptedCode = await encryptCode(code, phone);
    
    const verificationData = {
        phone,
        encryptedCode, // Сохраняем зашифрованный код вместо открытого
        expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(), // Код действителен 15 минут
        attempts: 0 // Счетчик попыток
    };
    
    // Сохраняем код верификации
    const verifications = JSON.parse(localStorage.getItem('phoneVerifications') || '[]');
    // Удаляем старые коды для этого телефона
    const filtered = verifications.filter(v => v.phone !== phone);
    filtered.push(verificationData);
    localStorage.setItem('phoneVerifications', JSON.stringify(filtered));
    
    // В реальном приложении здесь будет отправка SMS
    // ВАЖНО: В продакшене код НЕ должен логироваться или показываться пользователю
    console.log(`Код верификации для ${phone}: ${code} (только для демонстрации)`);
    
    // Для демонстрации показываем код в консоли и alert
    // ВАЖНО: В продакшене это должно быть полностью удалено
    if (typeof showNotification === 'function') {
        showNotification('Код верификации', `Код отправлен на ${phone}. Для демонстрации код: ${code}`, 'info');
    } else {
        alert(`Код верификации отправлен на ${phone}.\nДля демонстрации код: ${code}\n(В продакшене код будет отправлен через SMS)`);
    }
    
    return { success: true, message: 'Код верификации отправлен на телефон' };
}

// Проверка кода верификации email
async function verifyEmailCode(email, code) {
    // Проверка rate limit
    const rateLimitCheck = checkRateLimitForVerification(email, 'email');
    if (!rateLimitCheck.allowed) {
        return { success: false, message: rateLimitCheck.message };
    }
    
    const verifications = JSON.parse(localStorage.getItem('emailVerifications') || '[]');
    const verification = verifications.find(v => v.email === email);
    
    if (!verification) {
        return { success: false, message: 'Код верификации не найден. Запросите новый код.' };
    }
    
    // Проверка срока действия
    const expiresAt = new Date(verification.expiresAt);
    if (new Date() > expiresAt) {
        // Удаляем истекший код
        const filtered = verifications.filter(v => v.email !== email);
        localStorage.setItem('emailVerifications', JSON.stringify(filtered));
        return { success: false, message: 'Код верификации истек. Запросите новый код.' };
    }
    
    // Расшифровываем код и сравниваем
    const decryptedCode = await decryptCode(verification.encryptedCode, email);
    if (!decryptedCode || decryptedCode !== code) {
        // Увеличиваем счетчик попыток
        verification.attempts = (verification.attempts || 0) + 1;
        const index = verifications.findIndex(v => v.email === email);
        verifications[index] = verification;
        localStorage.setItem('emailVerifications', JSON.stringify(verifications));
        
        return { success: false, message: 'Неверный код верификации' };
    }
    
    // Обновляем статус верификации пользователя
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.email === email);
    
    if (userIndex !== -1) {
        users[userIndex].emailVerified = true;
        users[userIndex].emailVerifiedAt = new Date().toISOString();
        localStorage.setItem('users', JSON.stringify(users));
        
        // Обновляем текущего пользователя в сессии
        const currentUser = getCurrentUser();
        if (currentUser && currentUser.email === email) {
            currentUser.emailVerified = true;
            currentUser.emailVerifiedAt = users[userIndex].emailVerifiedAt;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        }
        
        // Удаляем использованный код
        const filtered = verifications.filter(v => v.email !== email);
        localStorage.setItem('emailVerifications', JSON.stringify(filtered));
        
        // Сбрасываем rate limit при успешной верификации
        resetRateLimit(email, 'email');
        
        return { success: true, message: 'Email успешно верифицирован' };
    }
    
    return { success: false, message: 'Пользователь не найден' };
}

// Проверка кода верификации телефона
async function verifyPhoneCode(phone, code) {
    // Проверка rate limit
    const rateLimitCheck = checkRateLimitForVerification(phone, 'phone');
    if (!rateLimitCheck.allowed) {
        return { success: false, message: rateLimitCheck.message };
    }
    
    const verifications = JSON.parse(localStorage.getItem('phoneVerifications') || '[]');
    const verification = verifications.find(v => v.phone === phone);
    
    if (!verification) {
        return { success: false, message: 'Код верификации не найден. Запросите новый код.' };
    }
    
    // Проверка срока действия
    const expiresAt = new Date(verification.expiresAt);
    if (new Date() > expiresAt) {
        // Удаляем истекший код
        const filtered = verifications.filter(v => v.phone !== phone);
        localStorage.setItem('phoneVerifications', JSON.stringify(filtered));
        return { success: false, message: 'Код верификации истек. Запросите новый код.' };
    }
    
    // Расшифровываем код и сравниваем
    const decryptedCode = await decryptCode(verification.encryptedCode, phone);
    if (!decryptedCode || decryptedCode !== code) {
        // Увеличиваем счетчик попыток
        verification.attempts = (verification.attempts || 0) + 1;
        const index = verifications.findIndex(v => v.phone === phone);
        verifications[index] = verification;
        localStorage.setItem('phoneVerifications', JSON.stringify(verifications));
        
        return { success: false, message: 'Неверный код верификации' };
    }
    
    // Обновляем статус верификации пользователя
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.phone === phone);
    
    if (userIndex !== -1) {
        users[userIndex].phoneVerified = true;
        users[userIndex].phoneVerifiedAt = new Date().toISOString();
        localStorage.setItem('users', JSON.stringify(users));
        
        // Обновляем текущего пользователя в сессии
        const currentUser = getCurrentUser();
        if (currentUser && currentUser.phone === phone) {
            currentUser.phoneVerified = true;
            currentUser.phoneVerifiedAt = users[userIndex].phoneVerifiedAt;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        }
        
        // Удаляем использованный код
        const filtered = verifications.filter(v => v.phone !== phone);
        localStorage.setItem('phoneVerifications', JSON.stringify(filtered));
        
        // Сбрасываем rate limit при успешной верификации
        resetRateLimit(phone, 'phone');
        
        return { success: true, message: 'Телефон успешно верифицирован' };
    }
    
    return { success: false, message: 'Пользователь не найден' };
}

// Проверка статуса верификации пользователя
function getUserVerificationStatus(userId) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.id === userId);
    
    if (!user) {
        return { emailVerified: false, phoneVerified: false };
    }
    
    return {
        emailVerified: user.emailVerified || false,
        phoneVerified: user.phoneVerified || false,
        emailVerifiedAt: user.emailVerifiedAt || null,
        phoneVerifiedAt: user.phoneVerifiedAt || null
    };
}

// Очистка истекших кодов верификации
function cleanupExpiredVerificationCodes() {
    const now = new Date();
    
    // Очистка email кодов
    const emailVerifications = JSON.parse(localStorage.getItem('emailVerifications') || '[]');
    const activeEmailCodes = emailVerifications.filter(v => new Date(v.expiresAt) > now);
    localStorage.setItem('emailVerifications', JSON.stringify(activeEmailCodes));
    
    // Очистка phone кодов
    const phoneVerifications = JSON.parse(localStorage.getItem('phoneVerifications') || '[]');
    const activePhoneCodes = phoneVerifications.filter(v => new Date(v.expiresAt) > now);
    localStorage.setItem('phoneVerifications', JSON.stringify(activePhoneCodes));
}

// Автоматическая очистка при загрузке
if (typeof window !== 'undefined') {
    cleanupExpiredVerificationCodes();
    // Очистка каждые 5 минут
    setInterval(cleanupExpiredVerificationCodes, 5 * 60 * 1000);
}

