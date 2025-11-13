// ========== СИСТЕМА НАВИГАЦИИ ==========

// Контактная информация
const CONTACT_INFO = {
    phones: ['+375296474494', '+375296045015'],
    email: 'kvarbel0@gmail.com',
    telegram: {
        accounts: ['@jmaxess', '@byejey1']
    }
};

// Показать выбор Telegram аккаунта
function showTelegramMenu(event) {
    event.preventDefault();
    event.stopPropagation();
    
    // Удаляем существующее меню, если есть
    const existingMenu = document.getElementById('telegramMenu');
    if (existingMenu) {
        existingMenu.remove();
        return;
    }
    
    // Создаем меню выбора
    const menu = document.createElement('div');
    menu.id = 'telegramMenu';
    menu.className = 'telegram-menu';
    menu.innerHTML = `
        <div class="telegram-menu-header">
            <span>Выберите аккаунт Telegram:</span>
            <button onclick="document.getElementById('telegramMenu').remove()" class="close-btn">×</button>
        </div>
        <div class="telegram-menu-items">
            <a href="https://t.me/jmaxess" target="_blank" class="telegram-account">
                <span class="telegram-icon">✈</span>
                <span>@jmaxess</span>
            </a>
            <a href="https://t.me/byejey1" target="_blank" class="telegram-account">
                <span class="telegram-icon">✈</span>
                <span>@byejey1</span>
            </a>
        </div>
    `;
    
    // Позиционируем меню относительно кнопки
    const button = event.target.closest('.social-link');
    if (button) {
        const rect = button.getBoundingClientRect();
        menu.style.position = 'fixed';
        menu.style.top = (rect.bottom + 5) + 'px';
        menu.style.left = rect.left + 'px';
        menu.style.zIndex = '10000';
    }
    
    document.body.appendChild(menu);
    
    // Закрываем меню при клике вне его
    setTimeout(() => {
        document.addEventListener('click', function closeMenu(e) {
            if (!menu.contains(e.target) && !button.contains(e.target)) {
                menu.remove();
                document.removeEventListener('click', closeMenu);
            }
        });
    }, 100);
}

// Генерация навигации для всех страниц
function renderNavigation() {
    const user = getCurrentUser();
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    // Определяем активную страницу (улучшенная проверка)
    const isActive = (page) => {
        // Убираем расширение для сравнения
        const currentPageWithoutExt = currentPage.replace(/\.html$/, '');
        const pageWithoutExt = page.replace(/\.html$/, '');
        
        // Проверяем точное совпадение
        if (currentPageWithoutExt === pageWithoutExt || currentPage === page) {
            return 'active';
        }
        
        // Специальные случаи для детальных страниц
        if (page === 'listings.html' && (currentPage.includes('listing-detail') || currentPage.includes('edit-listing') || currentPage.includes('create-listing'))) {
            return '';
        }
        if (page === 'news.html' && currentPage.includes('news-detail')) {
            return '';
        }
        
        return '';
    };
    
    // Получаем текущий язык
    const currentLang = localStorage.getItem('siteLanguage') || 'ru';
    const getText = (key) => {
        if (typeof t === 'function') {
            return t(key, currentLang);
        }
        // Fallback переводы
        const fallback = {
            'home': { ru: 'Главная', en: 'Home' },
            'apartments': { ru: 'Квартиры', en: 'Apartments' },
            'news': { ru: 'Новости', en: 'News' },
            'login': { ru: 'Войти', en: 'Login' },
            'register': { ru: 'Регистрация', en: 'Register' },
            'personalCabinet': { ru: 'Личный кабинет', en: 'Personal Cabinet' },
            'addListing': { ru: 'Добавить объявление', en: 'Add Listing' },
            'messages': { ru: 'Сообщения', en: 'Messages' }
        };
        return fallback[key]?.[currentLang] || fallback[key]?.ru || key;
    };
    
    // Базовые ссылки для всех пользователей
    const baseLinks = [
        { href: 'index.html', text: getText('home'), icon: '', id: 'navHome' },
        { href: 'listings.html', text: getText('apartments'), icon: '', id: 'navListings' },
        { href: 'news.html', text: getText('news'), icon: '', id: 'navNews' }
    ];
    
    // Ссылки для неавторизованных пользователей
    const guestLinks = [
        { href: 'login.html', text: getText('login'), icon: '', id: 'loginLink' },
        { href: 'register.html', text: getText('register'), icon: '', id: 'registerLink' }
    ];
    
    // Ссылки для авторизованных пользователей
    const userLinks = [
        { href: 'dashboard.html', text: getText('personalCabinet'), icon: '', id: 'dashboardLink' },
        { href: 'create-listing.html', text: getText('addListing'), icon: '', id: 'createListingLink' },
        { href: 'messages.html', text: getText('messages'), icon: '', id: 'messagesLink' }
    ];
    
    // Селектор языка
    const currentLangForSelect = localStorage.getItem('siteLanguage') || 'ru';
    const languageSelect = {
        type: 'select',
        id: 'languageSelect',
        options: [
            { value: 'ru', text: '🇷🇺 Русский', name: 'langRussian' },
            { value: 'en', text: '🇬🇧 English', name: 'langEnglish' },
            { value: 'be', text: '🇧🇾 Беларуская', name: 'langBelarusian' },
            { value: 'es', text: '🇪🇸 Español', name: 'langSpanish' },
            { value: 'pl', text: '🇵🇱 Polski', name: 'langPolish' }
        ],
        value: currentLangForSelect,
        onchange: '', // Обработчик добавляется через addEventListener в initNavigation
        title: typeof t === 'function' ? t('language') : 'Language'
    };
    
    // Собираем все ссылки (без "Выйти" - она теперь в меню аккаунта)
    const allLinks = [...baseLinks];
    if (user) {
        allLinks.push(...userLinks);
    } else {
        allLinks.push(...guestLinks);
    }
    // Добавляем селектор языка в конец
    allLinks.push(languageSelect);
    
    // Получаем фото профиля пользователя
    const userAvatar = user && user.avatar ? user.avatar : null;
    
    // Генерируем HTML верхней панели с контактами
    const topBarHTML = `
        <div class="top-bar">
            <div class="container">
                <div class="top-bar-left">
                    <div class="social-links">
                        <a href="https://wa.me/375296474494" target="_blank" class="social-link whatsapp" title="WhatsApp">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                            </svg>
                        </a>
                        <a href="#" onclick="showTelegramMenu(event); return false;" class="social-link telegram" title="Telegram">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                                <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.161l-1.97 9.269c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.295-.6.295-.002 0-.003 0-.005 0l.213-3.054 5.56-5.022c.24-.213-.054-.334-.373-.12l-6.87 4.326-2.96-.924c-.64-.203-.658-.64.135-.954l11.566-4.458c.538-.196 1.006.128.832.941z"/>
                            </svg>
                        </a>
                        <a href="https://www.instagram.com/kvar.tiriminsk?igsh=MTc5b3lzcXo0bHJndA==" target="_blank" class="social-link instagram" title="Instagram">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                            </svg>
                        </a>
                    </div>
                </div>
                <div class="top-bar-center">
                    <div class="contact-info">
                        <div class="phone-numbers">
                            ${CONTACT_INFO.phones.map(phone => `
                                <a href="tel:${phone.replace(/\s/g, '')}" class="phone-link">${phone}</a>
                            `).join('')}
                        </div>
                        <a href="mailto:${CONTACT_INFO.email}" class="email-link">${CONTACT_INFO.email}</a>
                    </div>
                </div>
                <div class="top-bar-right">
                    ${user ? `
                        <div class="account-button" id="accountButton" onclick="openAccountSettings()">
                            ${userAvatar ? `
                                <img src="${userAvatar}" alt="Профиль" class="account-avatar" loading="lazy">
                            ` : `
                                <div class="account-avatar-placeholder">${user.name ? user.name.charAt(0).toUpperCase() : 'А'}</div>
                            `}
                        </div>
                    ` : ''}
                </div>
            </div>
        </div>
    `;
    
    // Генерируем HTML основной навигации
    const navHTML = `
        <header>
            ${topBarHTML}
            <div class="main-header">
                <div class="container">
                    <div class="logo">
                        <a href="index.html" style="text-decoration: none; color: inherit; display: block; width: 100%; overflow: hidden;">
                            <div class="logo-marquee">
                                <h1 class="logo-text">СУТОЧНАЯ АРЕНДА • САМЫЕ НИЗКИЕ ЦЕНЫ • БЕЗОПАСНОЕ БРОНИРОВАНИЕ • БЫСТРЫЙ ПОИСК • ПОДДЕРЖКА 24/7 • СУТОЧНАЯ АРЕНДА • САМЫЕ НИЗКИЕ ЦЕНЫ • БЕЗОПАСНОЕ БРОНИРОВАНИЕ • БЫСТРЫЙ ПОИСК • ПОДДЕРЖКА 24/7 • СУТОЧНАЯ АРЕНДА • САМЫЕ НИЗКИЕ ЦЕНЫ • БЕЗОПАСНОЕ БРОНИРОВАНИЕ • БЫСТРЫЙ ПОИСК • ПОДДЕРЖКА 24/7 • СУТОЧНАЯ АРЕНДА • САМЫЕ НИЗКИЕ ЦЕНЫ • БЕЗОПАСНОЕ БРОНИРОВАНИЕ • БЫСТРЫЙ ПОИСК • ПОДДЕРЖКА 24/7 • </h1>
                            </div>
                        </a>
                    </div>
                    <nav class="main-nav">
                        <!-- Бургер-иконка в правом верхнем углу -->
                        <button class="burger-menu-btn" id="burgerMenuBtn" aria-label="Меню">
                            <span class="burger-line"></span>
                            <span class="burger-line"></span>
                            <span class="burger-line"></span>
                        </button>
                        <!-- Десктопная навигация (скрывается на мобильных) -->
                        <ul class="nav-list desktop-nav" id="navList">
                            ${allLinks.map(link => {
                                if (link.type === 'select') {
                                    return `
                                        <li>
                                            <select class="nav-link language-select" 
                                                    id="${link.id}"
                                                    onchange="${link.onchange || ''}"
                                                    title="${link.title || ''}">
                                                ${link.options.map(opt => {
                                                    let optText = opt.text;
                                                    if (typeof t === 'function' && typeof opt.name === 'string') {
                                                        try {
                                                            optText = t(opt.name, opt.value);
                                                        } catch (e) {
                                                            console.warn('Ошибка перевода опции языка:', e);
                                                            optText = opt.text;
                                                        }
                                                    }
                                                    return `<option value="${opt.value}" ${opt.value === link.value ? 'selected' : ''}>${optText}</option>`;
                                                }).join('')}
                                            </select>
                                        </li>
                                    `;
                                } else if (link.type === 'button') {
                                    return `
                                        <li>
                                            <button class="nav-link" 
                                                    id="${link.id}"
                                                    onclick="${link.onclick || ''}"
                                                    title="${link.text}">
                                                <span class="nav-icon">${link.icon}</span>
                                                <span class="nav-text">${link.text}</span>
                                            </button>
                                        </li>
                                    `;
                                } else {
                                    return `
                                        <li>
                                            <a href="${link.href}" 
                                               class="nav-link ${isActive(link.href)}" 
                                               id="${link.id}"
                                               ${link.onclick ? `onclick="${link.onclick}; return false;"` : ''}>
                                                <span class="nav-icon">${link.icon}</span>
                                                <span class="nav-text">${link.text}</span>
                                                ${link.id === 'messagesLink' ? `<span id="notificationBadge" class="notif-badge" style="display:none;">0</span>` : ''}
                                            </a>
                                        </li>
                                    `;
                                }
                            }).filter(linkHTML => {
                                // Фильтруем любые элементы с текстом "tea"
                                return linkHTML && !linkHTML.toLowerCase().includes('tea');
                            }).join('')}
                        </ul>
                    </nav>
                </div>
            </div>
        </header>
        <!-- Боковое меню (бургер-меню) -->
        <div class="burger-menu-overlay" id="burgerMenuOverlay">
            <div class="burger-menu-container" id="burgerMenuContainer">
                <div class="burger-menu-header">
                    <h2>Меню</h2>
                    <button class="burger-menu-close" id="burgerMenuClose" aria-label="Закрыть меню">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>
                <nav class="burger-menu-nav">
                    <ul class="burger-menu-list">
                        ${allLinks.map(link => {
                            if (link.type === 'select') {
                                return `
                                    <li class="burger-menu-item">
                                        <label class="burger-menu-label">${link.title || 'Язык'}</label>
                                        <select class="burger-menu-select" 
                                                id="burger${link.id}">
                                            ${link.options.map(opt => {
                                                let optText = opt.text;
                                                if (typeof t === 'function' && typeof opt.name === 'string') {
                                                    try {
                                                        optText = t(opt.name, opt.value);
                                                    } catch (e) {
                                                        optText = opt.text;
                                                    }
                                                }
                                                return `<option value="${opt.value}" ${opt.value === link.value ? 'selected' : ''}>${optText}</option>`;
                                            }).join('')}
                                        </select>
                                    </li>
                                `;
                            } else {
                                return `
                                    <li class="burger-menu-item">
                                        <a href="${link.href}" 
                                           class="burger-menu-link ${isActive(link.href)}" 
                                           id="burger${link.id}">
                                            <span class="burger-menu-link-text">${link.text}</span>
                                            ${link.id === 'messagesLink' ? `<span id="burgerNotificationBadge" class="burger-notif-badge" style="display:none;">0</span>` : ''}
                                        </a>
                                    </li>
                                `;
                            }
                        }).filter(linkHTML => {
                            // Фильтруем любые элементы с текстом "tea"
                            return linkHTML && !linkHTML.toLowerCase().includes('tea');
                        }).join('')}
                    </ul>
                </nav>
            </div>
        </div>
    `;
    
    return navHTML;
}

