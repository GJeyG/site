import { getCachedData, saveCachedData, showError } from './core.js';

export async function registerUser(name, email, phone, password) {
    if (!name || !email || !phone || !password) {
        return { success: false, message: 'Все поля обязательны для заполнения' };
    }

    name = sanitizeHTML(name.trim());
    email = email.trim().toLowerCase();
    phone = phone.trim();

    if (!validateEmail(email)) {
        return { success: false, message: 'Некорректный email адрес' };
    }

    if (!validatePhone(phone)) {
        return { success: false, message: 'Некорректный номер телефона' };
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
        return { success: false, message: passwordValidation.message };
    }

    const users = getCachedData('users');
    if (users.find(u => u.email === email)) {
        return { success: false, message: 'Пользователь с таким email уже существует' };
    }

    const passwordHash = await hashPassword(password);

    const newUser = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        name: escapeHTML(name),
        email: escapeHTML(email),
        phone: escapeHTML(phone),
        passwordHash,
        emailVerified: false,
        phoneVerified: false,
        createdAt: new Date().toISOString(),
        lastLogin: null
    };

    users.push(newUser);
    saveCachedData('users', users);

    const userForSession = { ...newUser };
    delete userForSession.passwordHash;
    localStorage.setItem('currentUser', JSON.stringify(userForSession));

    return { success: true, message: 'Регистрация успешна' };
}

export async function loginUser(email, password) {
    try {
        email = email.trim().toLowerCase();

        if (!email || !password) {
            return { success: false, message: 'Email и пароль обязательны для заполнения' };
        }

        if (!validateEmail(email)) {
            return { success: false, message: 'Некорректный email адрес' };
        }

        const users = getCachedData('users');
        if (!Array.isArray(users)) {
            console.error('Ошибка: users не является массивом', users);
            return { success: false, message: 'Ошибка загрузки данных. Попробуйте позже.' };
        }

        const user = users.find(u => u && u.email === email);
        if (!user) {
            return { success: false, message: 'Неверный email или пароль' };
        }

        if (!user.passwordHash) {
            console.error('Ошибка: у пользователя отсутствует passwordHash', user);
            return { success: false, message: 'Ошибка данных пользователя. Обратитесь в поддержку.' };
        }

        const isValid = await verifyPassword(password, user.passwordHash);

        if (isValid) {
            user.lastLogin = new Date().toISOString();
            const userIndex = users.findIndex(u => u.id === user.id);
            if (userIndex !== -1) {
                users[userIndex] = user;
                saveCachedData('users', users);
            }

            const userForSession = { ...user };
            delete userForSession.passwordHash;
            localStorage.setItem('currentUser', JSON.stringify(userForSession));

            return { success: true, message: 'Вход выполнен успешно' };
        }

        return { success: false, message: 'Неверный email или пароль' };
    } catch (error) {
        console.error('Ошибка входа:', error);
        return { success: false, message: 'Произошла ошибка при входе. Попробуйте позже.' };
    }
}

export function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

export function getCurrentUser() {
    const userStr = localStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
}

export function checkAuth() {
    const user = getCurrentUser();
    const loginLink = document.getElementById('loginLink');
    const registerLink = document.getElementById('registerLink');
    const dashboardLink = document.getElementById('dashboardLink');
    const messagesLink = document.getElementById('messagesLink');
    const logoutLink = document.getElementById('logoutLink');

    if (user) {
        if (loginLink) loginLink.style.display = 'none';
        if (registerLink) registerLink.style.display = 'none';
        if (dashboardLink) dashboardLink.style.display = '';
        if (messagesLink) messagesLink.style.display = '';
        if (logoutLink) logoutLink.style.display = '';
    } else {
        if (loginLink) loginLink.style.display = '';
        if (registerLink) registerLink.style.display = '';
        if (dashboardLink) dashboardLink.style.display = 'none';
        if (messagesLink) messagesLink.style.display = 'none';
        if (logoutLink) logoutLink.style.display = 'none';
    }

    if (typeof initNavigation === 'function') {
        initNavigation();
    } else if (typeof updateNavigationVisibility === 'function') {
        updateNavigationVisibility();
    }
}

if (typeof window !== 'undefined') {
    window.registerUser = registerUser;
    window.loginUser = loginUser;
    window.logout = logout;
    window.getCurrentUser = getCurrentUser;
    window.checkAuth = checkAuth;
    window.showError = showError;
}

