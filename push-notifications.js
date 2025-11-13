// ========== PUSH-УВЕДОМЛЕНИЯ ==========

let serviceWorkerRegistration = null;

// Регистрация Service Worker для push-уведомлений
async function registerServiceWorker() {
    // Проверяем, что мы не на file:// протоколе
    if (window.location.protocol === 'file:') {
        console.log('Service Worker не поддерживается для file:// протокола');
        return null;
    }
    
    // Проверяем поддержку Service Worker
    if (!('serviceWorker' in navigator)) {
        console.log('Service Worker не поддерживается браузером');
        return null;
    }
    
    try {
        // Используем относительный путь для sw.js
        const registration = await navigator.serviceWorker.register('./sw.js');
        serviceWorkerRegistration = registration;
        console.log('Service Worker зарегистрирован');
        return registration;
    } catch (error) {
        console.error('Ошибка регистрации Service Worker:', error);
        // Service Worker требует HTTPS (кроме localhost)
        // В продакшене это должно работать после настройки HTTPS
        return null;
    }
}

// Запрос разрешения на push-уведомления
async function requestNotificationPermission() {
    if (!('Notification' in window)) {
        console.log('Браузер не поддерживает уведомления');
        return false;
    }
    
    if (Notification.permission === 'granted') {
        return true;
    }
    
    if (Notification.permission !== 'denied') {
        const permission = await Notification.requestPermission();
        return permission === 'granted';
    }
    
    return false;
}

// Отправка push-уведомления
async function sendPushNotification(title, options = {}) {
    if (!('Notification' in window)) {
        return false;
    }
    
    if (Notification.permission === 'granted') {
        try {
            const notification = new Notification(title, {
                body: options.body || '',
                icon: options.icon || '/icon.png',
                badge: options.badge || '/badge.png',
                tag: options.tag || 'default',
                requireInteraction: options.requireInteraction || false,
                data: options.data || {}
            });
            
            notification.onclick = function() {
                window.focus();
                if (options.url) {
                    window.location.href = options.url;
                }
                notification.close();
            };
            
            // Автоматически закрыть через 5 секунд
            setTimeout(() => {
                notification.close();
            }, 5000);
            
            return true;
        } catch (error) {
            console.error('Ошибка отправки уведомления:', error);
            return false;
        }
    }
    
    return false;
}

// Инициализация push-уведомлений
async function initPushNotifications() {
    // Регистрируем Service Worker
    await registerServiceWorker();
    
    // Запрашиваем разрешение
    const hasPermission = await requestNotificationPermission();
    
    if (hasPermission) {
        console.log('Push-уведомления разрешены');
        // Можно подписаться на push-сообщения от сервера
        // Для этого нужен сервер с поддержкой Web Push API
    } else {
        console.log('Push-уведомления не разрешены');
    }
    
    return hasPermission;
}

// Отправка уведомления при новом бронировании
async function notifyNewBooking(booking) {
    const listing = getListingById(booking.listingId);
    if (!listing) return;
    
    await sendPushNotification('Новое бронирование', {
        body: `Пользователь ${booking.userName} забронировал вашу квартиру "${listing.title}"`,
        tag: `booking-${booking.id}`,
        data: { bookingId: booking.id, type: 'booking' },
        url: `dashboard.html#bookings`
    });
}

// Отправка уведомления при подтверждении бронирования
async function notifyBookingConfirmed(booking) {
    const listing = getListingById(booking.listingId);
    if (!listing) return;
    
    await sendPushNotification('Бронирование подтверждено', {
        body: `Ваше бронирование квартиры "${listing.title}" подтверждено`,
        tag: `booking-confirmed-${booking.id}`,
        data: { bookingId: booking.id, type: 'booking_confirmed' },
        url: `dashboard.html#bookings`
    });
}

// Отправка уведомления о новых объектах
async function notifyNewListing(listing) {
    const user = getCurrentUser();
    if (!user) return;
    
    // Проверяем настройки уведомлений пользователя
    const userSettings = getUserNotificationSettings(user.id);
    if (userSettings && !userSettings.newListings) return;
    
    await sendPushNotification('Новое объявление', {
        body: `Добавлена новая квартира: "${listing.title}" в ${listing.city}`,
        tag: `new-listing-${listing.id}`,
        data: { listingId: listing.id, type: 'new_listing' },
        url: `listing-detail.html?id=${listing.id}`
    });
}

// Отправка уведомления об изменении цены
async function notifyPriceChanged(listing, oldPrice, newPrice) {
    const user = getCurrentUser();
    if (!user) return;
    
    // Проверяем, есть ли это объявление в избранном
    const favorites = getCachedData('favorites') || [];
    const isFavorite = favorites.some(f => f.listingId === listing.id && f.userId === user.id);
    
    if (!isFavorite) return;
    
    const userSettings = getUserNotificationSettings(user.id);
    if (userSettings && !userSettings.priceChanges) return;
    
    const priceDiff = newPrice - oldPrice;
    const priceText = priceDiff > 0 
        ? `Цена выросла на ${priceDiff} BYN`
        : `Цена снизилась на ${Math.abs(priceDiff)} BYN`;
    
    await sendPushNotification('Изменение цены', {
        body: `${priceText} для квартиры "${listing.title}"`,
        tag: `price-changed-${listing.id}`,
        data: { listingId: listing.id, type: 'price_changed', oldPrice, newPrice },
        url: `listing-detail.html?id=${listing.id}`
    });
}

// Отправка уведомления о важных событиях
async function notifyImportantEvent(title, message, url) {
    await sendPushNotification(title, {
        body: message,
        tag: `event-${Date.now()}`,
        data: { type: 'important_event' },
        url: url || 'index.html',
        requireInteraction: true
    });
}

// Получить настройки уведомлений пользователя
function getUserNotificationSettings(userId) {
    try {
        const settings = localStorage.getItem(`notificationSettings_${userId}`);
        return settings ? JSON.parse(settings) : {
            newListings: true,
            priceChanges: true,
            bookings: true,
            messages: true
        };
    } catch (error) {
        console.error('Ошибка загрузки настроек уведомлений:', error);
        return {
            newListings: true,
            priceChanges: true,
            bookings: true,
            messages: true
        };
    }
}

// Сохранить настройки уведомлений пользователя
function saveUserNotificationSettings(userId, settings) {
    try {
        localStorage.setItem(`notificationSettings_${userId}`, JSON.stringify(settings));
    } catch (error) {
        console.error('Ошибка сохранения настроек уведомлений:', error);
    }
}

// Инициализация при загрузке страницы
if (typeof window !== 'undefined') {
    // Проверяем, что мы не на file:// протоколе перед инициализацией
    if (window.location.protocol !== 'file:') {
        // Инициализируем push-уведомления только если пользователь авторизован
        // Используем безопасную проверку функции getCurrentUser
        if (typeof getCurrentUser === 'function') {
            try {
                const user = getCurrentUser();
                if (user) {
                    initPushNotifications().catch(error => {
                        console.error('Ошибка инициализации push-уведомлений:', error);
                    });
                }
            } catch (error) {
                console.error('Ошибка проверки пользователя для push-уведомлений:', error);
            }
        }
    } else {
        console.log('Push-уведомления недоступны для file:// протокола. Используйте локальный сервер (http://localhost)');
    }
}