// Инициализация навигации
function initNavigation() {
    // Проверяем, есть ли header
    let headerContainer = document.querySelector('header');
    
    // Если header не найден, создаем его
    if (!headerContainer) {
        headerContainer = document.createElement('header');
        document.body.insertBefore(headerContainer, document.body.firstChild);
    }
    
    // Заменяем существующий header новой навигацией
    headerContainer.outerHTML = renderNavigation();
    
    // Небольшая задержка для гарантии, что DOM обновился
    setTimeout(() => {
        // Удаляем любые элементы с текстом "tea" из навигации
        const navList = document.getElementById('navList');
        if (navList) {
            const allNavItems = Array.from(navList.querySelectorAll('li, a, button, select, span'));
            allNavItems.forEach(item => {
                if (item.textContent && item.textContent.toLowerCase().trim() === 'tea') {
                    // Находим родительский элемент и удаляем его
                    const parent = item.closest('li') || item.parentElement;
                    if (parent) {
                        parent.remove();
                    } else {
                        item.remove();
                    }
                }
            });
        }
        
        // Добавляем обработчик для селектора языка
        const langSelect = document.getElementById('languageSelect');
        if (langSelect) {
            // Удаляем старый обработчик, если есть
            langSelect.onchange = null;
            // Добавляем новый обработчик
            // Удаляем все предыдущие обработчики
            const newLangSelect = langSelect.cloneNode(true);
            langSelect.parentNode.replaceChild(newLangSelect, langSelect);
            
            // Добавляем обработчик на новый элемент
            newLangSelect.addEventListener('change', function(e) {
                const langCode = e.target.value;
                console.log('Смена языка на:', langCode);
                
                // Пробуем вызвать функцию с небольшой задержкой для гарантии загрузки
                const tryChangeLanguage = () => {
                    if (typeof window.changeLanguage === 'function') {
                        const result = window.changeLanguage(langCode);
                        console.log('Результат смены языка:', result);
                        return true;
                    } else if (typeof changeLanguage === 'function') {
                        const result = changeLanguage(langCode);
                        console.log('Результат смены языка:', result);
                        return true;
                    } else if (typeof window.setLanguage === 'function') {
                        console.log('Используем setLanguage напрямую');
                        window.setLanguage(langCode);
                        // Обновляем селектор
                        if (e.target) {
                            e.target.value = langCode;
                        }
                        // Обновляем навигацию
                        if (typeof translateNavigation === 'function') {
                            translateNavigation();
                        }
                        return true;
                    }
                    return false;
                };
                
                if (!tryChangeLanguage()) {
                    // Если функция еще не загружена, ждем и пробуем несколько раз
                    let attempts = 0;
                    const maxAttempts = 10;
                    const checkInterval = setInterval(() => {
                        attempts++;
                        if (tryChangeLanguage()) {
                            clearInterval(checkInterval);
                        } else if (attempts >= maxAttempts) {
                            clearInterval(checkInterval);
                            console.error('Функция changeLanguage не найдена после', maxAttempts, 'попыток');
                            // Используем setLanguage напрямую как последний вариант
                            if (typeof window.setLanguage === 'function') {
                                window.setLanguage(langCode);
                                // Обновляем селектор
                                if (e.target) {
                                    e.target.value = langCode;
                                }
                                // Обновляем навигацию
                                if (typeof window.translateNavigation === 'function') {
                                    window.translateNavigation();
                                }
                            } else {
                                alert('Ошибка: функция смены языка не загружена. Пожалуйста, обновите страницу.');
                            }
                        }
                    }, 50);
                }
            });
        }
        
        // Инициализируем бургер-меню с небольшой задержкой для гарантии, что DOM готов
        setTimeout(() => {
            initBurgerMenu();
        }, 50);
        
        // Инициализируем мобильное меню (старая версия)
        initMobileMenu();
        
        // Обновляем видимость элементов в зависимости от авторизации
        updateNavigationVisibility();

        // Обновляем бейдж непрочитанных сообщений
        try {
            const user = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
            if (user && typeof updateNotificationBadge === 'function') {
                updateNotificationBadge(user.id);
            }
        } catch (e) {
            console.warn('Не удалось обновить бейдж уведомлений:', e);
        }
    }, 10);
}

