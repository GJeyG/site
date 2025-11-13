// Core utilities shared across modules

const dataCache = {
    users: null,
    listings: null,
    bookings: null,
    messages: null,
    notifications: null,
    favorites: null,
    lastUpdate: {}
};

export const LAZY_IMAGE_PLACEHOLDER = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="16" height="10" preserveAspectRatio="none"%3E%3Crect width="16" height="10" fill="%23e5e7eb"%3E%3C/rect%3E%3C/svg%3E';
let lazyImageObserver = null;

export function initApp() {
    const listings = getCachedData('listings');
    if (listings.length === 0) {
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
                image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="100%25" height="100%25" fill="%23e5e7eb"/%3E%3Ctext x="50%25" y="50%25" font-family="Arial, sans-serif" font-size="18" fill="%23999" text-anchor="middle" dy=".3em"%3E%D0%9A%D0%B2%D0%B0%D1%80%D1%82%D0%B8%D1%80%D0%B0%201%3C/text%3E%3C/svg%3E',
                gallery: ['data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="100%25" height="100%25" fill="%23e5e7eb"/%3E%3Ctext x="50%25" y="50%25" font-family="Arial, sans-serif" font-size="18" fill="%23999" text-anchor="middle" dy=".3em"%3E%D0%9A%D0%B2%D0%B0%D1%80%D1%82%D0%B8%D1%80%D0%B0%201%3C/text%3E%3C/svg%3E'],
                latitude: 53.9045,
                longitude: 27.5615,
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
                image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="100%25" height="100%25" fill="%23e5e7eb"/%3E%3Ctext x="50%25" y="50%25" font-family="Arial, sans-serif" font-size="18" fill="%23999" text-anchor="middle" dy=".3em"%3E%D0%9A%D0%B2%D0%B0%D1%80%D1%82%D0%B8%D1%80%D0%B0%202%3C/text%3E%3C/svg%3E',
                gallery: ['data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="100%25" height="100%25" fill="%23e5e7eb"/%3E%3Ctext x="50%25" y="50%25" font-family="Arial, sans-serif" font-size="18" fill="%23999" text-anchor="middle" dy=".3em"%3E%D0%9A%D0%B2%D0%B0%D1%80%D1%82%D0%B8%D1%80%D0%B0%202%3C/text%3E%3C/svg%3E'],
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
                image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="100%25" height="100%25" fill="%23e5e7eb"/%3E%3Ctext x="50%25" y="50%25" font-family="Arial, sans-serif" font-size="18" fill="%23999" text-anchor="middle" dy=".3em"%3E%D0%9A%D0%B2%D0%B0%D1%80%D1%82%D0%B8%D1%80%D0%B0%203%3C/text%3E%3C/svg%3E',
                gallery: ['data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="100%25" height="100%25" fill="%23e5e7eb"/%3E%3Ctext x="50%25" y="50%25" font-family="Arial, sans-serif" font-size="18" fill="%23999" text-anchor="middle" dy=".3em"%3E%D0%9A%D0%B2%D0%B0%D1%80%D1%82%D0%B8%D1%80%D0%B0%203%3C/text%3E%3C/svg%3E'],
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

export function getCachedData(key) {
    const now = Date.now();
    const cacheTime = 5000;
    if (dataCache[key] && dataCache.lastUpdate[key] && (now - dataCache.lastUpdate[key]) < cacheTime) {
        return dataCache[key];
    }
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

export function invalidateCache(key) {
    if (key) {
        dataCache[key] = null;
        delete dataCache.lastUpdate[key];
    } else {
        Object.keys(dataCache).forEach(k => {
            if (k !== 'lastUpdate') {
                dataCache[k] = null;
            }
        });
        dataCache.lastUpdate = {};
    }
}

export function saveCachedData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        dataCache[key] = data;
        dataCache.lastUpdate[key] = Date.now();
    } catch (error) {
        console.error(`Ошибка сохранения данных ${key}:`, error);
        throw error;
    }
}

function loadLazyImage(img) {
    if (!img || !img.dataset || !img.dataset.src) return;
    img.src = img.dataset.src;
    delete img.dataset.src;
    if (lazyImageObserver && typeof lazyImageObserver.unobserve === 'function') {
        lazyImageObserver.unobserve(img);
    }
}

function getLazyObserver() {
    if (lazyImageObserver) return lazyImageObserver;
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
        lazyImageObserver = {
            observe: loadLazyImage,
            unobserve: () => {}
        };
        return lazyImageObserver;
    }
    lazyImageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                loadLazyImage(entry.target);
            }
        });
    }, { rootMargin: '200px 0px', threshold: 0.01 });
    return lazyImageObserver;
}

export function registerLazyImage(img, src, options = {}) {
    try {
        if (!img) return;
        const actualSrc = src || img.dataset.src;
        if (!actualSrc) return;
        const { immediate = false } = options;
        img.setAttribute('loading', 'lazy');
        const onLoad = () => {
            img.classList.remove('lazy-loading');
            img.classList.add('lazy-loaded');
            img.removeEventListener('load', onLoad);
            img.removeEventListener('error', onError);
        };
        const onError = () => {
            img.classList.remove('lazy-loading');
            img.classList.add('lazy-error');
            img.removeEventListener('load', onLoad);
            img.removeEventListener('error', onError);
        };
        img.addEventListener('load', onLoad);
        img.addEventListener('error', onError);
        img.classList.remove('lazy-loaded', 'lazy-error');
        if (immediate) {
            img.classList.add('lazy-loading');
            img.src = actualSrc;
            img.dataset.current = actualSrc;
            return;
        }
        img.classList.add('lazy-loading');
        img.dataset.src = actualSrc;
        img.src = LAZY_IMAGE_PLACEHOLDER;
        const observer = getLazyObserver();
        if (observer && typeof observer.observe === 'function') {
            observer.observe(img);
        } else {
            loadLazyImage(img);
        }
    } catch (error) {
        console.error('Ошибка ленивой загрузки изображения:', error);
    }
}

export function debounce(func, delay) {
    let timer = null;
    return function(...args) {
        clearTimeout(timer);
        timer = setTimeout(() => func.apply(this, args), delay);
    };
}

export function showError(elementId, message) {
    const errorEl = document.getElementById(elementId);
    if (errorEl) {
        errorEl.textContent = message;
        setTimeout(() => {
            errorEl.textContent = '';
        }, 5000);
    }
}

if (typeof window !== 'undefined') {
    initApp();
    window.registerLazyImage = registerLazyImage;
    window.LAZY_IMAGE_PLACEHOLDER = LAZY_IMAGE_PLACEHOLDER;
}

