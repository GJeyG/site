// ========== ВАЖНО: КЛИЕНТСКАЯ РЕАЛИЗАЦИЯ ==========
// 
// Этот код является демонстрационной версией и использует только localStorage.
// Для продакшена НЕОБХОДИМО:
// 1. Разработать backend на Node.js/Python с REST API
// 2. Мигрировать данные из localStorage в PostgreSQL/MongoDB
// 3. Реализовать серверную аутентификацию (JWT токены)
// 4. Хранить пароли на сервере с bcrypt/Argon2
// 5. Реализовать реальную отправку email/SMS через провайдеров
// 6. Добавить rate limiting на уровне сервера
// 7. Реализовать транзакции для бронирований
// 8. Добавить блокировки для предотвращения конфликтов
// 9. Интегрировать реальные платежные системы
// 10. Реализовать загрузку файлов на сервер (AWS S3/Cloudinary)
//
// ========== ИНИЦИАЛИЗАЦИЯ ==========

// Инициализация базы данных
function initApp() {
    // Проверить, есть ли данные в localStorage
    const listings = getCachedData('listings');
    if (listings.length === 0) {
        // Добавить примеры объявлений для демонстрации
        const sampleListings = [
            {
                id: '1',
                title: 'Уютная квартира в центре Минска',
                description: 'Просторная однокомнатная квартира в самом центре столицы. Идеально подходит для деловой поездки или отдыха. Рядом метро, магазины, рестораны.',
                address: 'пр. Независимости, д. 10',
                city: 'Минск',
                price: 80,
                rooms: 1,
                area: 35,
                image: createPlaceholderImage(400, 300, 'Квартира 1'),
                gallery: [createPlaceholderImage(400, 300, 'Квартира 1')],
                latitude: 53.9045,
                longitude: 27.5615,
                // Новые поля для фильтров
                hasAirConditioning: true,
                hasDishwasher: false,
                hasParking: true,
                petsAllowed: false,
                eventsAllowed: false,
                quietYard: true,
                rating: 0,
                reviewsCount: 0,
                ownerId: 'demo',
                ownerName: 'Демо Пользователь',
                createdAt: new Date().toISOString(),
                bookings: [],
                moderationStatus: 'approved',
                verified: false,
                maxGuests: 2,
                propertyType: 'apartment',
                instantBooking: false
            },
            {
                id: '2',
                title: 'Современная студия в Гомеле',
                description: 'Светлая студия с современным ремонтом. Полностью оборудованная кухня, удобная кровать, Wi-Fi. В шаговой доступности от центра города.',
                address: 'ул. Советская, д. 25',
                city: 'Гомель',
                price: 65,
                rooms: 1,
                area: 28,
                image: createPlaceholderImage(400, 300, 'Квартира 2'),
                gallery: [createPlaceholderImage(400, 300, 'Квартира 2')],
                latitude: 52.4242,
                longitude: 30.9753,
                hasAirConditioning: true,
                hasDishwasher: true,
                hasParking: false,
                petsAllowed: true,
                eventsAllowed: false,
                quietYard: false,
                rating: 0,
                reviewsCount: 0,
                ownerId: 'demo',
                ownerName: 'Демо Пользователь',
                createdAt: new Date().toISOString(),
                bookings: [],
                moderationStatus: 'approved',
                verified: false,
                maxGuests: 2,
                propertyType: 'studio',
                instantBooking: false
            },
            {
                id: '3',
                title: 'Двухкомнатная квартира с видом на парк',
                description: 'Просторная двухкомнатная квартира с панорамными окнами. Идеально для семьи или компании друзей. Парковка, лифт, консьерж.',
                address: 'пр. Победителей, д. 15',
                city: 'Минск',
                price: 120,
                rooms: 2,
                area: 65,
                image: createPlaceholderImage(400, 300, 'Квартира 3'),
                gallery: [createPlaceholderImage(400, 300, 'Квартира 3')],
                latitude: 53.9173,
                longitude: 27.5494,
                hasAirConditioning: true,
                hasDishwasher: true,
                hasParking: true,
                petsAllowed: true,
                eventsAllowed: true,
                quietYard: true,
                rating: 0,
                reviewsCount: 0,
                ownerId: 'demo',
                ownerName: 'Демо Пользователь',
                createdAt: new Date().toISOString(),
                bookings: [],
                moderationStatus: 'approved',
                verified: false,
                maxGuests: 2,
                propertyType: 'apartment',
                instantBooking: false
            }
        ];
        
        saveCachedData('listings', sampleListings);
    }
    
    // Инициализировать другие хранилища, если их нет
    if (!localStorage.getItem('users')) {
        saveCachedData('users', []);
    }
    if (!localStorage.getItem('bookings')) {
        saveCachedData('bookings', []);
    }
    if (!localStorage.getItem('messages')) {
        saveCachedData('messages', []);
    }
    if (!localStorage.getItem('notifications')) {
        saveCachedData('notifications', []);
    }
    if (!localStorage.getItem('favorites')) {
        saveCachedData('favorites', []);
    }
    if (!localStorage.getItem('reviews')) {
        saveCachedData('reviews', []);
    }
}

// ========== КЭШИРОВАНИЕ JSON ДАННЫХ ==========
// (Перемещено выше для использования в функциях авторизации)

// Кэш для распарсенных данных (избегаем множественных парсингов)
const dataCache = {
    users: null,
    listings: null,
    bookings: null,
    messages: null,
    notifications: null,
    favorites: null,
    lastUpdate: {}
};

const LAZY_IMAGE_PLACEHOLDER = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="16" height="10" preserveAspectRatio="none"%3E%3Crect width="16" height="10" fill="%23e5e7eb"%3E%3C/rect%3E%3C/svg%3E';

// Функция для создания placeholder изображения (замена via.placeholder.com)
function createPlaceholderImage(width = 400, height = 300, text = 'Изображение') {
    const encodedText = encodeURIComponent(text);
    return `data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"%3E%3Crect width="100%25" height="100%25" fill="%23e5e7eb"/%3E%3Ctext x="50%25" y="50%25" font-family="Arial, sans-serif" font-size="18" fill="%23999" text-anchor="middle" dy=".3em"%3E${encodedText}%3C/text%3E%3C/svg%3E`;
}

// Константы для часто используемых placeholder изображений
const PLACEHOLDER_APARTMENT = createPlaceholderImage(400, 300, 'Квартира');
const PLACEHOLDER_APARTMENT_LARGE = createPlaceholderImage(800, 400, 'Квартира');
const PLACEHOLDER_IMAGE_ERROR = createPlaceholderImage(400, 300, 'Изображение не загружено');
const PLACEHOLDER_IMAGE_ERROR_LARGE = createPlaceholderImage(800, 400, 'Изображение не загружено');
const PLACEHOLDER_PHOTO = createPlaceholderImage(150, 100, 'Фото');
const PLACEHOLDER_NEWS = createPlaceholderImage(800, 400, 'Новость');

// Функция для получения изображения из localStorage по ID или URL
function getImageUrl(imageValue) {
    if (!imageValue) return null;
    
    // Если это уже валидный URL (http/https/data:image), возвращаем как есть
    const trimmed = String(imageValue).trim();
    
    // Игнорируем ссылки на via.placeholder.com (старые данные)
    if (trimmed.includes('via.placeholder.com')) {
        console.warn('Обнаружена ссылка на via.placeholder.com, используется placeholder');
        return null; // Вернем null, чтобы использовался placeholder
    }
    
    if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('data:image')) {
        return trimmed;
    }
    
    // Если это ID, пытаемся получить изображение из localStorage
    try {
        const uploads = JSON.parse(localStorage.getItem('imageUploads') || '[]');
        const upload = uploads.find(u => u.id === imageValue || u.id === trimmed);
        if (upload && upload.data) {
            return upload.data; // base64 строка
        }
    } catch (error) {
        console.error('Ошибка получения изображения из localStorage:', error);
    }
    
    return null;
}

// Функция для нормализации массива изображений
function normalizeImageArray(images) {
    if (!Array.isArray(images)) {
        return [];
    }
    
    return images
        .map(img => {
            if (!img) return null;
            
            const trimmed = String(img).trim();
            
            // Игнорируем ссылки на via.placeholder.com (старые данные)
            if (trimmed.includes('via.placeholder.com')) {
                console.warn('Обнаружена ссылка на via.placeholder.com в массиве, пропускаем');
                return null;
            }
            
            // Сначала пытаемся получить изображение из localStorage
            const imageUrl = getImageUrl(img);
            if (imageUrl) {
                return imageUrl;
            }
            
            // Если это валидная строка, проверяем её
            if (trimmed && (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('data:image'))) {
                return trimmed;
            }
            return null;
        })
        .filter(Boolean); // Удаляем null/undefined/пустые строки
}

let lazyImageObserver = null;

function loadLazyImage(img) {
    if (!img) return;
    const src = img.dataset?.src || img.getAttribute('data-src');
    if (!src) return;
    
    // Устанавливаем src напрямую
    img.src = src;
    
    // Удаляем data-src
    if (img.dataset) {
        delete img.dataset.src;
    }
    img.removeAttribute('data-src');
    
    // Отключаем наблюдение
    if (lazyImageObserver && typeof lazyImageObserver.unobserve === 'function') {
        try {
            lazyImageObserver.unobserve(img);
        } catch (e) {
            // Игнорируем ошибки при unobserve
        }
    }
}

function getLazyObserver() {
    if (lazyImageObserver) return lazyImageObserver;
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
        // Fallback: загружаем изображения сразу, если IntersectionObserver недоступен
        lazyImageObserver = {
            observe: (img) => {
                // Загружаем с небольшой задержкой для плавности
                setTimeout(() => {
                    if (img && img.dataset?.src) {
                        loadLazyImage(img);
                    }
                }, 50);
            },
            unobserve: () => {}
        };
        return lazyImageObserver;
    }
    try {
        lazyImageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    loadLazyImage(entry.target);
                }
            });
        }, { 
            rootMargin: '200px 0px', 
            threshold: 0.01 
        });
    } catch (error) {
        console.error('Ошибка создания IntersectionObserver:', error);
        // Fallback при ошибке
        lazyImageObserver = {
            observe: (img) => {
                setTimeout(() => {
                    if (img && img.dataset?.src) {
                        loadLazyImage(img);
                    }
                }, 50);
            },
            unobserve: () => {}
        };
    }
    return lazyImageObserver;
}

function registerLazyImage(img, src, options = {}) {
    try {
        if (!img) return;
        const actualSrc = src || img.dataset?.src || img.getAttribute('data-src');
        if (!actualSrc) {
            console.warn('registerLazyImage: нет источника изображения', img);
            return;
        }
        
        const { immediate = false } = options;
        
        // Обработчики событий
        const onLoad = () => {
            if (img) {
                img.classList.remove('lazy-loading');
                img.classList.add('lazy-loaded');
                img.removeEventListener('load', onLoad);
                img.removeEventListener('error', onError);
            }
        };
        
        const onError = () => {
            if (img) {
                img.classList.remove('lazy-loading');
                img.classList.add('lazy-error');
                // Устанавливаем placeholder при ошибке
                img.src = PLACEHOLDER_IMAGE_ERROR;
                img.removeEventListener('load', onLoad);
                img.removeEventListener('error', onError);
            }
        };
        
        // Удаляем старые обработчики, если есть
        img.removeEventListener('load', onLoad);
        img.removeEventListener('error', onError);
        
        // Добавляем новые обработчики
        img.addEventListener('load', onLoad);
        img.addEventListener('error', onError);
        
        img.classList.remove('lazy-loaded', 'lazy-error');
        
        // Если immediate, загружаем сразу
        if (immediate) {
            img.classList.add('lazy-loading');
            img.src = actualSrc;
            return;
        }
        
        // Иначе используем ленивую загрузку
        img.classList.add('lazy-loading');
        
        // Устанавливаем data-src для ленивой загрузки
        if (img.dataset) {
            img.dataset.src = actualSrc;
        } else {
            img.setAttribute('data-src', actualSrc);
        }
        
        // Устанавливаем placeholder
        img.src = LAZY_IMAGE_PLACEHOLDER;
        
        // Наблюдаем за элементом
        const observer = getLazyObserver();
        if (observer && typeof observer.observe === 'function') {
            try {
                observer.observe(img);
            } catch (e) {
                // Если observer не работает, загружаем сразу
                console.warn('IntersectionObserver не работает, загружаем изображение сразу', e);
                loadLazyImage(img);
            }
        } else {
            // Если observer недоступен, загружаем сразу
            loadLazyImage(img);
        }
    } catch (error) {
        console.error('Ошибка ленивой загрузки изображения:', error);
        // При ошибке пытаемся загрузить изображение напрямую
        if (img && src) {
            try {
                img.src = src;
            } catch (e) {
                console.error('Не удалось загрузить изображение:', e);
            }
        }
    }
}

// Получить данные с кэшированием
function getCachedData(key) {
    const now = Date.now();
    const cacheTime = 5000; // Кэш на 5 секунд
    
    // Проверяем актуальность кэша
    if (dataCache[key] && dataCache.lastUpdate[key] && (now - dataCache.lastUpdate[key]) < cacheTime) {
        return dataCache[key];
    }
    
    // Загружаем и кэшируем данные
    try {
        const raw = localStorage.getItem(key);
        if (raw) {
            dataCache[key] = JSON.parse(raw);
            dataCache.lastUpdate[key] = now;
            return dataCache[key];
        }
        return [];
    } catch (error) {
        console.error(`Ошибка загрузки данных ${key}:`, error);
        return [];
    }
}

// Инвалидация кэша
function invalidateCache(key) {
    if (key) {
        dataCache[key] = null;
        delete dataCache.lastUpdate[key];
    } else {
        // Инвалидируем весь кэш
        Object.keys(dataCache).forEach(k => {
            if (k !== 'lastUpdate') {
                dataCache[k] = null;
            }
        });
        dataCache.lastUpdate = {};
    }
}

// Сохранение данных с обновлением кэша
function saveCachedData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        dataCache[key] = data;
        dataCache.lastUpdate[key] = Date.now();
    } catch (error) {
        console.error(`Ошибка сохранения данных ${key}:`, error);
        throw error;
    }
}

// Инициализация при загрузке
if (typeof window !== 'undefined') {
    initApp();
}

// ========== АВТОРИЗАЦИЯ ==========