// Обновление видимости элементов навигации
function updateNavigationVisibility() {
    const user = getCurrentUser();
    const loginLink = document.getElementById('loginLink');
    const registerLink = document.getElementById('registerLink');
    const dashboardLink = document.getElementById('dashboardLink');
    const messagesLink = document.getElementById('messagesLink');
    const createListingLink = document.getElementById('createListingLink');
    
    if (user) {
        // Скрываем ссылки для гостей
        if (loginLink) loginLink.style.display = 'none';
        if (registerLink) registerLink.style.display = 'none';
        // Показываем ссылки для пользователей
        if (dashboardLink) dashboardLink.style.display = '';
        if (messagesLink) messagesLink.style.display = '';
        if (createListingLink) createListingLink.style.display = '';
    } else {
        // Показываем ссылки для гостей
        if (loginLink) loginLink.style.display = '';
        if (registerLink) registerLink.style.display = '';
        // Скрываем ссылки для пользователей
        if (dashboardLink) dashboardLink.style.display = 'none';
        if (messagesLink) messagesLink.style.display = 'none';
        if (createListingLink) createListingLink.style.display = 'none';
    }
}

// Состояние бургер-меню (флаг для предотвращения конфликтов)
let burgerMenuState = {
    isOpen: false,
    isAnimating: false,
    handlersAttached: false
};

// Глобальный флаг для предотвращения множественной инициализации обработчика Escape
if (typeof window.__burgerMenuEscapeHandlerAdded === 'undefined') {
    window.__burgerMenuEscapeHandlerAdded = false;
}

// Функции для бургер-меню
function openBurgerMenu() {
    // Защита от множественных вызовов во время анимации или если уже открыто
    if (burgerMenuState.isAnimating || burgerMenuState.isOpen) {
        return;
    }
    
    const overlay = document.getElementById('burgerMenuOverlay');
    const container = document.getElementById('burgerMenuContainer');
    const burgerBtn = document.getElementById('burgerMenuBtn');
    
    if (!overlay || !container) {
        return;
    }
    
    // Устанавливаем состояние СРАЗУ (до манипуляций с DOM)
    burgerMenuState.isOpen = true;
    burgerMenuState.isAnimating = true;
    
    // Блокируем прокрутку страницы
    document.body.style.overflow = 'hidden';
    
    // Обновляем состояние бургер-кнопки
    if (burgerBtn) {
        burgerBtn.classList.add('active');
    }
    
    // Добавляем классы активации для запуска анимации
    overlay.classList.add('active');
    container.classList.add('active');
    
    // Принудительный reflow для применения классов
    void overlay.offsetHeight;
    void container.offsetHeight;
    
    // Сбрасываем флаг анимации после завершения CSS-анимации (300ms)
    setTimeout(function() {
        if (burgerMenuState.isOpen) {
            burgerMenuState.isAnimating = false;
        }
    }, 310);
}

function closeBurgerMenu() {
    // Защита от множественных вызовов во время анимации или если уже закрыто
    if (burgerMenuState.isAnimating || !burgerMenuState.isOpen) {
        return;
    }
    
    const overlay = document.getElementById('burgerMenuOverlay');
    const container = document.getElementById('burgerMenuContainer');
    const burgerBtn = document.getElementById('burgerMenuBtn');
    
    if (!overlay || !container) {
        // Сбрасываем состояние если элементы не найдены
        burgerMenuState.isOpen = false;
        burgerMenuState.isAnimating = false;
        document.body.style.overflow = '';
        return;
    }
    
    // Устанавливаем состояние СРАЗУ (до манипуляций с DOM)
    burgerMenuState.isOpen = false;
    burgerMenuState.isAnimating = true;
    
    // Обновляем состояние бургер-кнопки сразу
    if (burgerBtn) {
        burgerBtn.classList.remove('active');
    }
    
    // Убираем классы активации для запуска анимации закрытия
    overlay.classList.remove('active');
    container.classList.remove('active');
    
    // Принудительный reflow для применения удаления классов
    void overlay.offsetHeight;
    void container.offsetHeight;
    
    // Возвращаем прокрутку и сбрасываем флаг анимации после завершения анимации
    setTimeout(function() {
        // Проверяем, что меню все еще должно быть закрыто
        if (!burgerMenuState.isOpen) {
            document.body.style.overflow = '';
        }
        
        // Всегда сбрасываем флаг анимации
        burgerMenuState.isAnimating = false;
        
        // Возвращаем фокус на бургер-кнопку
        if (burgerBtn && !burgerMenuState.isOpen) {
            try {
                burgerBtn.focus();
            } catch (e) {
                // Игнорируем ошибки фокуса
            }
        }
    }, 310); // Синхронизировано с длительностью CSS-анимации (300ms)
}

// Функция для проверки состояния меню
function isBurgerMenuOpen() {
    return burgerMenuState.isOpen && !burgerMenuState.isAnimating;
}

// Переключение состояния меню
function toggleBurgerMenu() {
    // Предотвращаем переключение во время анимации
    if (burgerMenuState.isAnimating) {
        return;
    }
    
    // Используем внутреннее состояние вместо проверки DOM
    if (burgerMenuState.isOpen) {
        closeBurgerMenu();
    } else {
        openBurgerMenu();
    }
}

// Инициализация бургер-меню
function initBurgerMenu() {
    // Предотвращаем повторное добавление обработчиков
    if (burgerMenuState.handlersAttached) {
        return;
    }
    
    const burgerBtn = document.getElementById('burgerMenuBtn');
    const closeBtn = document.getElementById('burgerMenuClose');
    const overlay = document.getElementById('burgerMenuOverlay');
    const container = document.getElementById('burgerMenuContainer');
    
    if (!burgerBtn || !overlay || !container) {
        console.warn('Не все элементы бургер-меню найдены');
        // Повторная попытка через небольшой интервал
        setTimeout(() => {
            if (!burgerMenuState.handlersAttached) {
                initBurgerMenu();
            }
        }, 100);
        return;
    }
    
    // Удаляем старые обработчики через клонирование элементов
    const newBurgerBtn = burgerBtn.cloneNode(true);
    burgerBtn.parentNode.replaceChild(newBurgerBtn, burgerBtn);
    
    // Обработчик клика на бургер-кнопку - простое переключение состояния
    newBurgerBtn.addEventListener('click', function burgerBtnClickHandler(e) {
        e.preventDefault();
        e.stopPropagation();
        
        // Игнорируем клики во время анимации
        if (burgerMenuState.isAnimating) {
            return;
        }
        
        // Переключаем состояние напрямую из объекта состояния
        if (burgerMenuState.isOpen) {
            closeBurgerMenu();
        } else {
            openBurgerMenu();
        }
    }, false);
    
    // Обработчик клика на кнопку закрытия
    if (closeBtn) {
        const newCloseBtn = closeBtn.cloneNode(true);
        closeBtn.parentNode.replaceChild(newCloseBtn, closeBtn);
        
        newCloseBtn.addEventListener('click', function closeBtnClickHandler(e) {
            e.preventDefault();
            e.stopPropagation();
            
            // Закрываем меню, если оно открыто и не идет анимация
            if (burgerMenuState.isOpen && !burgerMenuState.isAnimating) {
                closeBurgerMenu();
            }
        }, false);
    }
    
    // Закрытие при клике вне меню (на overlay) - проверяем, что клик именно на overlay
    overlay.addEventListener('click', function overlayClickHandler(e) {
        // Закрываем только если клик был именно на overlay (не на контейнере или его дочерних элементах)
        if (e.target === overlay) {
            e.preventDefault();
            e.stopPropagation();
            
            if (!burgerMenuState.isAnimating && burgerMenuState.isOpen) {
                closeBurgerMenu();
            }
        }
    }, false);
    
    // Обработка кликов внутри контейнера - делегирование событий
    container.addEventListener('click', function containerClickHandler(e) {
        // Останавливаем всплытие кликов из контейнера к overlay
        e.stopPropagation();
        
        // Обрабатываем клики на ссылках
        const link = e.target.closest('a.burger-menu-link');
        if (link) {
            // Проверяем, что это не кнопка закрытия и не заголовок
            if (!link.closest('.burger-menu-close') && !link.closest('.burger-menu-header')) {
                const menuItem = link.closest('.burger-menu-item');
                // Проверяем, что это не селектор языка
                if (!menuItem || !menuItem.querySelector('.burger-menu-select')) {
                    // Закрываем меню после небольшой задержки для корректной навигации
                    if (!burgerMenuState.isAnimating && burgerMenuState.isOpen) {
                        setTimeout(function() {
                            if (burgerMenuState.isOpen) {
                                closeBurgerMenu();
                            }
                        }, 150);
                    }
                }
            }
        }
    }, false);
    
    // Инициализируем начальное состояние меню (скрыто)
    // Убеждаемся, что классы active удалены для начального состояния
    overlay.classList.remove('active');
    container.classList.remove('active');
    // Убираем любые inline стили, которые могут конфликтовать с CSS
    overlay.removeAttribute('style');
    container.removeAttribute('style');
    
    // Отмечаем, что обработчики прикреплены
    burgerMenuState.handlersAttached = true;
    
    // Закрытие при нажатии Escape - добавляем один раз глобально
    if (!window.__burgerMenuEscapeHandlerAdded) {
        document.addEventListener('keydown', function escapeKeyHandler(e) {
            if ((e.key === 'Escape' || e.keyCode === 27) && burgerMenuState.isOpen && !burgerMenuState.isAnimating) {
                e.preventDefault();
                closeBurgerMenu();
            }
        }, false);
        window.__burgerMenuEscapeHandlerAdded = true;
    }
    
    // Сбрасываем состояние при изменении размера окна (один обработчик)
    if (!window.__burgerMenuResizeHandlerAdded) {
        let resizeTimer;
        window.addEventListener('resize', function resizeHandler() {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function() {
                if (window.innerWidth > 768 && burgerMenuState.isOpen && !burgerMenuState.isAnimating) {
                    closeBurgerMenu();
                }
            }, 250);
        }, false);
        window.__burgerMenuResizeHandlerAdded = true;
    }
    
    // Синхронизация селектора языка в бургер-меню с основным
    setTimeout(() => {
        const burgerLangSelect = document.getElementById('burgerlanguageSelect');
        const mainLangSelect = document.getElementById('languageSelect');
        
        if (burgerLangSelect && mainLangSelect) {
            // Удаляем старые обработчики
            const newBurgerLangSelect = burgerLangSelect.cloneNode(true);
            burgerLangSelect.parentNode.replaceChild(newBurgerLangSelect, burgerLangSelect);
            
            newBurgerLangSelect.addEventListener('change', function(e) {
                e.stopPropagation();
                if (mainLangSelect) {
                    mainLangSelect.value = this.value;
                    // Вызываем обработчик изменения языка
                    const changeEvent = new Event('change', { bubbles: true, cancelable: true });
                    mainLangSelect.dispatchEvent(changeEvent);
                }
                // Закрываем бургер-меню после выбора языка
                setTimeout(() => {
                    closeBurgerMenu();
                }, 200);
            });
            
            // Синхронизация в обратную сторону (обновляем бургер-селектор при изменении основного)
            const syncLanguageSelects = () => {
                const burgerSelect = document.getElementById('burgerlanguageSelect');
                if (burgerSelect && mainLangSelect && burgerSelect.value !== mainLangSelect.value) {
                    burgerSelect.value = mainLangSelect.value;
                }
            };
            
            // Синхронизируем при изменении основного селектора
            if (mainLangSelect) {
                mainLangSelect.addEventListener('change', syncLanguageSelects);
            }
            
            // Первоначальная синхронизация
            syncLanguageSelects();
        }
    }, 150);
    
    // Обновляем бейдж уведомлений в бургер-меню при изменении
    const updateBurgerBadge = () => {
        const mainBadge = document.getElementById('notificationBadge');
        const burgerBadge = document.getElementById('burgerNotificationBadge');
        if (mainBadge && burgerBadge) {
            burgerBadge.textContent = mainBadge.textContent;
            burgerBadge.style.display = mainBadge.style.display;
        }
    };
    
    // Наблюдаем за изменениями основного бейджа
    setTimeout(() => {
        const mainBadge = document.getElementById('notificationBadge');
        if (mainBadge) {
            const observer = new MutationObserver(updateBurgerBadge);
            observer.observe(mainBadge, { 
                childList: true, 
                attributes: true, 
                attributeFilter: ['style'],
                characterData: true
            });
            // Первоначальное обновление
            updateBurgerBadge();
        }
    }, 200);
}

// Инициализация мобильного меню (старая версия - оставляем для совместимости)
function initMobileMenu() {
    const toggle = document.getElementById('mobileMenuToggle');
    const navList = document.getElementById('navList');
    
    if (toggle && navList) {
        toggle.addEventListener('click', () => {
            navList.classList.toggle('active');
            toggle.classList.toggle('active');
        });
        
        // Закрываем меню при клике на ссылку
        const links = navList.querySelectorAll('a, button');
        links.forEach(link => {
            link.addEventListener('click', (e) => {
                // Проверяем, что это не селектор языка
                if (!link.closest('select')) {
                    navList.classList.remove('active');
                    toggle.classList.remove('active');
                }
            });
        });
        
        // Закрываем меню при клике вне его
        document.addEventListener('click', (e) => {
            if (!navList.contains(e.target) && !toggle.contains(e.target)) {
                navList.classList.remove('active');
                toggle.classList.remove('active');
            }
        });
    }
}