async function registerUser(name, email, phone, password) {
    // Валидация входных данных
    if (!name || !email || !phone || !password) {
        return { success: false, message: 'Все поля обязательны для заполнения' };
    }
    
    // Санитизация входных данных
    name = sanitizeHTML(name.trim());
    email = email.trim().toLowerCase();
    phone = phone.trim();
    
    // Валидация email
    if (!validateEmail(email)) {
        return { success: false, message: 'Некорректный email адрес' };
    }
    
    // Валидация телефона
    if (!validatePhone(phone)) {
        return { success: false, message: 'Некорректный номер телефона' };
    }
    
    // Валидация пароля
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
        return { success: false, message: passwordValidation.message };
    }
    
    const users = getCachedData('users');
    
    // Проверка на существующего пользователя
    if (users.find(u => u.email === email)) {
        return { success: false, message: 'Пользователь с таким email уже существует' };
    }
    
    // Хеширование пароля
    const passwordHash = await hashPassword(password);
    
    const newUser = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        name: escapeHTML(name),
        email: escapeHTML(email),
        phone: escapeHTML(phone),
        passwordHash, // Храним только хеш пароля
        emailVerified: false, // Флаг верификации email
        phoneVerified: false, // Флаг верификации телефона
        createdAt: new Date().toISOString(),
        lastLogin: null
    };
    
    users.push(newUser);
    saveCachedData('users', users);
    
    // Автоматический вход после регистрации (без пароля в объекте)
    const userForSession = { ...newUser };
    delete userForSession.passwordHash;
    localStorage.setItem('currentUser', JSON.stringify(userForSession));
    
    return { success: true, message: 'Регистрация успешна' };
}

async function loginUser(email, password) {
    try {
        // Санитизация
        email = email.trim().toLowerCase();
        
        // Валидация
        if (!email || !password) {
            return { success: false, message: 'Email и пароль обязательны для заполнения' };
        }
        
        if (!validateEmail(email)) {
            return { success: false, message: 'Некорректный email адрес' };
        }
        
        const users = getCachedData('users');
        
        // Проверка что users - массив
        if (!Array.isArray(users)) {
            console.error('Ошибка: users не является массивом', users);
            return { success: false, message: 'Ошибка загрузки данных. Попробуйте позже.' };
        }
        
        const user = users.find(u => u && u.email === email);
        
        if (!user) {
            return { success: false, message: 'Неверный email или пароль' };
        }
        
        // Проверка наличия passwordHash
        if (!user.passwordHash) {
            console.error('Ошибка: у пользователя отсутствует passwordHash', user);
            return { success: false, message: 'Ошибка данных пользователя. Обратитесь в поддержку.' };
        }
        
        // Проверка пароля через хеш
        const isValid = await verifyPassword(password, user.passwordHash);
        
        if (isValid) {
            // Обновляем время последнего входа
            user.lastLogin = new Date().toISOString();
            const userIndex = users.findIndex(u => u.id === user.id);
            if (userIndex !== -1) {
                users[userIndex] = user;
                saveCachedData('users', users);
            }
            
            // Сохраняем пользователя в сессию без пароля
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

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

function getCurrentUser() {
    const userStr = localStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
}

function checkAuth() {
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
    
    // Полностью перерисовываем навигацию, если она уже инициализирована
    // Это нужно для обновления меню сайта (например, добавления кнопки Профиль)
    if (typeof initNavigation === 'function') {
        initNavigation();
    } else if (typeof updateNavigationVisibility === 'function') {
        updateNavigationVisibility();
    }
}

function showError(elementId, message) {
    const errorEl = document.getElementById(elementId);
    if (errorEl) {
        errorEl.textContent = message;
        setTimeout(() => {
            errorEl.textContent = '';
        }, 5000);
    }
}

// ========== ОБЪЯВЛЕНИЯ ==========

function createListing(listingData) {
    try {
    const user = getCurrentUser();
        if (!user) {
            console.error('Пользователь не авторизован');
            return false;
        }
    
        // Нормализуем изображения - получаем их из localStorage, если нужно
        const galleryUrls = normalizeImageArray(listingData.gallery || []).slice(0, 10);
        const normalizedImage = getImageUrl(listingData.image);
        const primaryImage = galleryUrls.length > 0
            ? galleryUrls[0]
            : (normalizedImage || PLACEHOLDER_APARTMENT);

        const sanitizedData = {
            ...listingData,
            title: typeof sanitizeHTML === 'function' ? sanitizeHTML(listingData.title || '') : (listingData.title || ''),
            description: typeof sanitizeHTML === 'function' ? sanitizeHTML(listingData.description || '') : (listingData.description || ''),
            address: typeof sanitizeHTML === 'function' ? sanitizeHTML(listingData.address || '') : (listingData.address || ''),
            city: typeof sanitizeHTML === 'function' ? sanitizeHTML(listingData.city || '') : (listingData.city || ''),
            virtualTourUrl: typeof listingData.virtualTourUrl === 'string' ? listingData.virtualTourUrl.trim() : '',
            image: primaryImage,
            gallery: galleryUrls
        };
        
        const listings = getCachedData('listings');
        // Обработка контактной информации
        let contactInfo = listingData.contactInfo || {};
        if (contactInfo.useProfileContacts !== false) {
            // Используем контакты из профиля
            contactInfo = {
                useProfileContacts: true,
                phone: user.phone || '',
                email: user.email || '',
                socialNetworks: contactInfo.socialNetworks || []
            };
        }
        
        // Санитизация социальных сетей
        if (Array.isArray(contactInfo.socialNetworks)) {
            contactInfo.socialNetworks = contactInfo.socialNetworks
                .filter(sn => sn && sn.type && sn.value)
                .map(sn => ({
                    type: typeof sanitizeHTML === 'function' ? sanitizeHTML(sn.type) : sn.type,
                    value: typeof sanitizeHTML === 'function' ? sanitizeHTML(sn.value) : sn.value
                }));
        }
        
        const newListing = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            ...sanitizedData,
            // Установить значения по умолчанию для новых полей, если они не указаны
            hasAirConditioning: listingData.hasAirConditioning || false,
            hasDishwasher: listingData.hasDishwasher || false,
            hasParking: listingData.hasParking || false,
            petsAllowed: listingData.petsAllowed || false,
            eventsAllowed: listingData.eventsAllowed || false,
            quietYard: listingData.quietYard || false,
            maxGuests: listingData.maxGuests || listingData.rooms * 2 || 2,
            propertyType: listingData.propertyType || 'apartment',
            instantBooking: listingData.instantBooking || false,
            rating: 0,
            reviewsCount: 0,
            contactInfo: contactInfo,
        ownerId: user.id,
            ownerName: typeof escapeHTML === 'function' ? escapeHTML(user.name) : user.name,
        createdAt: new Date().toISOString(),
            bookings: [], // Массив забронированных дат
            moderationStatus: 'approved', // По умолчанию одобрено (будет изменено, если модерация найдет проблемы)
            verified: false // Объявление не верифицировано
        };
        
        // Автоматическая модерация
        if (typeof autoModerateListing === 'function') {
            try {
                const moderationResult = autoModerateListing(newListing);
                if (!moderationResult.passed) {
                    // Если модерация нашла проблемы, отправляем на ручную модерацию
                    newListing.moderationStatus = 'pending';
                }
                // Если модерация прошла успешно, оставляем статус 'approved'
            } catch (error) {
                console.error('Ошибка автоматической модерации:', error);
                // При ошибке модерации оставляем одобренным
            }
        }
    
    listings.push(newListing);
    saveCachedData('listings', listings);
        
        // Отправить на модерацию
        if (typeof submitListingForModeration === 'function') {
            try {
                submitListingForModeration(newListing.id);
            } catch (error) {
                console.error('Ошибка отправки на модерацию:', error);
            }
        }
        
    return true;
    } catch (error) {
        console.error('Ошибка создания объявления:', error);
        return false;
    }
}

function updateListing(listingId, listingData) {
    const user = getCurrentUser();
    if (!user) return false;
    
    const listings = getCachedData('listings');
    const listingIndex = listings.findIndex(l => l.id === listingId && l.ownerId === user.id);
    
    if (listingIndex === -1) return false;
    
    // Нормализуем изображения при обновлении
    const normalizedGallery = normalizeImageArray(listingData.gallery || []);
    const normalizedImage = getImageUrl(listingData.image);
    const primaryImage = normalizedGallery.length > 0
        ? normalizedGallery[0]
        : (normalizedImage || listings[listingIndex].image || PLACEHOLDER_APARTMENT);
    
    listings[listingIndex] = {
        ...listings[listingIndex],
        ...listingData,
        image: primaryImage,
        gallery: normalizedGallery.length > 0 ? normalizedGallery : (normalizedImage ? [normalizedImage] : listings[listingIndex].gallery || []),
        updatedAt: new Date().toISOString()
    };
    
    saveCachedData('listings', listings);
    return true;
}

function deleteListing(listingId) {
    const user = getCurrentUser();
    if (!user) return false;
    
    const listings = getCachedData('listings');
    const filtered = listings.filter(l => !(l.id === listingId && l.ownerId === user.id));
    
    if (filtered.length === listings.length) return false;
    
    saveCachedData('listings', filtered);
    return true;
}

function getAllListings() {
    const listings = getCachedData('listings');
    // Показываем только одобренные объявления (если есть система модерации)
    if (typeof getApprovedListings === 'function') {
        return getApprovedListings();
    }
    return listings;
}

function getListingById(id) {
    const listings = getCachedData('listings');
    return listings.find(l => l.id === id) || null;
}

function getUserListings(userId) {
    const listings = getCachedData('listings');
    return listings.filter(l => l.ownerId === userId);
}

async function displayAllListings() {
    const container = document.getElementById('listingsContainer');
    if (!container) return;
    
    try {
        const listings = getAllListings();
        initializeListingFilters(listings);
        container.innerHTML = '';
        
        if (listings.length === 0) {
            container.innerHTML = '<p>Объявлений пока нет</p>';
            return;
        }
        
        for (const listing of listings) {
            const card = await createListingCard(listing);
            container.appendChild(card);
        }
    } catch (error) {
        console.error('Ошибка загрузки объявлений:', error);
        container.innerHTML = '<p>Ошибка загрузки данных</p>';
    }
}

async function displayPopularListings() {
    const container = document.getElementById('popularListings');
    if (!container) return;
    
    try {
        // Убеждаемся, что данные инициализированы
        if (typeof initApp === 'function') {
            initApp();
        }
        
        const listings = getAllListings();
        
        // Сортируем по рейтингу и популярности (если есть рейтинг)
        const sortedListings = [...listings].sort((a, b) => {
            const ratingA = (a.rating || 0) + (a.reviewsCount || 0) * 0.1;
            const ratingB = (b.rating || 0) + (b.reviewsCount || 0) * 0.1;
            return ratingB - ratingA;
        });
        
        const popular = sortedListings.slice(0, 6); // Показываем первые 6
        container.innerHTML = '';
        
        if (popular.length === 0) {
            container.innerHTML = '<p style="text-align: center; padding: 2rem; color: var(--text-secondary);">Объявлений пока нет</p>';
            return;
        }
        
        for (const listing of popular) {
            try {
            const card = await createListingCard(listing);
                if (card) {
            container.appendChild(card);
                }
            } catch (error) {
                console.error('Ошибка создания карточки объявления:', listing.id, error);
                // Продолжаем обработку других объявлений
            }
        }
        
        // Если не удалось загрузить ни одной карточки
        if (container.children.length === 0) {
            container.innerHTML = '<p style="text-align: center; padding: 2rem; color: var(--text-secondary);">Не удалось загрузить объявления</p>';
        }
    } catch (error) {
        console.error('Ошибка загрузки популярных объявлений:', error);
        container.innerHTML = '<p style="text-align: center; padding: 2rem; color: var(--text-secondary);">Ошибка загрузки данных. Пожалуйста, обновите страницу.</p>';
    }
}

async function createListingCard(listing) {
    try {
        if (!listing || !listing.id) {
            console.error('Некорректные данные объявления:', listing);
            return null;
        }
        
    const card = document.createElement('div');
    card.className = 'listing-card';
    card.setAttribute('data-listing-id', listing.id);
    
    // Нормализуем изображения из галереи или используем основное изображение
    const normalizedGallery = normalizeImageArray(listing.gallery || []);
    const normalizedImage = getImageUrl(listing.image);
    const coverImage = normalizedGallery.length > 0
        ? normalizedGallery[0]
        : (normalizedImage || PLACEHOLDER_APARTMENT);
    
    const user = getCurrentUser();
        let isFavorite = false;
        
        // Проверяем избранное безопасно
        if (user && typeof window.isFavorite === 'function') {
            try {
                isFavorite = window.isFavorite(listing.id);
            } catch (error) {
                console.error('Ошибка проверки избранного:', error);
                isFavorite = false;
            }
        }
        
        // Отобразить рейтинг, если есть
        let ratingHtml = '';
        if (listing.rating > 0 && typeof renderStarRating === 'function') {
            try {
                ratingHtml = `
                    <div style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.5rem;">
                        ${renderStarRating(parseFloat(listing.rating), 'small')}
                        <span style="color: var(--text-secondary); font-size: 0.9rem;">(${listing.reviewsCount || 0})</span>
                    </div>
                `;
            } catch (error) {
                console.error('Ошибка отображения рейтинга:', error);
                ratingHtml = listing.rating > 0 ? `
                    <div style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.5rem;">
                        <span style="color: var(--text-secondary); font-size: 0.9rem;">⭐ ${listing.rating.toFixed(1)} (${listing.reviewsCount || 0})</span>
                    </div>
                ` : '';
            }
        } else if (listing.rating > 0) {
            ratingHtml = `
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.5rem;">
                    <span style="color: var(--text-secondary); font-size: 0.9rem;">⭐ ${listing.rating.toFixed(1)} (${listing.reviewsCount || 0})</span>
                </div>
            `;
        }
    
    // Иконки удобств
    const amenities = [];
    if (listing.hasAirConditioning) amenities.push({ icon: '❄', text: 'Кондиционер' });
    if (listing.hasDishwasher) amenities.push({ icon: '🍽', text: 'Посудомоечная машина' });
    if (listing.hasParking) amenities.push({ icon: '🅿', text: 'Парковка' });
    if (listing.petsAllowed) amenities.push({ icon: '🐾', text: 'Можно с животными' });
    if (listing.eventsAllowed) amenities.push({ icon: '🎉', text: 'Подходит для мероприятий' });
    if (listing.quietYard) amenities.push({ icon: '🌳', text: 'Тихий двор' });
    
    const amenitiesHtml = amenities.length > 0 ? `
        <div class="amenities-list" style="display: flex; gap: 0.75rem; margin-top: 0.75rem; flex-wrap: wrap; font-size: 0.85rem; color: var(--text-secondary);">
            ${amenities.map(a => `<span title="${a.text}" style="display: inline-flex; align-items: center; gap: 0.25rem;">${a.icon}</span>`).join('')}
        </div>
    ` : '';
    
    card.innerHTML = `
            <img src="${LAZY_IMAGE_PLACEHOLDER}" alt="${listing.title || 'Квартира'}" onclick="window.location.href='listing-detail.html?id=${listing.id}'" style="cursor: pointer;">
        <div class="listing-card-content">
            <div style="display: flex; justify-content: space-between; align-items: start; gap: 0.5rem; flex-wrap: wrap;">
                <h3 onclick="window.location.href='listing-detail.html?id=${listing.id}'" style="cursor: pointer; flex: 1; min-width: 200px; word-wrap: break-word; overflow-wrap: break-word;">${listing.title || 'Без названия'}</h3>
                ${user ? `
                    <button class="favorite-btn ${isFavorite ? 'active' : ''}" 
                            data-listing-id="${listing.id}"
                            onclick="event.stopPropagation(); ${isFavorite ? `removeFromFavorites('${listing.id}')` : `addToFavorites('${listing.id}')`};"
                            title="${isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}"
                            style="flex-shrink: 0;">
                        ${isFavorite ? '♥' : '♡'}
                    </button>
                ` : ''}
            </div>
                <div class="price">${listing.price || 0} BYN/сутки</div>
                ${ratingHtml}
                <div class="location" style="display: flex; align-items: center; gap: 0.5rem; color: var(--text-secondary); font-size: 0.9rem; margin-top: 0.5rem; flex-wrap: wrap; word-wrap: break-word;">
                    <span style="word-wrap: break-word; overflow-wrap: break-word;">${listing.city || ''}, ${listing.address || ''}</span>
                </div>
                <div class="details" style="display: flex; gap: 1rem; margin-top: 0.5rem; color: var(--text-secondary); font-size: 0.9rem; flex-wrap: wrap;">
                    <span style="display: flex; align-items: center; gap: 0.25rem; white-space: nowrap;"><span>${listing.rooms || 0} ${listing.rooms === 1 ? 'комната' : (listing.rooms || 0) < 5 ? 'комнаты' : 'комнат'}</span></span>
                    <span style="display: flex; align-items: center; gap: 0.25rem; white-space: nowrap;"><span>${listing.area || 0} м²</span></span>
                </div>
                ${amenitiesHtml}
        </div>
    `;
    
    const imageEl = card.querySelector('img');
    if (imageEl) {
        // Используем ленивую загрузку для карточек в списке
        registerLazyImage(imageEl, coverImage);
        // Добавляем обработчик ошибок
        imageEl.onerror = function() {
            this.src = PLACEHOLDER_IMAGE_ERROR;
        };
    }
    return card;
    } catch (error) {
        console.error('Ошибка создания карточки объявления:', listing?.id, error);
        return null;
    }
}

async function displayListingDetail(listingId) {
    const container = document.getElementById('listingDetail');
    if (!container) return;
    
    try {
        const listing = getListingById(listingId);
        if (!listing) {
            container.innerHTML = '<p>Объявление не найдено</p>';
            return;
        }
        
        updateListingMeta(listing);
        
        const user = getCurrentUser();
        const isOwner = user && listing.ownerId === user.id;
        const isFav = user ? await isFavorite(listingId) : false;
        
        // Нормализуем изображения из галереи или используем основное изображение
        const normalizedGallery = normalizeImageArray(listing.gallery || []);
        const normalizedImage = getImageUrl(listing.image);
        const galleryImages = normalizedGallery.length > 0
            ? normalizedGallery
            : (normalizedImage ? [normalizedImage] : [PLACEHOLDER_APARTMENT_LARGE]);
        const primaryImage = galleryImages[0];
        const hasMultipleImages = galleryImages.length > 1;
    
    // Рейтинг
    const ratingHtml = listing.rating > 0 ? `
        <div style="display: flex; align-items: center; gap: 1rem; margin: 1rem 0;">
            ${renderStarRating(parseFloat(listing.rating))}
            <span style="color: var(--text-secondary);">(${listing.reviewsCount || 0} ${listing.reviewsCount === 1 ? 'отзыв' : listing.reviewsCount < 5 ? 'отзыва' : 'отзывов'})</span>
        </div>
    ` : '';
    
    // Удобства
    const amenities = [];
    if (listing.hasAirConditioning) amenities.push({ icon: '❄', text: 'Кондиционер' });
    if (listing.hasDishwasher) amenities.push({ icon: '🍽', text: 'Посудомоечная машина' });
    if (listing.hasParking) amenities.push({ icon: '🅿', text: 'Парковка' });
    if (listing.petsAllowed) amenities.push({ icon: '🐾', text: 'Можно с животными' });
    if (listing.eventsAllowed) amenities.push({ icon: '🎉', text: 'Подходит для мероприятий' });
    if (listing.quietYard) amenities.push({ icon: '🌳', text: 'Тихий двор' });
    
    const amenitiesHtml = amenities.length > 0 ? `
        <div class="amenities" style="margin: 1.5rem 0; padding: 1.25rem; background: var(--bg-secondary); border-radius: 8px; border: 1px solid var(--border-color);">
            <h4 style="margin-bottom: 1rem; color: var(--primary-color); font-weight: 600; font-size: 1.1rem;">Удобства</h4>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.75rem;">
                ${amenities.map(a => `<div style="display: flex; align-items: center; gap: 0.5rem; color: var(--text-primary);"><span style="font-size: 1.1rem;">${a.icon}</span><span>${a.text}</span></div>`).join('')}
            </div>
        </div>
    ` : '';
    
        const thumbnailsHtml = hasMultipleImages ? galleryImages.map((img, index) => `
            <button type="button" class="listing-gallery-thumb${index === 0 ? ' active' : ''}" data-index="${index}">
                <img src="${LAZY_IMAGE_PLACEHOLDER}" alt="Фото ${index + 1}">
            </button>
        `).join('') : '';

        container.innerHTML = `
        <div class="listing-detail">
            <div class="listing-gallery">
                <div class="listing-gallery-main">
                    ${hasMultipleImages ? `<button type="button" class="gallery-nav gallery-prev" aria-label="Предыдущее фото">&lsaquo;</button>` : ''}
                    <img src="${LAZY_IMAGE_PLACEHOLDER}" alt="${listing.title}">
                    <button type="button" class="gallery-lightbox-btn" aria-label="Открыть галерею">&#128269;</button>
                    ${hasMultipleImages ? `<button type="button" class="gallery-nav gallery-next" aria-label="Следующее фото">&rsaquo;</button>` : ''}
                </div>
                ${hasMultipleImages ? `
                <div class="listing-gallery-thumbs">
                    ${thumbnailsHtml}
                </div>` : ''}
            </div>
            <div class="listing-detail-content">
                <h2>${listing.title}</h2>
                <div class="price">${listing.price} BYN/сутки</div>
                ${ratingHtml}
                <div class="location" style="display: flex; align-items: center; gap: 0.5rem; color: var(--text-secondary); margin: 0.75rem 0;">
                    <span>${listing.city}, ${listing.address}</span>
                </div>
                <div class="description" style="margin: 1rem 0; line-height: 1.7; color: var(--text-primary);">${listing.description}</div>
                ${listing.virtualTourUrl ? `
                <div class="virtual-tour" style="margin: 1rem 0;">
                    <h4 style="margin-bottom: 0.5rem; color: var(--primary-color); font-weight: 600; font-size: 1.1rem;">Виртуальный 360° тур</h4>
                    <div style="position: relative; padding-top: 56.25%; border-radius: 8px; overflow: hidden; border: 1px solid var(--border-color); background: var(--bg-secondary);">
                        <iframe src="${listing.virtualTourUrl}" style="position: absolute; inset: 0; width: 100%; height: 100%; border: 0;" loading="lazy" allowfullscreen referrerpolicy="no-referrer-when-downgrade"></iframe>
                    </div>
                </div>
                ` : ''}
                <div class="details" style="display: flex; flex-wrap: wrap; gap: 1.5rem; margin: 1rem 0; padding: 1rem; background: var(--bg-secondary); border-radius: 8px; font-size: 0.95rem;">
                    <span style="display: flex; align-items: center; gap: 0.5rem;"><span>${listing.rooms} ${listing.rooms === 1 ? 'комната' : listing.rooms < 5 ? 'комнаты' : 'комнат'}</span></span>
                    <span style="display: flex; align-items: center; gap: 0.5rem;"><span>${listing.area} м²</span></span>
                    <span style="display: flex; align-items: center; gap: 0.5rem; color: var(--text-secondary);"><span>Владелец: ${listing.ownerName}</span></span>
                </div>
                ${amenitiesHtml}
                
                ${(() => {
                    const contactInfo = listing.contactInfo || {};
                    const socialNetworks = contactInfo.socialNetworks || [];
                    const hasPhone = contactInfo.phone || (contactInfo.useProfileContacts && listing.ownerId);
                    const hasEmail = contactInfo.email || (contactInfo.useProfileContacts && listing.ownerId);
                    const hasSocial = socialNetworks.length > 0;
                    
                    if (!hasPhone && !hasEmail && !hasSocial) return '';
                    
                    const socialIcons = {
                        telegram: '📱',
                        viber: '💬',
                        whatsapp: '💬',
                        instagram: '📷',
                        facebook: '👥',
                        vk: '🔵',
                        email: '✉️',
                        phone: '📞',
                        other: '🔗'
                    };
                    
                    const socialLabels = {
                        telegram: 'Telegram',
                        viber: 'Viber',
                        whatsapp: 'WhatsApp',
                        instagram: 'Instagram',
                        facebook: 'Facebook',
                        vk: 'VKontakte',
                        email: 'Email',
                        phone: 'Телефон',
                        other: 'Другое'
                    };
                    
                    const formatSocialLink = (type, value) => {
                        if (!value) return '';
                        const cleanValue = value.trim();
                        
                        if (type === 'telegram') {
                            if (cleanValue.startsWith('@')) {
                                return `https://t.me/${cleanValue.substring(1)}`;
                            } else if (cleanValue.startsWith('http')) {
                                return cleanValue;
                            } else {
                                return `https://t.me/${cleanValue}`;
                            }
                        } else if (type === 'whatsapp') {
                            const phone = cleanValue.replace(/[^\d+]/g, '');
                            return `https://wa.me/${phone}`;
                        } else if (type === 'viber') {
                            const phone = cleanValue.replace(/[^\d+]/g, '');
                            return `viber://chat?number=${phone}`;
                        } else if (type === 'instagram') {
                            if (cleanValue.startsWith('@')) {
                                return `https://instagram.com/${cleanValue.substring(1)}`;
                            } else if (cleanValue.startsWith('http')) {
                                return cleanValue;
                            } else {
                                return `https://instagram.com/${cleanValue}`;
                            }
                        } else if (type === 'email') {
                            return cleanValue.startsWith('mailto:') ? cleanValue : `mailto:${cleanValue}`;
                        } else if (type === 'phone') {
                            return cleanValue.startsWith('tel:') ? cleanValue : `tel:${cleanValue}`;
                        } else if (cleanValue.startsWith('http')) {
                            return cleanValue;
                        }
                        return cleanValue;
                    };
                    
                    let contactHtml = '<div class="contact-info" style="margin: 1.5rem 0; padding: 1.5rem; background: var(--bg-secondary); border-radius: 8px; border: 1px solid var(--border-color);">';
                    contactHtml += '<h4 style="margin-bottom: 1rem; color: var(--primary-color); font-weight: 600; font-size: 1.1rem;">Контактная информация</h4>';
                    contactHtml += '<div style="display: flex; flex-direction: column; gap: 1rem;">';
                    
                    if (hasPhone) {
                        const phone = contactInfo.phone || '';
                        contactHtml += `<div style="display: flex; align-items: center; gap: 0.75rem;">
                            <span style="font-size: 1.2rem;">📞</span>
                            <a href="tel:${phone}" style="color: var(--primary-color); text-decoration: none; font-weight: 500;">${phone || 'Телефон владельца'}</a>
                        </div>`;
                    }
                    
                    if (hasEmail) {
                        const email = contactInfo.email || '';
                        contactHtml += `<div style="display: flex; align-items: center; gap: 0.75rem;">
                            <span style="font-size: 1.2rem;">✉️</span>
                            <a href="mailto:${email}" style="color: var(--primary-color); text-decoration: none; font-weight: 500;">${email || 'Email владельца'}</a>
                        </div>`;
                    }
                    
                    if (hasSocial) {
                        socialNetworks.forEach(sn => {
                            const link = formatSocialLink(sn.type, sn.value);
                            const icon = socialIcons[sn.type] || '🔗';
                            const label = socialLabels[sn.type] || 'Ссылка';
                            
                            contactHtml += `<div style="display: flex; align-items: center; gap: 0.75rem;">
                                <span style="font-size: 1.2rem;">${icon}</span>
                                ${link ? `<a href="${link}" target="_blank" rel="noopener noreferrer" style="color: var(--primary-color); text-decoration: none; font-weight: 500;">${label}: ${sn.value}</a>` : `<span style="color: var(--text-primary);">${label}: ${sn.value}</span>`}
                            </div>`;
                        });
                    }
                    
                    contactHtml += '</div></div>';
                    return contactHtml;
                })()}
                
                ${isOwner ? `
                    <div class="listing-actions">
                        <a href="edit-listing.html?id=${listing.id}" class="btn btn-primary" style="flex: 1 1 auto; min-width: 140px;">Редактировать</a>
                        <button onclick="deleteListingConfirm('${listing.id}')" class="btn btn-secondary" style="flex: 1 1 auto; min-width: 120px;">Удалить</button>
                    </div>
                ` : `
                    <div class="listing-actions" style="display: flex; gap: 1rem; flex-wrap: wrap;">
                        <a href="calendar.html?listingId=${listing.id}" class="btn btn-primary" style="flex: 1 1 auto; min-width: 200px; text-align: center;">📅 Забронировать</a>
                        <button onclick="startConversation('${listing.ownerId}', '${listing.ownerName}')" class="btn btn-secondary" style="flex: 1 1 auto; min-width: 160px;">Написать владельцу</button>
                        ${user ? `
                            <button class="favorite-btn ${isFav ? 'active' : ''}" 
                                    data-listing-id="${listing.id}"
                                    onclick="${isFav ? `removeFromFavorites('${listing.id}')` : `addToFavorites('${listing.id}')`};"
                                    style="flex: 0 1 auto; min-width: auto; white-space: nowrap;">
                                ${isFav ? '♥ В избранном' : '♡ В избранное'}
                            </button>
                        ` : ''}
                    </div>
                `}
            </div>
        </div>
    `;
    
        const galleryState = {
            images: galleryImages,
            currentIndex: 0
        };
        const mainImageEl = container.querySelector('.listing-gallery-main img');
        const prevBtn = container.querySelector('.gallery-prev');
        const nextBtn = container.querySelector('.gallery-next');
        const lightboxBtn = container.querySelector('.gallery-lightbox-btn');
        const thumbButtons = Array.from(container.querySelectorAll('.listing-gallery-thumb'));
        let lightboxThumbButtons = [];
        let lightboxOverlay = null;
        let lightboxImageEl = null;

        if (mainImageEl) {
            // Загружаем главное изображение сразу без ленивой загрузки
            mainImageEl.src = primaryImage;
            mainImageEl.dataset.current = primaryImage;
            mainImageEl.onerror = function() {
                this.src = PLACEHOLDER_IMAGE_ERROR_LARGE;
            };
        }
        thumbButtons.forEach(btn => {
            const thumbImg = btn.querySelector('img');
            if (!thumbImg) return;
            const idx = Number(btn.dataset.index);
            registerLazyImage(thumbImg, galleryImages[idx]);
            thumbImg.onerror = function() {
                this.src = PLACEHOLDER_PHOTO;
            };
        });

        const setActiveThumbs = (index) => {
            thumbButtons.forEach(btn => btn.classList.toggle('active', Number(btn.dataset.index) === index));
            lightboxThumbButtons.forEach(btn => btn.classList.toggle('active', Number(btn.dataset.index) === index));
        };

        const updateMainImage = (index) => {
            if (!galleryState.images.length) return;
            const normalizedIndex = ((index % galleryState.images.length) + galleryState.images.length) % galleryState.images.length;
            galleryState.currentIndex = normalizedIndex;
            const targetSrc = galleryState.images[normalizedIndex];
            if (mainImageEl && mainImageEl.dataset.current !== targetSrc) {
                // Загружаем изображение сразу при переключении
                mainImageEl.src = targetSrc;
                mainImageEl.dataset.current = targetSrc;
                mainImageEl.onerror = function() {
                    this.src = PLACEHOLDER_IMAGE_ERROR_LARGE;
                };
            }
            setActiveThumbs(normalizedIndex);
        };

        const isLightboxOpen = () => document.getElementById('listingLightbox')?.classList.contains('visible');

        const setLightboxImage = (index) => {
            if (!lightboxOverlay || !galleryState.images.length) return;
            const normalizedIndex = ((index % galleryState.images.length) + galleryState.images.length) % galleryState.images.length;
            galleryState.currentIndex = normalizedIndex;
            if (!lightboxImageEl) {
                lightboxImageEl = lightboxOverlay.querySelector('.lightbox-image');
            }
            if (lightboxImageEl) {
                lightboxImageEl.src = galleryState.images[normalizedIndex];
                lightboxImageEl.alt = `${listing.title} — фото ${normalizedIndex + 1}`;
                lightboxImageEl.onerror = function() {
                    this.src = createPlaceholderImage(800, 600, 'Изображение не загружено');
                };
            }
            const thumbsContainer = lightboxOverlay.querySelector('.lightbox-thumbs');
            thumbsContainer.innerHTML = galleryState.images.map((img, idx) => `
                <button type="button" class="lightbox-thumb${idx === normalizedIndex ? ' active' : ''}" data-index="${idx}">
                    <img src="${img}" alt="Фото ${idx + 1}">
                </button>
            `).join('');
            lightboxThumbButtons = Array.from(thumbsContainer.querySelectorAll('.lightbox-thumb'));
            lightboxThumbButtons.forEach(btn => btn.addEventListener('click', () => {
                updateMainImage(Number(btn.dataset.index));
                setLightboxImage(Number(btn.dataset.index));
            }));
        };

        const stepGallery = (direction) => {
            if (galleryState.images.length < 2) return;
            updateMainImage(galleryState.currentIndex + direction);
            if (isLightboxOpen()) {
                setLightboxImage(galleryState.currentIndex);
            }
        };

        const ensureLightbox = () => {
            let overlay = document.getElementById('listingLightbox');
            if (!overlay) {
                overlay = document.createElement('div');
                overlay.id = 'listingLightbox';
                overlay.className = 'lightbox-overlay';
                overlay.innerHTML = `
                    <div class="lightbox-content" role="dialog" aria-modal="true">
                        <button type="button" class="lightbox-close" aria-label="Закрыть">&times;</button>
                        <div class="lightbox-body">
                            <button type="button" class="lightbox-nav lightbox-prev" aria-label="Предыдущее фото">&lsaquo;</button>
                            <img class="lightbox-image" src="" alt="">
                            <button type="button" class="lightbox-nav lightbox-next" aria-label="Следующее фото">&rsaquo;</button>
                        </div>
                        <div class="lightbox-thumbs"></div>
                    </div>
                `;
                document.body.appendChild(overlay);
            }
            return overlay;
        };

        const closeLightbox = () => {
            if (!lightboxOverlay) return;
            lightboxOverlay.classList.remove('visible');
            document.body.classList.remove('no-scroll');
            document.removeEventListener('keydown', handleLightboxKey);
            lightboxThumbButtons = [];
        };

        const navigateLightbox = (direction) => {
            if (galleryState.images.length < 2) return;
            stepGallery(direction);
            setLightboxImage(galleryState.currentIndex);
        };

        const handleLightboxKey = (event) => {
            if (!isLightboxOpen()) return;
            if (event.key === 'Escape') {
                closeLightbox();
            } else if (event.key === 'ArrowRight') {
                navigateLightbox(1);
            } else if (event.key === 'ArrowLeft') {
                navigateLightbox(-1);
            }
        };

        const openLightbox = (index) => {
            if (!galleryState.images.length) return;
            lightboxOverlay = ensureLightbox();
            lightboxImageEl = lightboxOverlay.querySelector('.lightbox-image');
            lightboxOverlay.classList.add('visible');
            document.body.classList.add('no-scroll');
            setLightboxImage(index);
            const closeBtn = lightboxOverlay.querySelector('.lightbox-close');
            const prevBtnLb = lightboxOverlay.querySelector('.lightbox-prev');
            const nextBtnLb = lightboxOverlay.querySelector('.lightbox-next');
            prevBtnLb.style.display = galleryState.images.length > 1 ? '' : 'none';
            nextBtnLb.style.display = galleryState.images.length > 1 ? '' : 'none';
            closeBtn.onclick = closeLightbox;
            prevBtnLb.onclick = () => navigateLightbox(-1);
            nextBtnLb.onclick = () => navigateLightbox(1);
            lightboxOverlay.onclick = (event) => {
                if (event.target === lightboxOverlay) {
                    closeLightbox();
                }
            };
            document.addEventListener('keydown', handleLightboxKey);
        };

        prevBtn?.addEventListener('click', () => stepGallery(-1));
        nextBtn?.addEventListener('click', () => stepGallery(1));
        thumbButtons.forEach(btn => btn.addEventListener('click', () => updateMainImage(Number(btn.dataset.index))));
        lightboxBtn?.addEventListener('click', () => openLightbox(galleryState.currentIndex));
        mainImageEl?.addEventListener('click', () => openLightbox(galleryState.currentIndex));

        updateMainImage(0);
    
    // Показать секцию бронирования только если пользователь авторизован и не владелец
    const bookingSection = document.getElementById('bookingSection');
    if (bookingSection && user && !isOwner) {
        bookingSection.style.display = 'block';
    }
    } catch (error) {
        console.error('Ошибка загрузки деталей объявления:', error);
        container.innerHTML = '<p>Ошибка загрузки данных</p>';
    }
}

function updateListingMeta(listing) {
    try {
        if (!listing) return;
        
        const title = `${listing.title} — аренда за ${listing.price} BYN/сутки`;
        const descriptionSource = listing.description || `${listing.city}, ${listing.address}`;
        const description = descriptionSource.length > 200 ? `${descriptionSource.slice(0, 197)}...` : descriptionSource;
        
        // Нормализуем изображения для мета-тегов
        const normalizedGallery = normalizeImageArray(listing.gallery || []);
        const normalizedImage = getImageUrl(listing.image);
        const primaryImage = normalizedGallery.length > 0
            ? normalizedGallery[0]
            : (normalizedImage || '');
        
        document.title = title;
        
        const setMetaContent = (selector, content) => {
            const element = document.querySelector(selector);
            if (element && content) {
                element.setAttribute('content', content);
            }
        };
        
        setMetaContent('meta[name="description"]', description);
        setMetaContent('meta[property="og:title"]', title);
        setMetaContent('meta[property="og:description"]', description);
        setMetaContent('meta[property="og:image"]', primaryImage);
        
        const schemaEl = document.getElementById('listingSchema');
        if (schemaEl) {
            const schemaData = {
                "@context": "https://schema.org",
                "@type": "Apartment",
                "name": listing.title,
                "description": listing.description,
                "address": {
                    "@type": "PostalAddress",
                    "streetAddress": listing.address,
                    "addressLocality": listing.city
                },
                "numberOfRoomsTotal": listing.rooms,
                "floorSize": listing.area ? {
                    "@type": "QuantitativeValue",
                    "value": listing.area,
                    "unitCode": "MTK"
                } : undefined,
                "offers": {
                    "@type": "Offer",
                    "price": listing.price,
                    "priceCurrency": "BYN",
                    "availability": "https://schema.org/InStock"
                },
                "amenityFeature": [
                    listing.hasAirConditioning ? { "@type": "LocationFeatureSpecification", "name": "Кондиционер", "value": true } : null,
                    listing.hasDishwasher ? { "@type": "LocationFeatureSpecification", "name": "Посудомоечная машина", "value": true } : null,
                    listing.hasParking ? { "@type": "LocationFeatureSpecification", "name": "Парковка", "value": true } : null,
                    listing.petsAllowed ? { "@type": "LocationFeatureSpecification", "name": "Можно с животными", "value": true } : null,
                    listing.eventsAllowed ? { "@type": "LocationFeatureSpecification", "name": "Подходит для мероприятий", "value": true } : null,
                    listing.quietYard ? { "@type": "LocationFeatureSpecification", "name": "Тихий двор", "value": true } : null
                ].filter(Boolean),
                "image": normalizedGallery.length > 0 ? normalizedGallery : (normalizedImage ? [normalizedImage] : [])
            };
            
            schemaEl.textContent = JSON.stringify(schemaData, null, 2);
        }
    } catch (error) {
        console.error('Ошибка обновления мета-тегов объявления:', error);
    }
}

function deleteListingConfirm(listingId) {
    if (confirm('Вы уверены, что хотите удалить это объявление?')) {
        if (deleteListing(listingId)) {
            window.location.href = 'dashboard.html';
        } else {
            alert('Ошибка при удалении объявления');
        }
    }
}

function loadListingForEdit(listingId) {
    const listing = getListingById(listingId);
    const user = getCurrentUser();
    
    if (!listing || !user || listing.ownerId !== user.id) {
        window.location.href = 'dashboard.html';
        return;
    }
    
    document.getElementById('title').value = listing.title;
    document.getElementById('description').value = listing.description;
    document.getElementById('address').value = listing.address;
    document.getElementById('city').value = listing.city;
    document.getElementById('price').value = listing.price;
    document.getElementById('rooms').value = listing.rooms;
    document.getElementById('area').value = listing.area;
    document.getElementById('image').value = listing.image || '';
    
    // Загрузить координаты, если они есть
    if (listing.latitude) {
        document.getElementById('latitude').value = listing.latitude;
    }
    if (listing.longitude) {
        document.getElementById('longitude').value = listing.longitude;
    }
    
    // Загрузить удобства
    document.getElementById('hasAirConditioning').checked = listing.hasAirConditioning || false;
    document.getElementById('hasDishwasher').checked = listing.hasDishwasher || false;
    document.getElementById('hasParking').checked = listing.hasParking || false;
    document.getElementById('petsAllowed').checked = listing.petsAllowed || false;
    document.getElementById('eventsAllowed').checked = listing.eventsAllowed || false;
    document.getElementById('quietYard').checked = listing.quietYard || false;
}

// Проверка доступности квартиры на указанные даты
function isListingAvailable(listingId, checkIn, checkOut) {
    if (!checkIn || !checkOut) return true; // Если даты не указаны, считаем доступной
    
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    
    if (checkInDate >= checkOutDate) return false; // Некорректный диапазон
    
    const allBookings = getCachedData('bookings');
    const listingBookings = allBookings.filter(b => 
        b.listingId === listingId && 
        b.status === 'confirmed' // Только подтвержденные бронирования
    );
    
    // Проверяем пересечения с существующими бронированиями
    for (const booking of listingBookings) {
        const bookingCheckIn = new Date(booking.checkIn);
        const bookingCheckOut = new Date(booking.checkOut);
        
        // Проверяем пересечение дат
        if (checkInDate < bookingCheckOut && checkOutDate > bookingCheckIn) {
            return false; // Есть пересечение - квартира занята
        }
    }
    
    return true; // Квартира доступна
}

// Дебаунс для поиска (задержка перед выполнением)
let searchDebounceTimer = null;
const SEARCH_HISTORY_STORAGE_KEY = 'listingSearchHistory';
let lastSearchSignature = '';
let filtersInitialized = false;
let priceRangeConfig = { min: 0, max: 1000 };

function initializeListingFilters(listings) {
    try {
        populateCityOptions(listings);
        populateDistrictOptions(listings);
        populateMetroOptions(listings);
        configurePriceRangeBounds(listings);
        renderSearchHistory();
        if (!filtersInitialized) {
            filtersInitialized = true;
        }
    } catch (error) {
        console.error('Ошибка инициализации фильтров:', error);
    }
}

function populateDistrictOptions(listings) {
    const datalist = document.getElementById('districtsDatalist');
    if (!datalist) return;
    try {
        datalist.innerHTML = '';
        const districts = [...new Set(
            (listings || [])
                .map(listing => listing.district)
                .filter(Boolean)
        )].sort((a, b) => a.localeCompare(b, 'ru'));
        districts.forEach(district => {
            const option = document.createElement('option');
            option.value = district;
            datalist.appendChild(option);
        });
    } catch (error) {
        console.error('Ошибка заполнения списка районов:', error);
    }
}

function populateMetroOptions(listings) {
    const datalist = document.getElementById('metroDatalist');
    if (!datalist) return;
    try {
        // Сохраняем существующие опции (если есть статические)
        const existingOptions = Array.from(datalist.querySelectorAll('option')).map(opt => opt.value);
        datalist.innerHTML = '';
        
        // Добавляем опции из объявлений
        const metroStations = [...new Set(
            (listings || [])
                .map(listing => listing.metro)
                .filter(Boolean)
        )].sort((a, b) => a.localeCompare(b, 'ru'));
        
        // Объединяем с существующими опциями
        const allMetroStations = [...new Set([...existingOptions, ...metroStations])].sort((a, b) => a.localeCompare(b, 'ru'));
        
        allMetroStations.forEach(metro => {
            const option = document.createElement('option');
            option.value = metro;
            datalist.appendChild(option);
        });
    } catch (error) {
        console.error('Ошибка заполнения списка метро:', error);
    }
}

function populateCityOptions(listings) {
    const datalist = document.getElementById('citiesDatalist');
    if (!datalist) return;
    try {
        datalist.innerHTML = '';
        const cities = [...new Set(
            (listings || [])
                .map(listing => listing.city)
                .filter(Boolean)
        )].sort((a, b) => a.localeCompare(b, 'ru'));
        cities.forEach(city => {
            const option = document.createElement('option');
            option.value = city;
            datalist.appendChild(option);
        });
    } catch (error) {
        console.error('Ошибка заполнения списка городов:', error);
    }
}

function configurePriceRangeBounds(listings) {
    try {
        const minRangeEl = document.getElementById('priceRangeMin');
        const maxRangeEl = document.getElementById('priceRangeMax');
        const minInputEl = document.getElementById('priceMinInput');
        const maxInputEl = document.getElementById('priceMaxInput');
        if (!minRangeEl || !maxRangeEl || !minInputEl || !maxInputEl) {
            return;
        }
        const prices = (listings || [])
            .map(listing => Number(listing.price) || 0)
            .filter(price => price >= 0);
        if (prices.length === 0) {
            priceRangeConfig = { min: 0, max: 1000 };
        } else {
            let minPrice = Math.min(...prices);
            let maxPrice = Math.max(...prices);
            if (minPrice === maxPrice) {
                maxPrice = minPrice + 50;
            }
            minPrice = Math.max(0, Math.floor(minPrice / 5) * 5);
            maxPrice = Math.ceil(maxPrice / 5) * 5;
            priceRangeConfig = { min: minPrice, max: Math.max(minPrice + 10, maxPrice) };
        }
        const { min, max } = priceRangeConfig;
        [minRangeEl, maxRangeEl].forEach(rangeEl => {
            rangeEl.min = min;
            rangeEl.max = max;
            rangeEl.step = 5;
        });
        const currentMin = Number(minInputEl.value);
        const currentMax = Number(maxInputEl.value);
        const clampedMin = Number.isFinite(currentMin) ? Math.max(min, Math.min(currentMin, max)) : min;
        const clampedMax = Number.isFinite(currentMax) ? Math.max(min, Math.min(currentMax, max)) : max;
        minInputEl.value = clampedMin;
        maxInputEl.value = clampedMax < clampedMin ? clampedMin : clampedMax;
        minRangeEl.value = minInputEl.value;
        maxRangeEl.value = maxInputEl.value;
        updatePriceRangeDisplay(Number(minInputEl.value), Number(maxInputEl.value));
    } catch (error) {
        console.error('Ошибка настройки диапазона цен:', error);
    }
}

function updatePriceRangeDisplay(min, max) {
    const display = document.getElementById('priceRangeDisplay');
    if (display) {
        display.textContent = `${Math.round(min)} — ${Math.round(max)} BYN`;
    }
}

function updatePriceRange() {
    try {
        const minRangeEl = document.getElementById('priceRangeMin');
        const maxRangeEl = document.getElementById('priceRangeMax');
        const minInputEl = document.getElementById('priceMinInput');
        const maxInputEl = document.getElementById('priceMaxInput');
        if (!minRangeEl || !maxRangeEl || !minInputEl || !maxInputEl) {
            return;
        }
        let minValue = Number(minRangeEl.value);
        let maxValue = Number(maxRangeEl.value);
        if (minValue > maxValue - 5) {
            minValue = maxValue - 5;
            minRangeEl.value = minValue;
        }
        if (minValue < priceRangeConfig.min) {
            minValue = priceRangeConfig.min;
            minRangeEl.value = minValue;
        }
        if (maxValue > priceRangeConfig.max) {
            maxValue = priceRangeConfig.max;
            maxRangeEl.value = maxValue;
        }
        minInputEl.value = minValue;
        maxInputEl.value = maxValue;
        updatePriceRangeDisplay(minValue, maxValue);
        void filterListings();
    } catch (error) {
        console.error('Ошибка обновления диапазона цен:', error);
    }
}

async function handlePriceInputChange() {
    try {
        const minInputEl = document.getElementById('priceMinInput');
        const maxInputEl = document.getElementById('priceMaxInput');
        const minRangeEl = document.getElementById('priceRangeMin');
        const maxRangeEl = document.getElementById('priceRangeMax');
        if (!minInputEl || !maxInputEl || !minRangeEl || !maxRangeEl) return;
        let minValue = Number(minInputEl.value);
        let maxValue = Number(maxInputEl.value);
        if (Number.isNaN(minValue)) minValue = priceRangeConfig.min;
        if (Number.isNaN(maxValue)) maxValue = priceRangeConfig.max;
        minValue = Math.max(priceRangeConfig.min, Math.min(minValue, priceRangeConfig.max));
        maxValue = Math.max(priceRangeConfig.min, Math.min(maxValue, priceRangeConfig.max));
        if (minValue > maxValue) {
            maxValue = minValue;
        }
        minInputEl.value = minValue;
        maxInputEl.value = maxValue;
        minRangeEl.value = minValue;
        maxRangeEl.value = maxValue;
        updatePriceRangeDisplay(minValue, maxValue);
        await filterListings();
    } catch (error) {
        console.error('Ошибка обработки ввода цены:', error);
    }
}

async function resetAllFilters() {
    try {
        const idsToClear = [
            'searchInput',
            'cityInput',
            'checkInDate',
            'checkOutDate',
            'filterRooms',
            'filterDistrict',
            'filterMetro',
            'filterGuests',
            'filterPropertyType'
        ];
        idsToClear.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
        const sortSelect = document.getElementById('sortSelect');
        if (sortSelect) sortSelect.value = 'relevance';
        // Сбрасываем select-фильтры
        const selectFilterIds = [
            'filterAirConditioning',
            'filterParking',
            'filterWiFi',
            'filterWashingMachine'
        ];
        selectFilterIds.forEach(id => {
            const select = document.getElementById(id);
            if (select) select.value = '';
        });
        
        // Сбрасываем checkbox-фильтры
        const checkboxIds = [
            'filterDishwasher',
            'filterPets',
            'filterEvents',
            'filterQuietYard',
            'filterInstantBooking',
            'filterBalcony',
            'filterElevator',
            'filterSmoking'
        ];
        checkboxIds.forEach(id => {
            const checkbox = document.getElementById(id);
            if (checkbox) checkbox.checked = false;
        });
        const minInputEl = document.getElementById('priceMinInput');
        const maxInputEl = document.getElementById('priceMaxInput');
        const minRangeEl = document.getElementById('priceRangeMin');
        const maxRangeEl = document.getElementById('priceRangeMax');
        if (minInputEl && maxInputEl && minRangeEl && maxRangeEl) {
            minInputEl.value = priceRangeConfig.min;
            maxInputEl.value = priceRangeConfig.max;
            minRangeEl.value = priceRangeConfig.min;
            maxRangeEl.value = priceRangeConfig.max;
            updatePriceRangeDisplay(priceRangeConfig.min, priceRangeConfig.max);
        }
        lastSearchSignature = '';
        await filterListings();
    } catch (error) {
        console.error('Ошибка сброса фильтров:', error);
    }
}

function renderSearchHistory() {
    try {
        const container = document.getElementById('searchHistoryContainer');
        if (!container) return;
        container.innerHTML = '';
        const history = JSON.parse(localStorage.getItem(SEARCH_HISTORY_STORAGE_KEY) || '[]');
        container.style.display = history.length ? 'flex' : 'none';
        history.forEach(entry => {
            const button = document.createElement('button');
            const parts = [];
            if (entry.term) parts.push(entry.term);
            if (entry.city) parts.push(entry.city);
            button.textContent = parts.join(' • ');
            button.title = 'Применить поиск';
            button.addEventListener('click', () => {
                applySearchHistory(entry);
            });
            container.appendChild(button);
        });
    } catch (error) {
        console.error('Ошибка отображения истории поиска:', error);
    }
}

function applySearchHistory(entry) {
    try {
        if (!entry) return;
        const searchInput = document.getElementById('searchInput');
        const cityInput = document.getElementById('cityInput');
        if (searchInput) searchInput.value = entry.term || '';
        if (cityInput) cityInput.value = entry.city || '';
        void filterListings();
    } catch (error) {
        console.error('Ошибка применения истории поиска:', error);
    }
}

function saveSearchQueryIfNeeded(termRaw, cityRaw) {
    try {
        const term = (termRaw || '').trim();
        const city = (cityRaw || '').trim();
        if (!term && !city) {
            lastSearchSignature = '';
            return;
        }
        const signature = `${term.toLowerCase()}|${city.toLowerCase()}`;
        if (signature === lastSearchSignature) return;
        lastSearchSignature = signature;
        const history = JSON.parse(localStorage.getItem(SEARCH_HISTORY_STORAGE_KEY) || '[]')
            .filter(item => item.signature !== signature);
        history.unshift({
            term,
            city,
            signature,
            timestamp: Date.now()
        });
        localStorage.setItem(SEARCH_HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, 5)));
        renderSearchHistory();
    } catch (error) {
        console.error('Ошибка сохранения истории поиска:', error);
    }
}

function applyListingSort(listings, sortValue) {
    const sorted = [...listings];
    switch (sortValue) {
        case 'price-asc':
            sorted.sort((a, b) => (a.price || 0) - (b.price || 0));
            break;
        case 'price-desc':
            sorted.sort((a, b) => (b.price || 0) - (a.price || 0));
            break;
        case 'rating-desc':
            sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
            break;
        case 'date-desc':
            sorted.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
            break;
        case 'date-asc':
            sorted.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
            break;
        default:
            break;
    }
    return sorted;
}

function debounceSearch(func, delay) {
    return function(...args) {
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(() => func.apply(this, args), delay);
    };
}

async function filterListings() {
    try {
        const rawSearchTerm = document.getElementById('searchInput')?.value || '';
        const searchTerm = rawSearchTerm.toLowerCase();
        const cityValueRaw = document.getElementById('cityInput')?.value || '';
        const cityValue = cityValueRaw.toLowerCase().trim();
        const priceMin = parseFloat(document.getElementById('priceMinInput')?.value) || priceRangeConfig.min;
        const priceMax = parseFloat(document.getElementById('priceMaxInput')?.value) || priceRangeConfig.max;
        const checkInDate = document.getElementById('checkInDate')?.value || '';
        const checkOutDate = document.getElementById('checkOutDate')?.value || '';
        const sortValue = document.getElementById('sortSelect')?.value || 'relevance';
        
        // Расширенные фильтры
        const airConditioningFilter = document.getElementById('filterAirConditioning')?.value || '';
        const hasDishwasher = document.getElementById('filterDishwasher')?.checked || false;
        const parkingFilter = document.getElementById('filterParking')?.value || '';
        const wifiFilter = document.getElementById('filterWiFi')?.value || '';
        const washingMachineFilter = document.getElementById('filterWashingMachine')?.value || '';
        const petsAllowed = document.getElementById('filterPets')?.checked || false;
        const eventsAllowed = document.getElementById('filterEvents')?.checked || false;
        const quietYard = document.getElementById('filterQuietYard')?.checked || false;
        const hasBalcony = document.getElementById('filterBalcony')?.checked || false;
        const hasElevator = document.getElementById('filterElevator')?.checked || false;
        const smokingAllowed = document.getElementById('filterSmoking')?.checked || false;
        
        // Новые фильтры
        const rooms = document.getElementById('filterRooms')?.value || '';
        const district = (document.getElementById('filterDistrict')?.value || '').toLowerCase().trim();
        const metro = (document.getElementById('filterMetro')?.value || '').toLowerCase().trim();
        const guestsValue = document.getElementById('filterGuests')?.value || '';
        const guests = guestsValue ? parseInt(guestsValue) : 0;
        const propertyType = document.getElementById('filterPropertyType')?.value || '';
        const instantBooking = document.getElementById('filterInstantBooking')?.checked || false;
    
    const container = document.getElementById('listingsContainer');
    if (!container) return;
    
        const listings = getAllListings();
        container.innerHTML = '';
        
        const filtered = listings.filter(listing => {
            try {
            const matchesSearch = !searchTerm || 
                listing.title.toLowerCase().includes(searchTerm) ||
                listing.city.toLowerCase().includes(searchTerm) ||
                listing.address.toLowerCase().includes(searchTerm);
                const matchesCity = !cityValue || (listing.city || '').toLowerCase().includes(cityValue);
                
                // Динамическое ценообразование
                const currentPrice = getDynamicPrice(listing, checkInDate, checkOutDate);
                const matchesPrice = currentPrice >= priceMin && currentPrice <= priceMax;
                
                // Расширенные фильтры
                const matchesAirConditioning = !airConditioningFilter || 
                    (airConditioningFilter === 'yes' ? listing.hasAirConditioning === true : 
                     airConditioningFilter === 'no' ? listing.hasAirConditioning !== true : true);
                const matchesDishwasher = !hasDishwasher || listing.hasDishwasher === true;
                const matchesParking = !parkingFilter || 
                    (parkingFilter === 'yes' ? listing.hasParking === true : 
                     parkingFilter === 'no' ? listing.hasParking !== true : true);
                const matchesWiFi = !wifiFilter || 
                    (wifiFilter === 'yes' ? listing.hasWiFi !== false : 
                     wifiFilter === 'no' ? listing.hasWiFi === false : true);
                const matchesWashingMachine = !washingMachineFilter || 
                    (washingMachineFilter === 'yes' ? listing.hasWashingMachine === true : 
                     washingMachineFilter === 'no' ? listing.hasWashingMachine !== true : true);
                const matchesPets = !petsAllowed || listing.petsAllowed === true;
                const matchesEvents = !eventsAllowed || listing.eventsAllowed === true;
                const matchesQuietYard = !quietYard || listing.quietYard === true;
                const matchesBalcony = !hasBalcony || listing.hasBalcony === true;
                const matchesElevator = !hasElevator || listing.hasElevator === true;
                const matchesSmoking = !smokingAllowed || listing.smokingAllowed === true;
                
                // Новые фильтры
                const matchesRooms = !rooms || (rooms === '4' ? listing.rooms >= 4 : listing.rooms === parseInt(rooms));
                const matchesDistrict = !district || (listing.district || '').toLowerCase().includes(district);
                const matchesMetro = !metro || (listing.metro || '').toLowerCase().includes(metro);
                const matchesGuests = !guests || (() => {
                    const maxGuests = listing.maxGuests || (listing.rooms ? listing.rooms * 2 : 0);
                    if (guests === 8) {
                        return maxGuests >= 8;
                    }
                    return maxGuests >= guests;
                })();
                const matchesPropertyType = !propertyType || listing.propertyType === propertyType;
                const matchesInstantBooking = !instantBooking || listing.instantBooking === true;
                
                // Проверка доступности по датам
                const matchesDates = !checkInDate || !checkOutDate || isListingAvailable(listing.id, checkInDate, checkOutDate);
                
                return matchesSearch && matchesCity && matchesPrice && matchesAirConditioning && 
                       matchesDishwasher && matchesParking && matchesWiFi && matchesWashingMachine &&
                       matchesPets && matchesEvents && matchesQuietYard && matchesDates &&
                       matchesRooms && matchesDistrict && matchesMetro &&
                       matchesGuests && matchesPropertyType && matchesInstantBooking &&
                       matchesBalcony && matchesElevator && matchesSmoking;
            } catch (error) {
                console.error('Ошибка при фильтрации объявления:', listing.id, error);
                return false;
            }
        });

        const sortedListings = applyListingSort(filtered, sortValue);

        saveSearchQueryIfNeeded(rawSearchTerm, cityValueRaw);
        
        // Обновить карту с отфильтрованными объявлениями
        try {
            if (typeof initListingsMap === 'function') {
                initListingsMap(sortedListings);
            }
        } catch (error) {
            console.error('Ошибка обновления карты:', error);
        }
        
        if (sortedListings.length === 0) {
            container.innerHTML = '<p style="text-align: center; padding: 2rem; color: var(--text-secondary);">Ничего не найдено. Попробуйте изменить параметры поиска.</p>';
            return;
        }
        
        // Пагинация - показываем только первые 20 результатов
        const pageSize = 20;
        const paginatedListings = sortedListings.slice(0, pageSize);
        
        for (const listing of paginatedListings) {
            try {
            const card = await createListingCard(listing);
            container.appendChild(card);
            } catch (error) {
                console.error('Ошибка создания карточки объявления:', listing.id, error);
            }
        }
        
        // Показать кнопку "Загрузить еще", если есть еще результаты
        if (sortedListings.length > pageSize) {
            const loadMoreBtn = document.createElement('button');
            loadMoreBtn.className = 'btn btn-secondary';
            loadMoreBtn.textContent = `Загрузить еще (${sortedListings.length - pageSize} объявлений)`;
            loadMoreBtn.style.cssText = 'width: 100%; margin-top: 2rem; padding: 1rem;';
            loadMoreBtn.onclick = () => {
                loadMoreBtn.remove();
                const remainingListings = sortedListings.slice(pageSize);
                remainingListings.forEach(async listing => {
                    try {
                        const card = await createListingCard(listing);
                        container.appendChild(card);
                    } catch (error) {
                        console.error('Ошибка создания карточки объявления:', listing.id, error);
                    }
                });
            };
            container.appendChild(loadMoreBtn);
        }
    } catch (error) {
        console.error('Ошибка фильтрации объявлений:', error);
        const container = document.getElementById('listingsContainer');
        if (container) {
            container.innerHTML = '<p style="text-align: center; padding: 2rem; color: #ef4444;">Ошибка загрузки данных. Пожалуйста, обновите страницу.</p>';
        }
        if (typeof showNotification === 'function') {
            showNotification('Ошибка', 'Произошла ошибка при фильтрации объявлений', 'error');
        }
    }
}

// Создаем debounced версию filterListings после определения функции
const debouncedFilterListings = debounceSearch(filterListings, 300); // 300ms задержка

// Делаем доступным глобально для использования в HTML
if (typeof window !== 'undefined') {
    window.debouncedFilterListings = debouncedFilterListings;
    window.filterListings = filterListings;
    window.updatePriceRange = updatePriceRange;
    window.resetAllFilters = resetAllFilters;
    window.handlePriceInputChange = handlePriceInputChange;
    window.registerLazyImage = registerLazyImage;
    window.LAZY_IMAGE_PLACEHOLDER = LAZY_IMAGE_PLACEHOLDER;
    window.getAllListings = getAllListings;
    
    // Принудительная загрузка видимых изображений при загрузке страницы
    function loadVisibleImages() {
        const images = document.querySelectorAll('img[data-src]');
        images.forEach(img => {
            const rect = img.getBoundingClientRect();
            const isVisible = rect.top < window.innerHeight + 200 && rect.bottom > -200;
            if (isVisible) {
                loadLazyImage(img);
            }
        });
    }
    
    // Загружаем видимые изображения после загрузки DOM
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(loadVisibleImages, 100);
        });
    } else {
        setTimeout(loadVisibleImages, 100);
    }
    
    // Также загружаем при прокрутке (fallback для IntersectionObserver)
    let scrollTimeout;
    window.addEventListener('scroll', () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(loadVisibleImages, 100);
    }, { passive: true });
}

// ========== ЛИЧНЫЙ КАБИНЕТ ==========

function loadProfile() {
    const user = getCurrentUser();
    const container = document.getElementById('profileInfo');
    if (!container || !user) return;
    
    // Получаем статус верификации
    let verificationStatus = { emailVerified: false, phoneVerified: false };
    if (typeof getUserVerificationStatus === 'function') {
        verificationStatus = getUserVerificationStatus(user.id);
    } else {
        // Fallback к данным пользователя
        verificationStatus = {
            emailVerified: user.emailVerified || false,
            phoneVerified: user.phoneVerified || false
        };
    }
    
    const emailStatus = verificationStatus.emailVerified 
        ? '<span style="color: #10b981; font-weight: 600;">✓ Верифицирован</span>' 
        : '<span style="color: #ef4444; font-weight: 600;">✗ Не верифицирован</span>';
    
    const phoneStatus = verificationStatus.phoneVerified 
        ? '<span style="color: #10b981; font-weight: 600;">✓ Верифицирован</span>' 
        : '<span style="color: #ef4444; font-weight: 600;">✗ Не верифицирован</span>';
    
    container.innerHTML = `
        <div class="profile-info">
            <div class="profile-info-item">
                <strong>Имя:</strong> ${user.name}
            </div>
            <div class="profile-info-item">
                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
                    <div>
                        <strong>Email:</strong> ${user.email} ${emailStatus}
                    </div>
                    ${!verificationStatus.emailVerified ? `
                        <button onclick="requestEmailVerification('${user.email}')" class="btn btn-secondary" style="padding: 0.5rem 1rem; font-size: 0.875rem;">
                            Верифицировать Email
                        </button>
                    ` : ''}
                </div>
            </div>
            <div class="profile-info-item">
                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
                    <div>
                        <strong>Телефон:</strong> ${user.phone} ${phoneStatus}
                    </div>
                    ${!verificationStatus.phoneVerified ? `
                        <button onclick="requestPhoneVerification('${user.phone}')" class="btn btn-secondary" style="padding: 0.5rem 1rem; font-size: 0.875rem;">
                            Верифицировать Телефон
                        </button>
                    ` : ''}
                </div>
            </div>
            <div class="profile-info-item">
                <strong>Дата регистрации:</strong> ${new Date(user.createdAt).toLocaleDateString('ru-RU')}
            </div>
            ${typeof getUserBonuses === 'function' ? (() => {
                const bonuses = getUserBonuses(user.id);
                if (bonuses) {
                    return `
                        <div class="profile-info-item" style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
                            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
                                <div>
                                    <strong>Бонусы:</strong> <span style="color: var(--primary-color); font-weight: 700; font-size: 1.2rem;">${bonuses.currentBalance}</span> бонусов
                                </div>
                                <a href="dashboard.html#bonuses" onclick="event.preventDefault(); if(typeof showTab === 'function') { window.location.href='dashboard.html'; setTimeout(() => showTab('bonuses'), 100); }" class="btn btn-primary" style="padding: 0.5rem 1rem; font-size: 0.875rem;">
                                    Подробнее
                                </a>
                            </div>
                        </div>
                    `;
                }
                return '';
            })() : ''}
        </div>
        <div id="verificationModal" style="display: none; position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 1000; align-items: center; justify-content: center;">
            <div style="background: var(--bg-primary); padding: 2rem; border-radius: 8px; max-width: 400px; width: 90%; border: 1px solid var(--border-color);">
                <h3 style="color: var(--primary-color); margin-bottom: 1rem;">Верификация</h3>
                <div id="verificationContent"></div>
                <button onclick="closeVerificationModal()" class="btn btn-secondary" style="margin-top: 1rem; width: 100%;">Закрыть</button>
            </div>
        </div>
    `;
}

// Запрос верификации email
async function requestEmailVerification(email) {
    if (typeof sendEmailVerificationCode === 'function') {
        const result = await sendEmailVerificationCode(email);
        if (result.success) {
            showVerificationModal('email', email);
        }
    } else {
        alert('Функция верификации недоступна. Убедитесь, что verification.js загружен.');
    }
}

// Запрос верификации телефона
async function requestPhoneVerification(phone) {
    if (typeof sendPhoneVerificationCode === 'function') {
        const result = await sendPhoneVerificationCode(phone);
        if (result.success) {
            showVerificationModal('phone', phone);
        }
    } else {
        alert('Функция верификации недоступна. Убедитесь, что verification.js загружен.');
    }
}

// Показать модальное окно верификации
function showVerificationModal(type, value) {
    const modal = document.getElementById('verificationModal');
    const content = document.getElementById('verificationContent');
    
    if (!modal || !content) return;
    
    const label = type === 'email' ? 'Email' : 'Телефон';
    
    content.innerHTML = `
        <p style="color: var(--text-primary); margin-bottom: 1rem;">
            Код верификации отправлен на ${label.toLowerCase()}: <strong>${value}</strong>
        </p>
        <div class="form-group">
            <label for="verificationCode">Введите код верификации:</label>
            <input type="text" id="verificationCode" maxlength="6" pattern="[0-9]{6}" 
                   placeholder="000000" style="width: 100%; padding: 0.75rem; border: 1px solid var(--border-color); border-radius: 6px; font-size: 1.25rem; text-align: center; letter-spacing: 0.5rem;">
        </div>
        <button onclick="submitVerificationCode('${type}', '${value}')" class="btn btn-primary" style="width: 100%; margin-top: 1rem;">
            Подтвердить
        </button>
    `;
    
    modal.style.display = 'flex';
    
    // Фокус на поле ввода
    setTimeout(() => {
        const input = document.getElementById('verificationCode');
        if (input) input.focus();
    }, 100);
}

// Закрыть модальное окно верификации
function closeVerificationModal() {
    const modal = document.getElementById('verificationModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Отправить код верификации
async function submitVerificationCode(type, value) {
    const codeInput = document.getElementById('verificationCode');
    if (!codeInput) return;
    
    const code = codeInput.value.trim();
    if (!code || code.length !== 6) {
        alert('Введите 6-значный код');
        return;
    }
    
    // Показываем индикатор загрузки
    const submitBtn = codeInput.nextElementSibling;
    const originalBtnText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Проверка...';
    }
    
    try {
        let result;
        if (type === 'email') {
            if (typeof verifyEmailCode === 'function') {
                result = await verifyEmailCode(value, code);
            } else {
                alert('Функция верификации недоступна');
                return;
            }
        } else {
            if (typeof verifyPhoneCode === 'function') {
                result = await verifyPhoneCode(value, code);
            } else {
                alert('Функция верификации недоступна');
                return;
            }
        }
        
        if (result.success) {
            if (typeof showNotification === 'function') {
                showNotification('Успех', result.message, 'success');
            } else {
                alert(result.message);
            }
            closeVerificationModal();
            loadProfile(); // Обновляем профиль
        } else {
            alert(result.message);
        }
    } catch (error) {
        console.error('Ошибка верификации:', error);
        alert('Произошла ошибка при проверке кода. Попробуйте еще раз.');
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
        }
    }
}

function loadMyListings() {
    const user = getCurrentUser();
    const container = document.getElementById('myListings');
    if (!container || !user) return;
    
    try {
        const listings = getUserListings(user.id);
        container.innerHTML = '';
        
        if (listings.length === 0) {
            container.innerHTML = '<p>У вас пока нет объявлений. <a href="create-listing.html">Создать объявление</a></p>';
            return;
        }
        
        for (const listing of listings) {
        const card = document.createElement('div');
        card.className = 'listing-card';
        
        // Нормализуем изображения
        const normalizedGallery = normalizeImageArray(listing.gallery || []);
        const normalizedImage = getImageUrl(listing.image);
        const coverImage = normalizedGallery.length > 0
            ? normalizedGallery[0]
            : (normalizedImage || PLACEHOLDER_APARTMENT);
        card.innerHTML = `
            <img src="${LAZY_IMAGE_PLACEHOLDER}" alt="${listing.title}">
            <div class="listing-card-content">
                <h3>${listing.title}</h3>
                <div class="price">${listing.price} BYN/сутки</div>
                <div class="location" style="display: flex; align-items: center; gap: 0.5rem; color: var(--text-secondary); font-size: 0.9rem; margin-top: 0.5rem;">
                    <span>${listing.city}, ${listing.address}</span>
                </div>
                <div class="listing-actions">
                    <a href="listing-detail.html?id=${listing.id}" class="btn btn-primary">Просмотр</a>
                    <a href="edit-listing.html?id=${listing.id}" class="btn btn-secondary">Редактировать</a>
                    <a href="calendar.html?listingId=${listing.id}" class="btn btn-secondary">Календарь</a>
                </div>
            </div>
        `;
            const imgEl = card.querySelector('img');
            if (imgEl) {
                registerLazyImage(imgEl, coverImage);
                imgEl.onerror = function() {
                    this.src = PLACEHOLDER_IMAGE_ERROR;
                };
            }
            container.appendChild(card);
        }
    } catch (error) {
        console.error('Ошибка загрузки объявлений:', error);
        container.innerHTML = '<p>Ошибка загрузки данных</p>';
    }
}

function loadMyBookings() {
    const user = getCurrentUser();
    const container = document.getElementById('myBookings');
    if (!container || !user) {
        console.warn('loadMyBookings: контейнер или пользователь не найден');
        return;
    }
    
    try {
        const allBookings = getCachedData('bookings');
        // Убеждаемся, что allBookings - это массив
        if (!Array.isArray(allBookings)) {
            console.error('loadMyBookings: bookings не является массивом', allBookings);
            container.innerHTML = '<p>Ошибка загрузки данных</p>';
            return;
        }
        
        const userBookings = allBookings.filter(b => b && b.userId === user.id && b.status !== 'cancelled');
        container.innerHTML = '';
        
        if (userBookings.length === 0) {
            container.innerHTML = '<p>У вас пока нет бронирований</p>';
            return;
        }
        
        const statusText = {
            'pending': 'Ожидает подтверждения',
            'confirmed': 'Подтверждено',
            'cancelled': 'Отменено'
        };
        const statusClass = {
            'pending': 'status-pending',
            'confirmed': 'status-confirmed',
            'cancelled': 'status-cancelled'
        };
        
        for (const booking of userBookings) {
            const listing = getListingById(booking.listingId);
            if (!listing) {
                console.warn('loadMyBookings: объявление не найдено для бронирования', booking.listingId);
                continue;
            }
        
            const bookingEl = document.createElement('div');
            bookingEl.className = 'booking-item';
            bookingEl.style.cssText = 'padding: 1.5rem; margin-bottom: 1rem; background: var(--bg-secondary); border-radius: 8px; border: 1px solid var(--border-color); box-shadow: var(--shadow-sm);';
            bookingEl.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem; gap: 1rem; flex-wrap: wrap;">
                    <h4 style="color: var(--primary-color); font-weight: 600; margin: 0; flex: 1; min-width: 200px; word-wrap: break-word;">${listing.title}</h4>
                    <span class="${statusClass[booking.status] || ''}" style="padding: 0.5rem 1rem; border-radius: 6px; font-size: 0.9rem; font-weight: 600; white-space: nowrap; flex-shrink: 0;">
                        ${statusText[booking.status] || booking.status}
                    </span>
                </div>
                <p style="color: var(--text-primary); margin: 0.5rem 0;"><strong style="color: var(--primary-color);">Дата заезда:</strong> ${new Date(booking.checkIn).toLocaleDateString('ru-RU')}</p>
                <p style="color: var(--text-primary); margin: 0.5rem 0;"><strong style="color: var(--primary-color);">Дата выезда:</strong> ${new Date(booking.checkOut).toLocaleDateString('ru-RU')}</p>
                <p style="color: var(--text-primary); margin: 0.5rem 0;"><strong style="color: var(--primary-color);">Способ оплаты:</strong> ${getPaymentMethodName(booking.paymentMethod)}</p>
                <p style="color: var(--text-primary); margin: 0.5rem 0;"><strong style="color: var(--primary-color);">Сумма:</strong> ${booking.totalPrice} BYN</p>
                ${booking.status === 'pending' ? `
                    <div style="margin-top: 1rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
                        <button onclick="cancelBookingConfirm('${booking.id}')" class="btn btn-secondary">Отменить</button>
                    </div>
                ` : ''}
            `;
            container.appendChild(bookingEl);
        }
    } catch (error) {
        console.error('Ошибка загрузки бронирований:', error);
        container.innerHTML = '<p>Ошибка загрузки данных</p>';
    }
}