// Добавляем стили для навигации, если их еще нет
function addNavigationStyles() {
    if (document.getElementById('navigationStyles')) return;
    
    const style = document.createElement('style');
    style.id = 'navigationStyles';
    style.textContent = `
        /* Верхняя панель с контактами */
        .top-bar {
            background: #2c2c2c;
            color: white;
            padding: 0.75rem 0;
            font-size: 0.9rem;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .top-bar .container {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 1rem;
        }
        
        .top-bar-left {
            display: flex;
            align-items: center;
            gap: 0.75rem;
        }
        
        .social-links {
            display: flex;
            gap: 0.5rem;
            align-items: center;
        }
        
        .social-link {
            width: 36px;
            height: 36px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            text-decoration: none;
            transition: transform 0.2s;
            position: relative;
        }
        
        .social-link:hover {
            transform: scale(1.1);
        }
        
        .social-link.whatsapp {
            background: #25D366;
        }
        
        .social-link.telegram {
            background: #0088cc;
        }
        
        .social-link.instagram {
            background: linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%);
        }
        
        .social-link svg {
            width: 20px;
            height: 20px;
        }
        
        .top-bar-center {
            flex: 1;
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 1.5rem;
            flex-wrap: wrap;
        }
        
        .contact-info {
            display: flex;
            align-items: center;
            gap: 1.5rem;
            flex-wrap: wrap;
        }
        
        .work-hours {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-size: 0.85rem;
        }
        
        .work-hours-dot {
            color: #ef4444;
            font-size: 0.5rem;
        }
        
        .phone-numbers {
            display: flex;
            gap: 1rem;
            align-items: center;
            flex-wrap: wrap;
        }
        
        .phone-link {
            color: white;
            text-decoration: none;
            font-weight: 600;
            font-size: 1.1rem;
            transition: color 0.2s;
        }
        
        .phone-link:hover {
            color: #25D366;
        }
        
        .email-link {
            color: white;
            text-decoration: none;
            font-size: 0.9rem;
            transition: color 0.2s;
        }
        
        .email-link:hover {
            color: #0088cc;
        }
        
        .top-bar-right {
            display: flex;
            align-items: center;
        }
        
        .account-button {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            cursor: pointer;
            padding: 0.5rem;
            border-radius: 6px;
            transition: background 0.2s;
            margin-right: 1rem;
        }
        
        .account-button:hover {
            background: rgba(255, 255, 255, 0.1);
        }
        
        .account-text {
            font-size: 0.85rem;
            line-height: 1.2;
            text-align: right;
            white-space: nowrap;
            color: white;
            font-weight: 500;
            max-width: 150px;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        
        .account-avatar {
            width: 32px;
            height: 32px;
            border-radius: 50%;
            object-fit: cover;
            border: 2px solid white;
        }
        
        .account-avatar-placeholder {
            width: 32px;
            height: 32px;
            border-radius: 50%;
            background: #0088cc;
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 600;
            font-size: 0.9rem;
            border: 2px solid white;
        }
        
        .menu-button {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            cursor: pointer;
        }
        
        .menu-text {
            font-size: 0.75rem;
            line-height: 1.2;
            text-align: right;
            white-space: nowrap;
        }
        
        .hamburger-menu {
            display: flex;
            flex-direction: column;
            gap: 8px;
            background: transparent;
            border: none;
            cursor: pointer;
            padding: 0.5rem;
        }
        
        .hamburger-menu span {
            width: 25px;
            height: 3px;
            background: white;
            border-radius: 2px;
            transition: all 0.3s;
        }
        
        .hamburger-menu.active span:nth-child(1) {
            transform: rotate(45deg) translate(5px, 5px);
        }
        
        .hamburger-menu.active span:nth-child(2) {
            opacity: 0;
        }
        
        .hamburger-menu.active span:nth-child(3) {
            transform: rotate(-45deg) translate(7px, -6px);
        }
        
        /* Меню выбора Telegram */
        .telegram-menu {
            background: white;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            padding: 0.5rem;
            min-width: 200px;
            z-index: 10000;
        }
        
        .telegram-menu-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 0.5rem;
            border-bottom: 1px solid #e5e5e5;
            margin-bottom: 0.5rem;
            font-size: 0.85rem;
            color: #333;
        }
        
        .close-btn {
            background: none;
            border: none;
            font-size: 1.5rem;
            cursor: pointer;
            color: #666;
            padding: 0;
            width: 24px;
            height: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .close-btn:hover {
            color: #000;
        }
        
        .telegram-menu-items {
            display: flex;
            flex-direction: column;
            gap: 0.25rem;
        }
        
        .telegram-account {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            padding: 0.75rem;
            text-decoration: none;
            color: #333;
            border-radius: 6px;
            transition: background 0.2s;
        }
        
        .telegram-account:hover {
            background: #f0f0f0;
        }
        
        .telegram-icon {
            color: #0088cc;
            font-size: 1.2rem;
        }
        
        /* Модальное окно настроек аккаунта */
        .account-modal {
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            z-index: 10000;
            align-items: center;
            justify-content: center;
            padding: 1rem;
        }
        
        .account-modal.active {
            display: flex;
        }
        
        .account-modal-content {
            background: var(--bg-primary);
            border-radius: 12px;
            padding: 2rem;
            max-width: 500px;
            width: 100%;
            max-height: 90vh;
            overflow-y: auto;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
            position: relative;
        }
        
        .account-modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1.5rem;
            padding-bottom: 1rem;
            border-bottom: 1px solid var(--border-color);
        }
        
        .account-modal-header h2 {
            margin: 0;
            color: var(--primary-color);
            font-size: 1.5rem;
        }
        
        .close-modal-btn {
            background: none;
            border: none;
            font-size: 1.5rem;
            cursor: pointer;
            color: var(--text-secondary);
            padding: 0;
            width: 32px;
            height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            transition: background 0.2s;
        }
        
        .close-modal-btn:hover {
            background: var(--bg-secondary);
            color: var(--text-primary);
        }
        
        .profile-photo-section {
            text-align: center;
            margin-bottom: 2rem;
        }
        
        .profile-photo-preview {
            width: 120px;
            height: 120px;
            border-radius: 50%;
            object-fit: cover;
            border: 3px solid var(--primary-color);
            margin: 0 auto 1rem;
            display: block;
        }
        
        .profile-photo-placeholder {
            width: 120px;
            height: 120px;
            border-radius: 50%;
            background: var(--bg-secondary);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 3rem;
            margin: 0 auto 1rem;
            border: 3px solid var(--primary-color);
            color: var(--text-primary);
        }
        
        .photo-upload-btn {
            display: inline-block;
            padding: 0.75rem 1.5rem;
            background: var(--primary-color);
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 0.9rem;
            transition: background 0.2s;
        }
        
        .photo-upload-btn:hover {
            background: var(--accent-hover);
        }
        
        .photo-upload-input {
            display: none;
        }
        
        .account-settings-form {
            display: flex;
            flex-direction: column;
            gap: 1.5rem;
        }
        
        .account-settings-form .form-group {
            margin: 0;
        }
        
        .account-settings-form .form-group label {
            display: block;
            margin-bottom: 0.5rem;
            color: var(--text-primary);
            font-weight: 500;
        }
        
        .account-settings-form .form-group input {
            width: 100%;
            padding: 0.75rem;
            border: 1px solid var(--border-color);
            border-radius: 6px;
            background: var(--bg-primary);
            color: var(--text-primary);
            font-size: 1rem;
            box-sizing: border-box;
        }
        
        .form-actions {
            display: flex;
            gap: 1rem;
            margin-top: 1rem;
        }
        
        .account-modal .btn-primary {
            flex: 1;
            padding: 0.75rem;
            background: var(--primary-color);
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 1rem;
            font-weight: 500;
            transition: background 0.2s;
        }
        
        .account-modal .btn-primary:hover {
            background: var(--accent-hover);
        }
        
        .account-modal .btn-secondary {
            flex: 1;
            padding: 0.75rem;
            background: var(--bg-secondary);
            color: var(--text-primary);
            border: 1px solid var(--border-color);
            border-radius: 6px;
            cursor: pointer;
            font-size: 1rem;
            transition: background 0.2s;
        }
        
        .account-modal .btn-secondary:hover {
            background: var(--bg-tertiary);
        }
        
        .btn-logout:hover {
            background: #dc2626 !important;
        }
        
        /* Основная навигация */
        header {
            background: var(--bg-primary);
            border-bottom: 1px solid var(--border-color);
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
            position: sticky;
            top: 0;
            z-index: 1000;
        }
        
        .main-header {
            padding: 1rem 0;
        }
        
        .main-header .container {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: nowrap;
            gap: 1rem;
            position: relative;
            width: 100%;
            overflow: hidden;
            padding-left: 20px;
            padding-right: 0;
        }
        
        /* Кнопка меню прижата к правому краю header */
        .main-header .container > .main-nav {
            margin-right: 0;
            padding-right: 20px;
        }
        
        .logo {
            flex: 1;
            min-width: 0;
            overflow: hidden;
            position: relative;
            height: auto;
            max-width: calc(100% - 70px);
        }
        
        .logo a {
            display: block;
            width: 100%;
            overflow: hidden;
            text-decoration: none;
            color: inherit;
        }
        
        .logo-marquee {
            width: 100%;
            overflow: hidden;
            position: relative;
            white-space: nowrap;
            display: block;
            height: auto;
            /* Плавное затухание по краям для эффекта бегущей строки */
            mask-image: linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%);
            -webkit-mask-image: linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%);
        }
        
        .logo-text {
            margin: 0;
            font-size: 3.5rem;
            color: var(--primary-color);
            font-weight: 700;
            display: inline-block;
            white-space: nowrap;
            animation: marquee 45s linear infinite;
            padding: 0.5rem 0;
            line-height: 1.3;
            letter-spacing: 4px;
            text-transform: uppercase;
            /* Оптимизация производительности анимации */
            will-change: transform;
            backface-visibility: hidden;
            -webkit-backface-visibility: hidden;
            transform: translateZ(0);
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
        }
        
        @keyframes marquee {
            0% {
                transform: translateX(0);
            }
            100% {
                transform: translateX(-50%);
            }
        }
        
        /* Останавливаем анимацию при наведении */
        .logo:hover .logo-text {
            animation-play-state: paused;
        }
        
        .main-nav {
            display: flex;
            align-items: center;
            gap: 1rem;
            flex: 0 0 auto;
            justify-content: flex-end;
            margin-left: auto;
        }
        
        .nav-list {
            display: flex;
            list-style: none;
            margin: 0;
            padding: 0;
            gap: 0.75rem;
            align-items: center;
            flex-wrap: wrap;
            justify-content: flex-end;
        }
        
        .nav-list li {
            display: flex;
            align-items: center;
        }
        
        .nav-link {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            padding: 0.5rem 1rem;
            text-decoration: none;
            color: var(--text-primary);
            border-radius: 6px;
            transition: all 0.2s;
            background: transparent;
            border: none;
            cursor: pointer;
            font-size: 0.95rem;
            font-family: inherit;
        }
        
        .nav-link:hover {
            background: var(--bg-secondary);
            color: var(--primary-color);
        }
        
        .nav-link.active {
            background: var(--primary-color);
            color: white;
        }
        
        .nav-link.active:hover {
            background: var(--accent-hover);
        }
        
        .nav-icon {
            font-size: 1.1rem;
        }
        
        .nav-text {
            white-space: nowrap;
        }
        .notif-badge {
            display: inline-block;
            min-width: 16px;
            height: 16px;
            padding: 0 4px;
            margin-left: 6px;
            border-radius: 8px;
            background: #ef4444;
            color: #fff;
            font-size: 11px;
            line-height: 16px;
            text-align: center;
            font-weight: 700;
        }
        
        .user-info {
            display: flex;
            align-items: center;
            padding: 0.5rem 1rem;
            background: var(--bg-secondary);
            border-radius: 6px;
            margin-left: 0.5rem;
        }
        
        .user-name {
            color: var(--text-primary);
            font-weight: 500;
            font-size: 0.9rem;
        }
        
        /* Мобильное меню */
        .mobile-menu-toggle {
            display: none;
            flex-direction: column;
            gap: 4px;
            background: transparent;
            border: none;
            cursor: pointer;
            padding: 0.5rem;
            z-index: 1001;
        }
        
        .mobile-menu-toggle span {
            width: 25px;
            height: 3px;
            background: var(--text-primary);
            border-radius: 2px;
            transition: all 0.3s;
        }
        
        .mobile-menu-toggle.active span:nth-child(1) {
            transform: rotate(45deg) translate(5px, 5px);
        }
        
        .mobile-menu-toggle.active span:nth-child(2) {
            opacity: 0;
        }
        
        .mobile-menu-toggle.active span:nth-child(3) {
            transform: rotate(-45deg) translate(7px, -6px);
        }
        
        @media (max-width: 768px) {
            .top-bar .container {
                flex-direction: column;
                align-items: flex-start;
            }
            
            .top-bar-center {
                order: 3;
                width: 100%;
                justify-content: flex-start;
                margin-top: 0.5rem;
            }
            
            .contact-info {
                flex-direction: column;
                gap: 0.5rem;
                align-items: flex-start;
            }
            
            .phone-numbers {
                flex-direction: column;
                gap: 0.5rem;
            }
            
            .phone-link {
                font-size: 1rem;
            }
            
            .mobile-menu-toggle {
                display: flex;
            }
            
            .nav-list {
                position: fixed;
                top: 140px;
                left: 0;
                right: 0;
                background: var(--bg-primary);
                border-bottom: 1px solid var(--border-color);
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                flex-direction: column;
                padding: 1rem;
                gap: 0.5rem;
                max-height: calc(100vh - 140px);
                overflow-y: auto;
                z-index: 999;
                transform: translateY(-100%);
                opacity: 0;
                visibility: hidden;
                transition: transform 0.3s ease, opacity 0.3s ease, visibility 0.3s;
            }
            
            .nav-list.active {
                transform: translateY(0);
                opacity: 1;
                visibility: visible;
            }
            
            .nav-link {
                width: 100%;
                justify-content: flex-start;
                padding: 0.75rem 1rem;
            }
            
            .user-info {
                margin-left: 0;
                margin-top: 0.5rem;
                width: 100%;
                justify-content: center;
            }
            
            .logo {
                max-width: calc(100% - 70px);
            }
            
            .logo-text {
                font-size: 2.5rem;
                animation-duration: 35s;
                letter-spacing: 3px;
            }
        }
        
        @media (max-width: 1024px) {
            .logo-text {
                font-size: 3rem;
                animation-duration: 40s;
            }
        }
        
        @media (max-width: 480px) {
            .logo-text {
                font-size: 2rem;
                animation-duration: 30s;
                letter-spacing: 2px;
            }
            
            .logo {
                max-width: calc(100% - 60px);
            }
            
            .nav-text {
                font-size: 0.9rem;
            }
            
            .top-bar {
                padding: 0.5rem 0;
            }
            
            .work-hours {
                font-size: 0.75rem;
            }
            
            .phone-link {
                font-size: 0.95rem;
            }
            
            .email-link {
                font-size: 0.8rem;
            }
            
            .menu-text {
                font-size: 0.65rem;
            }
        }
        
        /* ========== БУРГЕР-МЕНЮ ========== */
        
        /* Бургер-кнопка - выровнена по центру header справа */
        .burger-menu-btn {
            display: flex !important;
            position: relative;
            z-index: 10001;
            width: 50px;
            height: 50px;
            background: var(--primary-color, #1a1a2e);
            border: none;
            border-radius: 12px;
            cursor: pointer;
            padding: 0;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            gap: 6px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            flex-shrink: 0;
            margin: 0;
        }
        
        .burger-menu-btn:hover {
            background: var(--primary-dark, #0f0f1e);
            transform: scale(1.1);
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
        }
        
        .burger-menu-btn:active {
            transform: scale(0.95);
        }
        
        .burger-menu-btn.active {
            background: var(--primary-dark, #0f0f1e);
        }
        
        /* На мобильных устройствах */
        @media (max-width: 768px) {
            .burger-menu-btn {
                width: 48px;
                height: 48px;
            }
        }
        
        @media (max-width: 480px) {
            .burger-menu-btn {
                width: 45px;
                height: 45px;
            }
        }
        
        .burger-line {
            width: 24px;
            height: 3px;
            background: white;
            border-radius: 2px;
            transition: all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }
        
        .burger-menu-btn.active .burger-line:nth-child(1) {
            transform: rotate(45deg) translate(7px, 7px);
        }
        
        .burger-menu-btn.active .burger-line:nth-child(2) {
            opacity: 0;
            transform: translateX(-10px);
        }
        
        .burger-menu-btn.active .burger-line:nth-child(3) {
            transform: rotate(-45deg) translate(7px, -7px);
        }
        
        /* Overlay для бургер-меню */
        .burger-menu-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            height: 100dvh; /* Для мобильных устройств */
            background: rgba(0, 0, 0, 0.6);
            backdrop-filter: blur(4px);
            -webkit-backdrop-filter: blur(4px);
            z-index: 10000;
            opacity: 0;
            visibility: hidden;
            pointer-events: none;
            transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), visibility 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .burger-menu-overlay.active {
            opacity: 1;
            visibility: visible;
            pointer-events: auto;
        }
        
        /* Контейнер бургер-меню */
        .burger-menu-container {
            position: fixed;
            top: 0;
            right: 0;
            width: 320px;
            max-width: 85vw;
            height: 100vh;
            height: 100dvh; /* Для мобильных устройств */
            background: var(--bg-primary, #ffffff);
            box-shadow: -4px 0 20px rgba(0, 0, 0, 0.2);
            transform: translateX(100%);
            transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            display: flex;
            flex-direction: column;
            z-index: 10001;
            overflow-y: auto;
            overflow-x: hidden;
            -webkit-overflow-scrolling: touch; /* Плавная прокрутка на iOS */
            visibility: hidden;
            opacity: 0;
        }
        
        .burger-menu-container.active {
            transform: translateX(0);
            visibility: visible;
            opacity: 1;
        }
        
        /* Заголовок бургер-меню */
        .burger-menu-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 1.5rem;
            border-bottom: 2px solid var(--border-color, #dee2e6);
            background: var(--bg-secondary, #f8f9fa);
        }
        
        .burger-menu-header h2 {
            margin: 0;
            color: var(--primary-color, #1a1a2e);
            font-size: 1.5rem;
            font-weight: 700;
        }
        
        .burger-menu-close {
            width: 40px;
            height: 40px;
            border: none;
            background: transparent;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 8px;
            color: var(--text-primary, #212529);
            transition: all 0.2s ease;
            padding: 0;
        }
        
        .burger-menu-close:hover {
            background: var(--bg-tertiary, #e9ecef);
            color: var(--primary-color, #1a1a2e);
            transform: rotate(90deg);
        }
        
        .burger-menu-close svg {
            width: 24px;
            height: 24px;
        }
        
        /* Навигация в бургер-меню */
        .burger-menu-nav {
            flex: 1;
            padding: 1rem 0;
            overflow-y: auto;
        }
        
        .burger-menu-list {
            list-style: none;
            margin: 0;
            padding: 0;
        }
        
        .burger-menu-item {
            margin: 0;
            padding: 0;
        }
        
        .burger-menu-link {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 1rem 1.5rem;
            color: var(--text-primary, #212529);
            text-decoration: none;
            font-size: 1rem;
            font-weight: 500;
            transition: all 0.2s ease;
            border-left: 3px solid transparent;
            position: relative;
        }
        
        .burger-menu-link:hover {
            background: var(--bg-secondary, #f8f9fa);
            color: var(--primary-color, #1a1a2e);
            border-left-color: var(--primary-color, #1a1a2e);
            padding-left: 1.75rem;
        }
        
        .burger-menu-link.active {
            background: var(--bg-secondary, #f8f9fa);
            color: var(--primary-color, #1a1a2e);
            border-left-color: var(--primary-color, #1a1a2e);
            font-weight: 600;
        }
        
        .burger-menu-link-text {
            flex: 1;
        }
        
        .burger-notif-badge {
            background: var(--primary-color, #1a1a2e);
            color: white;
            border-radius: 12px;
            padding: 0.25rem 0.5rem;
            font-size: 0.75rem;
            font-weight: 600;
            min-width: 20px;
            text-align: center;
        }
        
        /* Селектор языка в бургер-меню */
        .burger-menu-label {
            display: block;
            padding: 1rem 1.5rem 0.5rem 1.5rem;
            color: var(--text-secondary, #6c757d);
            font-size: 0.85rem;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        
        .burger-menu-select {
            width: calc(100% - 3rem);
            margin: 0 1.5rem 1rem 1.5rem;
            padding: 0.75rem;
            border: 2px solid var(--border-color, #dee2e6);
            border-radius: 8px;
            background: var(--bg-primary, #ffffff);
            color: var(--text-primary, #212529);
            font-size: 1rem;
            cursor: pointer;
            transition: all 0.2s ease;
        }
        
        .burger-menu-select:hover {
            border-color: var(--primary-color, #1a1a2e);
            background: var(--bg-secondary, #f8f9fa);
        }
        
        .burger-menu-select:focus {
            outline: none;
            border-color: var(--primary-color, #1a1a2e);
            box-shadow: 0 0 0 3px rgba(26, 26, 46, 0.1);
        }
        
        /* Десктопная навигация - скрыта везде (используется только бургер-меню) */
        .desktop-nav {
            display: none !important;
        }
        
        /* Адаптивность для мобильных устройств */
        @media (max-width: 768px) {
            .burger-menu-container {
                width: 100%;
                max-width: 100%;
            }
        }
        
        /* Для очень маленьких экранов */
        @media (max-width: 480px) {
            .burger-menu-btn {
                width: 45px;
                height: 45px;
                top: 15px;
                right: 15px;
            }
            
            .burger-menu-container {
                width: 100%;
            }
        }
        
        /* Темная тема для бургер-меню */
        .dark-theme .burger-menu-container {
            background: var(--bg-primary, #0f0f1e);
            border-left: 1px solid var(--border-color, #3d3d5c);
        }
        
        .dark-theme .burger-menu-header {
            background: var(--bg-secondary, #1a1a2e);
            border-bottom-color: var(--border-color, #3d3d5c);
        }
        
        .dark-theme .burger-menu-link {
            color: var(--text-primary, #ffffff);
        }
        
        .dark-theme .burger-menu-link:hover {
            background: var(--bg-secondary, #1a1a2e);
        }
        
        .dark-theme .burger-menu-link.active {
            background: var(--bg-secondary, #1a1a2e);
        }
        
        .dark-theme .burger-menu-close {
            color: var(--text-primary, #ffffff);
        }
        
        .dark-theme .burger-menu-close:hover {
            background: var(--bg-tertiary, #2d2d44);
        }
        
        .dark-theme .burger-menu-select {
            background: var(--bg-secondary, #1a1a2e);
            color: var(--text-primary, #ffffff);
            border-color: var(--border-color, #3d3d5c);
        }
        
        .dark-theme .burger-menu-select:hover {
            background: var(--bg-tertiary, #2d2d44);
            border-color: var(--primary-color, #1a1a2e);
        }
        
        /* Анимации для плавного появления */
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
            }
            to {
                transform: translateX(0);
            }
        }
        
        @keyframes fadeIn {
            from {
                opacity: 0;
            }
            to {
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);
}

// Открыть настройки аккаунта
function openAccountSettings() {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return;
    }
    
    // Создаем или показываем модальное окно
    let modal = document.getElementById('accountSettingsModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'accountSettingsModal';
        modal.className = 'account-modal';
        document.body.appendChild(modal);
    }
    
    const userAvatar = user.avatar || null;
    const userName = user.name || '';
    const userEmail = user.email || '';
    
    modal.innerHTML = `
        <div class="account-modal-content">
            <div class="account-modal-header">
                <h2>Настройки аккаунта</h2>
                <button class="close-modal-btn" onclick="closeAccountSettings()">×</button>
            </div>
            <div class="account-settings-form">
                <div class="profile-photo-section">
                    ${userAvatar ? `
                        <img src="${userAvatar}" alt="Фото профиля" class="profile-photo-preview" id="profilePhotoPreview" loading="lazy">
                    ` : `
                        <div class="profile-photo-placeholder" id="profilePhotoPreview">
                            ${userName ? userName.charAt(0).toUpperCase() : 'А'}
                        </div>
                    `}
                    <input type="file" id="profilePhotoInput" class="photo-upload-input" accept="image/jpeg,image/jpg,image/png,image/webp,image/gif,image/bmp,image/svg+xml,image/heic,image/heif,image/avif">
                    <button type="button" class="photo-upload-btn" onclick="document.getElementById('profilePhotoInput').click()">
                        ${userAvatar ? 'Изменить фото' : 'Загрузить фото'}
                    </button>
                </div>
                <div class="form-group">
                    <label for="accountName">Имя</label>
                    <input type="text" id="accountName" value="${userName}" placeholder="Введите ваше имя">
                </div>
                <div class="form-group">
                    <label for="accountEmail">Email</label>
                    <input type="email" id="accountEmail" value="${userEmail}" disabled style="opacity: 0.6; cursor: not-allowed;">
                </div>
                <div class="form-actions">
                    <button class="btn-primary" onclick="saveAccountSettings()">Сохранить</button>
                    <button class="btn-secondary" onclick="closeAccountSettings()">Отмена</button>
                </div>
                <div class="account-actions" style="margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid var(--border-color);">
                    <button class="btn-logout" onclick="logout(); closeAccountSettings();" style="width: 100%; padding: 0.75rem; background: #ef4444; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 1rem; font-weight: 500; transition: background 0.2s; display: flex; align-items: center; justify-content: center; gap: 0.5rem;">
                        <span>🚪</span>
                        <span>Выйти</span>
                    </button>
                </div>
            </div>
        </div>
    `;
    
    modal.classList.add('active');
    
    // Обработчик загрузки фото - используем setTimeout для гарантии, что DOM обновлен
    setTimeout(() => {
        const photoInput = document.getElementById('profilePhotoInput');
        if (photoInput) {
            // Удаляем старые обработчики, если есть
            const newPhotoInput = photoInput.cloneNode(true);
            photoInput.parentNode.replaceChild(newPhotoInput, photoInput);
            
            // Добавляем новый обработчик
            newPhotoInput.addEventListener('change', async function(e) {
                const file = e.target.files[0];
                if (file) {
                    await previewProfilePhoto(file);
                }
            });
        }
    }, 50);
}

// Предпросмотр фото профиля
async function previewProfilePhoto(file) {
    try {
        if (typeof validateImageFile !== 'function') {
            console.error('validateImageFile не определена. Убедитесь, что file-upload.js загружен.');
            alert('Ошибка: функция валидации не найдена');
            return;
        }
        
        const validation = validateImageFile(file);
        if (!validation.valid) {
            if (typeof showNotification === 'function') {
                showNotification('Ошибка', validation.message, 'error');
            } else {
                alert(validation.message);
            }
            return;
        }
        
        if (typeof fileToBase64 !== 'function') {
            console.error('fileToBase64 не определена. Убедитесь, что file-upload.js загружен.');
            alert('Ошибка: функция загрузки не найдена');
            return;
        }
        
        const base64 = await fileToBase64(file);
        const preview = document.getElementById('profilePhotoPreview');
        
        if (preview) {
            if (preview.tagName === 'IMG') {
                preview.src = base64;
            } else {
                // Заменяем placeholder на img
                const img = document.createElement('img');
                img.src = base64;
                img.className = 'profile-photo-preview';
                img.id = 'profilePhotoPreview';
                img.alt = 'Фото профиля';
                preview.parentNode.replaceChild(img, preview);
            }
        }
    } catch (error) {
        console.error('Ошибка предпросмотра фото:', error);
        if (typeof showNotification === 'function') {
            showNotification('Ошибка', 'Не удалось загрузить изображение', 'error');
        } else {
            alert('Не удалось загрузить изображение');
        }
    }
}

// Сохранить настройки аккаунта
async function saveAccountSettings() {
    const user = getCurrentUser();
    if (!user) {
        closeAccountSettings();
        window.location.href = 'login.html';
        return;
    }
    
    const nameInput = document.getElementById('accountName');
    const photoInput = document.getElementById('profilePhotoInput');
    
    if (!nameInput) {
        return;
    }
    
    const newName = nameInput.value.trim();
    if (!newName) {
        if (typeof showNotification === 'function') {
            showNotification('Ошибка', 'Имя не может быть пустым', 'error');
        } else {
            alert('Имя не может быть пустым');
        }
        return;
    }
    
    try {
        // Обновляем имя
        if (typeof escapeHTML === 'function') {
            user.name = escapeHTML(newName);
        } else {
            user.name = newName.replace(/</g, '&lt;').replace(/>/g, '&gt;');
        }
        
        // Загружаем фото, если выбрано
        if (photoInput && photoInput.files[0]) {
            if (typeof validateImageFile !== 'function' || typeof fileToBase64 !== 'function') {
                if (typeof showNotification === 'function') {
                    showNotification('Ошибка', 'Функции загрузки не найдены. Убедитесь, что file-upload.js загружен.', 'error');
                } else {
                    alert('Ошибка: функции загрузки не найдены');
                }
                return;
            }
            
            const file = photoInput.files[0];
            const validation = validateImageFile(file);
            if (validation.valid) {
                const base64 = await fileToBase64(file);
                user.avatar = base64;
            } else {
                if (typeof showNotification === 'function') {
                    showNotification('Ошибка', validation.message, 'error');
                } else {
                    alert(validation.message);
                }
                return;
            }
        }
        
        // Сохраняем обновленного пользователя
        if (typeof getCachedData === 'function' && typeof saveCachedData === 'function') {
            const users = getCachedData('users');
            const userIndex = users.findIndex(u => u.id === user.id);
            if (userIndex !== -1) {
                users[userIndex] = { ...users[userIndex], name: user.name, avatar: user.avatar };
                saveCachedData('users', users);
            }
        } else {
            // Fallback на прямое использование localStorage
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const userIndex = users.findIndex(u => u.id === user.id);
            if (userIndex !== -1) {
                users[userIndex] = { ...users[userIndex], name: user.name, avatar: user.avatar };
                localStorage.setItem('users', JSON.stringify(users));
            }
        }
        
        // Обновляем текущего пользователя в сессии
        const userForSession = { ...user };
        delete userForSession.passwordHash;
        localStorage.setItem('currentUser', JSON.stringify(userForSession));
        
        // Обновляем навигацию
        if (typeof initNavigation === 'function') {
            initNavigation();
        }
        
        if (typeof showNotification === 'function') {
            showNotification('Успех', 'Настройки аккаунта сохранены', 'success');
        } else {
            alert('Настройки аккаунта сохранены');
        }
        
        closeAccountSettings();
    } catch (error) {
        console.error('Ошибка сохранения настроек:', error);
        if (typeof showNotification === 'function') {
            showNotification('Ошибка', 'Не удалось сохранить настройки', 'error');
        } else {
            alert('Не удалось сохранить настройки');
        }
    }
}

// Закрыть настройки аккаунта
function closeAccountSettings() {
    const modal = document.getElementById('accountSettingsModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

    // Делаем функции доступными глобально
    if (typeof window !== 'undefined') {
        window.showTelegramMenu = showTelegramMenu;
        window.openAccountSettings = openAccountSettings;
        window.closeAccountSettings = closeAccountSettings;
        window.saveAccountSettings = saveAccountSettings;
        window.openBurgerMenu = openBurgerMenu;
        window.closeBurgerMenu = closeBurgerMenu;
    
    // Закрываем модальное окно при клике вне его
    document.addEventListener('click', function(e) {
        const modal = document.getElementById('accountSettingsModal');
        if (modal && modal.classList.contains('active')) {
            const content = modal.querySelector('.account-modal-content');
            if (content && !content.contains(e.target) && !e.target.closest('.account-button')) {
                closeAccountSettings();
            }
        }
    });
    
    // Добавляем стили
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            addNavigationStyles();
            initNavigation();
        });
    } else {
        addNavigationStyles();
        initNavigation();
    }
}