function loadOwnerBookings() {
    const user = getCurrentUser();
    const container = document.getElementById('ownerBookings');
    if (!container || !user) return;
    
    try {
        const allBookings = getCachedData('bookings');
        const allListings = getAllListings();
        const userListings = allListings.filter(l => l.ownerId === user.id);
        const listingIds = userListings.map(l => l.id);
        const ownerBookings = allBookings.filter(b => listingIds.includes(b.listingId) && b.status !== 'cancelled');
        container.innerHTML = '';
        
        if (ownerBookings.length === 0) {
            container.innerHTML = '<p>Нет бронирований для ваших квартир</p>';
            return;
        }
        
        for (const booking of ownerBookings) {
            const listing = getListingById(booking.listingId);
            if (!listing) continue;
        
        const statusText = {
            'pending': 'Ожидает подтверждения',
            'confirmed': 'Подтверждено',
            'cancelled': 'Отменено'
        };
        
        const bookingEl = document.createElement('div');
        bookingEl.className = 'booking-item';
        bookingEl.style.cssText = 'padding: 1.5rem; margin-bottom: 1rem; background: var(--bg-secondary); border-radius: 8px; border: 1px solid var(--border-color); box-shadow: var(--shadow-sm);';
        bookingEl.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem; gap: 1rem; flex-wrap: wrap;">
                <div style="flex: 1; min-width: 200px;">
                    <h4 style="color: var(--primary-color); font-weight: 600; margin: 0 0 0.5rem 0; word-wrap: break-word;">${listing.title}</h4>
                    <p style="color: var(--text-secondary); margin: 0; word-wrap: break-word;"><strong style="color: var(--text-primary);">Гость:</strong> ${booking.userName}</p>
                </div>
                <span class="status-${booking.status}" style="padding: 0.5rem 1rem; border-radius: 6px; font-size: 0.9rem; font-weight: 600; white-space: nowrap; flex-shrink: 0;">
                    ${statusText[booking.status] || booking.status}
                </span>
            </div>
            <p style="color: var(--text-primary); margin: 0.5rem 0;"><strong style="color: var(--primary-color);">Дата заезда:</strong> ${new Date(booking.checkIn).toLocaleDateString('ru-RU')}</p>
            <p style="color: var(--text-primary); margin: 0.5rem 0;"><strong style="color: var(--primary-color);">Дата выезда:</strong> ${new Date(booking.checkOut).toLocaleDateString('ru-RU')}</p>
            <p style="color: var(--text-primary); margin: 0.5rem 0;"><strong style="color: var(--primary-color);">Способ оплаты:</strong> ${getPaymentMethodName(booking.paymentMethod)}</p>
            <p style="color: var(--text-primary); margin: 0.5rem 0;"><strong style="color: var(--primary-color);">Сумма:</strong> ${booking.totalPrice} BYN</p>
            ${booking.status === 'pending' ? `
                <div style="margin-top: 1rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
                    <button onclick="confirmBookingAction('${booking.id}')" class="btn btn-primary">Подтвердить</button>
                    <button onclick="cancelBookingConfirm('${booking.id}')" class="btn btn-secondary">Отклонить</button>
                </div>
            ` : ''}
        `;
            container.appendChild(bookingEl);
        }
    } catch (error) {
        console.error('Ошибка загрузки бронирований владельца:', error);
        container.innerHTML = '<p>Ошибка загрузки данных</p>';
    }
}

async function confirmBookingAction(bookingId) {
    if (confirm('Подтвердить бронирование?')) {
        const result = await confirmBooking(bookingId);
        if (result) {
            loadOwnerBookings();
            if (typeof showNotification === 'function') {
                showNotification('Успех', 'Бронирование подтверждено', 'success');
            } else {
            alert('Бронирование подтверждено');
            }
            
            // Отправить push-уведомление
            if (typeof notifyBookingConfirmed === 'function') {
                const bookings = getCachedData('bookings');
                const booking = bookings.find(b => b.id === bookingId);
                if (booking) {
                    await notifyBookingConfirmed(booking);
                }
            }
        } else {
            alert('Ошибка при подтверждении бронирования');
        }
    }
}

async function cancelBookingConfirm(bookingId) {
    const bookings = getCachedData('bookings');
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) {
        alert('Бронирование не найдено');
        return;
    }
    
    let confirmMessage = 'Вы уверены, что хотите отменить бронирование?';
    if (booking.status === 'confirmed') {
        if (typeof calculateRefund === 'function') {
            const refundInfo = calculateRefund(booking, new Date().toISOString());
            if (refundInfo.refundAmount > 0) {
                confirmMessage += `\n\nВозврат средств: ${refundInfo.refundAmount} BYN (${refundInfo.refundPercent}%)`;
            } else {
                confirmMessage += '\n\nСогласно политике возврата, средства не подлежат возврату.';
            }
        }
    }
    
    if (confirm(confirmMessage)) {
        const result = await cancelBooking(bookingId);
        if (result && result.success) {
            loadMyBookings();
            if (document.getElementById('ownerBookings')) {
                loadOwnerBookings();
            }
            if (result.refund && result.refund.refundAmount > 0) {
                if (typeof showNotification === 'function') {
                    showNotification('Успех', `Бронирование отменено. Возврат ${result.refund.refundAmount} BYN будет обработан в течение 3-5 рабочих дней.`, 'success');
                } else {
                    alert(`Бронирование отменено. Возврат ${result.refund.refundAmount} BYN будет обработан в течение 3-5 рабочих дней.`);
                }
            } else {
                if (typeof showNotification === 'function') {
                    showNotification('Успех', 'Бронирование отменено', 'success');
                } else {
            alert('Бронирование отменено');
                }
            }
        } else {
            alert(result && result.message ? result.message : 'Ошибка при отмене бронирования');
        }
    }
}

// ========== КАЛЕНДАРЬ ==========

function loadAvailabilityCalendar(listingId) {
    const container = document.getElementById('availabilityCalendar');
    if (!container) return;
    
    const listing = getListingById(listingId);
    if (!listing) return;
    
    const bookings = getCachedData('bookings');
    const listingBookings = bookings.filter(b => b.listingId === listingId);
    
    // Получить все забронированные даты (только подтвержденные)
    const bookedDates = new Set();
    listingBookings.forEach(booking => {
        if (booking.status === 'cancelled' || booking.status === 'pending') return;
        const checkIn = new Date(booking.checkIn);
        const checkOut = new Date(booking.checkOut);
        const current = new Date(checkIn);
        while (current <= checkOut) {
            bookedDates.add(current.toISOString().split('T')[0]);
            current.setDate(current.getDate() + 1);
        }
    });
    
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    
    const calendar = document.createElement('div');
    calendar.className = 'calendar';
    
    // Заголовки дней недели
    const weekDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    weekDays.forEach(day => {
        const header = document.createElement('div');
        header.className = 'calendar-header';
        header.textContent = day;
        calendar.appendChild(header);
    });
    
    // Первый день месяца
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - startDate.getDay() + (startDate.getDay() === 0 ? -6 : 1));
    
    // Заполнить календарь
    const current = new Date(startDate);
    for (let i = 0; i < 42; i++) {
        const dayEl = document.createElement('div');
        dayEl.className = 'calendar-day';
        
        const dateStr = current.toISOString().split('T')[0];
        const isCurrentMonth = current.getMonth() === currentMonth;
        const isToday = dateStr === today.toISOString().split('T')[0];
        const isBooked = bookedDates.has(dateStr);
        const isPast = current < today && !isToday;
        
        if (!isCurrentMonth) {
            dayEl.classList.add('other-month');
        }
        if (isToday) {
            dayEl.classList.add('today');
        }
        if (isBooked) {
            dayEl.classList.add('booked');
            dayEl.title = 'Занято';
        } else if (!isPast) {
            dayEl.classList.add('available');
            dayEl.title = 'Доступно';
        } else {
            dayEl.style.opacity = '0.5';
            dayEl.title = 'Прошедшая дата';
        }
        
        dayEl.textContent = current.getDate();
        calendar.appendChild(dayEl);
        
        current.setDate(current.getDate() + 1);
    }
    
    container.innerHTML = '';
    container.appendChild(calendar);
}

function updateTotalPrice() {
    try {
    const checkIn = document.getElementById('checkIn')?.value;
    const checkOut = document.getElementById('checkOut')?.value;
    const totalPriceEl = document.getElementById('totalPrice');
    
    if (!checkIn || !checkOut || !totalPriceEl) return;
    
    const urlParams = new URLSearchParams(window.location.search);
    const listingId = urlParams.get('id');
    const listing = getListingById(listingId);
    
    if (!listing) return;
    
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    
    if (days > 0) {
            // Используем динамическое ценообразование
            const pricePerDay = typeof getDynamicPrice === 'function' 
                ? getDynamicPrice(listing, checkIn, checkOut) 
                : listing.price;
            const totalBase = typeof getPriceForPeriod === 'function'
                ? getPriceForPeriod(listing, checkIn, checkOut)
                : days * pricePerDay;
            let total = totalBase;
            // Промокод
            const promoInput = document.getElementById('promoCode');
            if (promoInput && promoInput.value.trim() && typeof applyPromoToAmount === 'function') {
                try {
                    const promoResult = applyPromoToAmount(totalBase, promoInput.value.trim());
                    if (promoResult && promoResult.success) {
                        total = promoResult.total;
                    }
                } catch (e) {
                    console.warn('Ошибка применения промокода:', e);
                }
            }
            
            let priceInfo = `Итого: ${days} суток × ${pricePerDay} BYN = ${total} BYN`;
            if (pricePerDay !== listing.price) {
                priceInfo += ` <small style="color: var(--text-secondary);">(базовая цена: ${listing.price} BYN/сутки)</small>`;
            }
            totalPriceEl.innerHTML = priceInfo;
    } else {
        totalPriceEl.textContent = 'Выберите корректные даты';
        }
    } catch (error) {
        console.error('Ошибка обновления цены:', error);
        const totalPriceEl = document.getElementById('totalPrice');
        if (totalPriceEl) {
            totalPriceEl.textContent = 'Ошибка расчета цены';
        }
    }
}

// ========== БРОНИРОВАНИЕ ==========

async function createBooking(listingId, checkIn, checkOut, paymentMethod, promoCode) {
    const user = getCurrentUser();
    if (!user) {
        return { success: false, message: 'Необходима авторизация' };
    }
    
    const listing = getListingById(listingId);
    if (!listing) {
        return { success: false, message: 'Объявление не найдено' };
    }
    
    // Валидация дат
    if (typeof validateDateRange === 'function') {
        const dateValidation = validateDateRange(checkIn, checkOut);
        if (!dateValidation.valid) {
            return { success: false, message: dateValidation.message };
        }
    }
    
    // Проверить доступность дат (только подтвержденные бронирования)
    const allBookings = getCachedData('bookings');
    const conflictingBookings = allBookings.filter(b => {
        if (b.listingId !== listingId || b.status === 'cancelled' || b.status === 'pending') return false;
        const bCheckIn = new Date(b.checkIn);
        const bCheckOut = new Date(b.checkOut);
        const newCheckIn = new Date(checkIn);
        const newCheckOut = new Date(checkOut);
        
        return (newCheckIn <= bCheckOut && newCheckOut >= bCheckIn);
    });
    
    if (conflictingBookings.length > 0) {
        return { success: false, message: 'Выбранные даты уже заняты. Пожалуйста, выберите другие даты.' };
    }
    
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    
    // Используем динамическое ценообразование
    const totalBase = typeof getPriceForPeriod === 'function'
        ? getPriceForPeriod(listing, checkIn, checkOut)
        : days * listing.price;
    let totalPrice = totalBase;
    let appliedPromo = null;
    if (promoCode && typeof applyPromoToAmount === 'function') {
        try {
            const promoResult = applyPromoToAmount(totalBase, promoCode.trim());
            if (promoResult && promoResult.success) {
                totalPrice = promoResult.total;
                appliedPromo = { code: promoCode.trim(), percent: promoResult.percent, discount: promoResult.discount };
            }
        } catch (e) {
            console.warn('Ошибка применения промокода при бронировании:', e);
        }
    }
    
    const booking = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        listingId,
        userId: user.id,
        userName: user.name,
        checkIn,
        checkOut,
        paymentMethod,
        totalPrice,
        promoCode: appliedPromo ? appliedPromo.code : null,
        promoDiscount: appliedPromo ? appliedPromo.discount : 0,
        promoPercent: appliedPromo ? appliedPromo.percent : 0,
        status: 'pending', // pending, confirmed, cancelled
        createdAt: new Date().toISOString()
    };
    
    try {
        let bookings = getCachedData('bookings');
        // Убеждаемся, что bookings - это массив
        if (!Array.isArray(bookings)) {
            console.warn('createBooking: bookings не является массивом, инициализируем новый массив');
            bookings = [];
        }
        bookings.push(booking);
        saveCachedData('bookings', bookings);
        
        // Отправить уведомление владельцу
        await createNotification(
            listing.ownerId,
            'booking_request',
            'Новое бронирование',
            `Пользователь ${user.name} забронировал вашу квартиру "${listing.title}" с ${new Date(checkIn).toLocaleDateString('ru-RU')} по ${new Date(checkOut).toLocaleDateString('ru-RU')}`,
            booking.id
        );
        
        // Отправить push-уведомление владельцу
        if (typeof notifyNewBooking === 'function') {
            await notifyNewBooking(booking);
        }
        
        // Отправить уведомление пользователю
        await createNotification(
            user.id,
            'booking_request',
            'Бронирование создано',
            `Ваш запрос на бронирование квартиры "${listing.title}" отправлен владельцу. Ожидайте подтверждения.`,
            booking.id
        );
        
        return { success: true, message: 'Бронирование успешно создано', booking };
    } catch (error) {
        console.error('Ошибка создания бронирования:', error);
        return { success: false, message: 'Произошла ошибка при создании бронирования. Попробуйте еще раз.' };
    }
}

async function confirmBooking(bookingId) {
    try {
        const bookings = getCachedData('bookings');
        const booking = bookings.find(b => b.id === bookingId);
        if (!booking) return false;
        
        const listing = getListingById(booking.listingId);
        if (!listing) return false;
        
        booking.status = 'confirmed';
        booking.confirmedAt = new Date().toISOString();
        
        const index = bookings.findIndex(b => b.id === bookingId);
        bookings[index] = booking;
        saveCachedData('bookings', bookings);
        
        // Начислить бонусы за бронирование после подтверждения
        if (typeof awardBookingBonuses === 'function') {
            setTimeout(() => {
                try {
                    awardBookingBonuses(booking.userId, booking);
                } catch (error) {
                    console.error('Ошибка начисления бонусов:', error);
                }
            }, 500);
        }
        
        // Отправить уведомление пользователю
        await createNotification(
            booking.userId,
            'booking_confirmed',
            'Бронирование подтверждено',
            `Ваше бронирование квартиры "${listing.title}" подтверждено владельцем. Даты: ${new Date(booking.checkIn).toLocaleDateString('ru-RU')} - ${new Date(booking.checkOut).toLocaleDateString('ru-RU')}`,
            bookingId
        );
        
        // Отправить уведомление владельцу
        await createNotification(
            listing.ownerId,
            'booking_confirmed',
            'Бронирование подтверждено',
            `Вы подтвердили бронирование квартиры "${listing.title}" от ${booking.userName}`,
            bookingId
        );
        
        return true;
    } catch (error) {
        console.error('Ошибка подтверждения бронирования:', error);
        return false;
    }
}

// Расчет возврата средств при отмене бронирования
function calculateRefund(booking, cancelDate) {
    const checkInDate = new Date(booking.checkIn);
    const cancelDateObj = new Date(cancelDate);
    const daysUntilCheckIn = Math.ceil((checkInDate - cancelDateObj) / (1000 * 60 * 60 * 24));
    
    // Политика возврата:
    // - Отмена за 7+ дней до заезда: 100% возврат
    // - Отмена за 3-6 дней: 50% возврат
    // - Отмена за 1-2 дня: 25% возврат
    // - Отмена в день заезда или позже: 0% возврат
    
    let refundPercent = 0;
    if (daysUntilCheckIn >= 7) {
        refundPercent = 100;
    } else if (daysUntilCheckIn >= 3) {
        refundPercent = 50;
    } else if (daysUntilCheckIn >= 1) {
        refundPercent = 25;
    }
    
    const refundAmount = (booking.totalPrice * refundPercent) / 100;
    return {
        refundPercent,
        refundAmount: Math.round(refundAmount * 100) / 100,
        daysUntilCheckIn
    };
}

async function cancelBooking(bookingId) {
    try {
        const bookings = getCachedData('bookings');
        const booking = bookings.find(b => b.id === bookingId);
        if (!booking) return { success: false, message: 'Бронирование не найдено' };
        
        const listing = getListingById(booking.listingId);
        if (!listing) return { success: false, message: 'Объявление не найдено' };
        
        const user = getCurrentUser();
        if (!user) return { success: false, message: 'Необходима авторизация' };
        
        const isOwner = listing.ownerId === user.id;
        const isUser = booking.userId === user.id;
        
        if (!isOwner && !isUser) {
            return { success: false, message: 'Нет прав на отмену этого бронирования' };
        }
        
        // Рассчитываем возврат средств (только для подтвержденных бронирований, отмененных пользователем)
        let refundInfo = null;
        if (booking.status === 'confirmed' && isUser) {
            refundInfo = calculateRefund(booking, new Date().toISOString());
            booking.refundAmount = refundInfo.refundAmount;
            booking.refundPercent = refundInfo.refundPercent;
        }
        
        booking.status = 'cancelled';
        booking.cancelledAt = new Date().toISOString();
        booking.cancelledBy = user.id;
        
        const index = bookings.findIndex(b => b.id === bookingId);
        bookings[index] = booking;
        saveCachedData('bookings', bookings);
        
        if (isOwner) {
            // Владелец отклонил - уведомить пользователя
            await createNotification(
                booking.userId,
                'booking_rejected',
                'Бронирование отклонено',
                `Владелец отклонил ваше бронирование квартиры "${listing.title}"`,
                bookingId
            );
            
            // Уведомить владельца
            await createNotification(
                listing.ownerId,
                'booking_rejected',
                'Бронирование отклонено',
                `Вы отклонили бронирование квартиры "${listing.title}" от ${booking.userName}`,
                bookingId
            );
        } else {
            // Пользователь отменил - уведомить владельца
            let message = `Пользователь ${booking.userName} отменил бронирование квартиры "${listing.title}"`;
            if (refundInfo && refundInfo.refundAmount > 0) {
                message += `. Возврат средств: ${refundInfo.refundAmount} BYN (${refundInfo.refundPercent}%)`;
            }
            
            await createNotification(
                listing.ownerId,
                'booking_cancelled',
                'Бронирование отменено',
                message,
                bookingId
            );
            
            // Уведомить пользователя о возврате
            if (refundInfo && refundInfo.refundAmount > 0) {
            await createNotification(
                booking.userId,
                'booking_cancelled',
                'Бронирование отменено',
                    `Ваше бронирование квартиры "${listing.title}" отменено. Возврат средств: ${refundInfo.refundAmount} BYN (${refundInfo.refundPercent}%) будет обработан в течение 3-5 рабочих дней.`,
                    bookingId
                );
            } else if (refundInfo) {
                await createNotification(
                    booking.userId,
                    'booking_cancelled',
                    'Бронирование отменено',
                    `Ваше бронирование квартиры "${listing.title}" отменено. Согласно политике возврата, средства не подлежат возврату (отмена менее чем за 1 день до заезда).`,
                    bookingId
                );
            } else {
                await createNotification(
                    booking.userId,
                    'booking_cancelled',
                    'Бронирование отменено',
                    `Ваше бронирование квартиры "${listing.title}" отменено`,
                bookingId
            );
            }
        }
        
        return { 
            success: true, 
            message: 'Бронирование отменено',
            refund: refundInfo 
        };
    } catch (error) {
        console.error('Ошибка отмены бронирования:', error);
        return false;
    }
}

function getPaymentMethodName(method) {
    const methods = {
        'card': 'Банковская карта',
        'erip': 'ЕРИП',
        'belarusbank': 'Беларусбанк',
        'priorbank': 'Приорбанк',
        'cash': 'Наличные'
    };
    return methods[method] || method;
}

// Отобразить звездный рейтинг (для использования в app.js)
function renderStarRating(rating, size = 'normal') {
    if (!rating || rating === 0) return '';
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    const starSize = size === 'small' ? '0.85rem' : '1rem';
    
    let html = '<div class="star-rating" style="display: inline-flex; gap: 2px; align-items: center;">';
    
    // Полные звезды
    for (let i = 0; i < fullStars; i++) {
        html += `<span class="star star-full" style="color: #fbbf24; font-size: ${starSize};">★</span>`;
    }
    
    // Половина звезды
    if (hasHalfStar) {
        html += `<span class="star star-half" style="color: #fbbf24; font-size: ${starSize};">★</span>`;
    }
    
    // Пустые звезды
    for (let i = 0; i < emptyStars; i++) {
        html += `<span class="star star-empty" style="color: var(--gray-medium); font-size: ${starSize};">☆</span>`;
    }
    
    html += `</div>`;
    
    return html;
}

// ========== СООБЩЕНИЯ ==========

function loadConversations() {
    const user = getCurrentUser();
    if (!user) return;
    
    const messages = getCachedData('messages');
    const conversations = new Map();
    
    // Собрать все уникальные собеседники
    messages.forEach(msg => {
        let otherUserId, otherUserName;
        if (msg.fromId === user.id) {
            otherUserId = msg.toId;
            otherUserName = msg.toName;
        } else if (msg.toId === user.id) {
            otherUserId = msg.fromId;
            otherUserName = msg.fromName;
        } else {
            return;
        }
        
        if (!conversations.has(otherUserId)) {
            conversations.set(otherUserId, {
                userId: otherUserId,
                userName: otherUserName,
                lastMessage: msg.text,
                lastMessageTime: msg.timestamp
            });
        } else {
            const conv = conversations.get(otherUserId);
            if (new Date(msg.timestamp) > new Date(conv.lastMessageTime)) {
                conv.lastMessage = msg.text;
                conv.lastMessageTime = msg.timestamp;
            }
        }
    });
    
    const container = document.getElementById('conversationsList');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (conversations.size === 0) {
        container.innerHTML = '<p>У вас пока нет диалогов</p>';
        return;
    }
    
    Array.from(conversations.values())
        .sort((a, b) => new Date(b.lastMessageTime) - new Date(a.lastMessageTime))
        .forEach(conv => {
            const item = document.createElement('div');
            item.className = 'conversation-item';
            item.onclick = (e) => {
                if (typeof window.openConversation === 'function') {
                    window.openConversation(conv.userId, conv.userName, e.target);
                } else {
                    // Fallback если функция еще не определена
                    window.location.href = `messages.html?userId=${conv.userId}`;
                }
            };
            item.innerHTML = `
                <h4>${conv.userName}</h4>
                <p>${conv.lastMessage}</p>
                <small>${new Date(conv.lastMessageTime).toLocaleString('ru-RU')}</small>
            `;
            container.appendChild(item);
        });
}

function loadMessages(userId) {
    const user = getCurrentUser();
    if (!user) return;
    
    const messages = getCachedData('messages');
    const conversationMessages = messages
        .filter(msg => 
            (msg.fromId === user.id && msg.toId === userId) ||
            (msg.fromId === userId && msg.toId === user.id)
        )
        .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    
    const container = document.getElementById('messagesList');
    if (!container) return;
    
    container.innerHTML = '';
    
    conversationMessages.forEach(msg => {
        const messageEl = document.createElement('div');
        messageEl.className = `message ${msg.fromId === user.id ? 'sent' : 'received'}`;
        messageEl.innerHTML = `
            <div>${msg.text}</div>
            <div class="message-time">${new Date(msg.timestamp).toLocaleString('ru-RU')}</div>
        `;
        container.appendChild(messageEl);
    });
    
    container.scrollTop = container.scrollHeight;
}

function addMessage(toUserId, text) {
    const user = getCurrentUser();
    if (!user) return false;
    
    // Найти имя получателя
    const users = JSON.parse(localStorage.getItem('users'));
    const toUser = users.find(u => u.id === toUserId);
    if (!toUser) return false;
    
    const messages = getCachedData('messages');
    const message = {
        id: Date.now().toString(),
        fromId: user.id,
        fromName: user.name,
        toId: toUserId,
        toName: toUser.name,
        text: typeof sanitizeHTML === 'function' ? sanitizeHTML(String(text || '')) : String(text || ''),
        timestamp: new Date().toISOString()
    };
    
    messages.push(message);
    saveCachedData('messages', messages);
    return true;
}

function startConversation(userId, userName) {
    const user = getCurrentUser();
    if (!user) {
        alert('Необходимо войти в систему');
        window.location.href = 'login.html';
        return;
    }
    
    // Проверить, есть ли уже диалог с этим пользователем
    const messages = getCachedData('messages');
    const existingMessage = messages.find(msg => 
        (msg.fromId === user.id && msg.toId === userId) ||
        (msg.fromId === userId && msg.toId === user.id)
    );
    
    if (existingMessage) {
        window.location.href = `messages.html?userId=${userId}`;
    } else {
        // Создать первое сообщение
        window.location.href = `messages.html?userId=${userId}`;
    }
}

// Обработка открытия диалога из URL
window.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const userId = urlParams.get('userId');
    if (userId && window.location.pathname.includes('messages.html')) {
        const users = JSON.parse(localStorage.getItem('users'));
        const targetUser = users.find(u => u.id === userId);
        if (targetUser) {
            // Используем глобальную функцию если она определена на странице
            if (typeof window.openConversation === 'function') {
                window.openConversation(userId, targetUser.name);
            }
        }
    }
});

