// ========== СИСТЕМА БОНУСОВ И АКЦИЙ ==========

const BONUSES_STORAGE_KEY = 'userBonuses';
const PROMOTIONS_STORAGE_KEY = 'activePromotions';

// Конфигурация бонусов
const BONUS_CONFIG = {
    booking: {
        base: 50, // Базовые бонусы за бронирование
        multiplier: 0.01, // 1% от суммы бронирования
        minDays: 1, // Минимальное количество дней
        bonusPerDay: 10 // Дополнительные бонусы за каждый день
    },
    review: {
        base: 20, // Базовые бонусы за отзыв
        withPhoto: 30, // Бонусы за отзыв с фото (если будет добавлено)
        verified: 25 // Бонусы за верифицированный отзыв
    },
    firstBooking: 100, // Бонусы за первое бронирование
    referral: 200 // Бонусы за приглашение друга (если будет добавлено)
};

// Инициализация бонусов пользователя
function initUserBonuses(userId) {
    const bonuses = getUserBonuses(userId);
    if (!bonuses) {
        const newBonuses = {
            userId,
            totalEarned: 0,
            totalSpent: 0,
            currentBalance: 0,
            history: [],
            createdAt: new Date().toISOString()
        };
        saveUserBonuses(userId, newBonuses);
        return newBonuses;
    }
    return bonuses;
}

// Получить бонусы пользователя
function getUserBonuses(userId) {
    try {
        const allBonuses = JSON.parse(localStorage.getItem(BONUSES_STORAGE_KEY) || '{}');
        return allBonuses[userId] || null;
    } catch (error) {
        console.error('Ошибка получения бонусов:', error);
        return null;
    }
}

// Сохранить бонусы пользователя
function saveUserBonuses(userId, bonusesData) {
    try {
        const allBonuses = JSON.parse(localStorage.getItem(BONUSES_STORAGE_KEY) || '{}');
        allBonuses[userId] = bonusesData;
        localStorage.setItem(BONUSES_STORAGE_KEY, JSON.stringify(allBonuses));
    } catch (error) {
        console.error('Ошибка сохранения бонусов:', error);
    }
}

// Начислить бонусы за бронирование
function awardBookingBonuses(userId, booking) {
    try {
        let bonuses = getUserBonuses(userId);
        if (!bonuses) {
            bonuses = initUserBonuses(userId);
        }

        // Проверяем, первое ли это бронирование
        const allBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        const userBookings = allBookings.filter(b => b.userId === userId && b.status === 'confirmed');
        const isFirstBooking = userBookings.length === 0;

        // Рассчитываем бонусы
        let bonusAmount = 0;
        const bonusDetails = [];

        // Базовые бонусы
        bonusAmount += BONUS_CONFIG.booking.base;
        bonusDetails.push({ type: 'base', amount: BONUS_CONFIG.booking.base, description: 'Базовые бонусы за бронирование' });

        // Бонусы за первое бронирование
        if (isFirstBooking) {
            bonusAmount += BONUS_CONFIG.firstBooking;
            bonusDetails.push({ type: 'first_booking', amount: BONUS_CONFIG.firstBooking, description: 'Бонус за первое бронирование' });
        }

        // Бонусы от суммы бронирования (1%)
        const priceBonus = Math.floor(booking.totalPrice * BONUS_CONFIG.booking.multiplier);
        if (priceBonus > 0) {
            bonusAmount += priceBonus;
            bonusDetails.push({ type: 'price_percent', amount: priceBonus, description: `1% от суммы бронирования (${booking.totalPrice} BYN)` });
        }

        // Бонусы за количество дней
        const checkIn = new Date(booking.checkIn);
        const checkOut = new Date(booking.checkOut);
        const days = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
        if (days > BONUS_CONFIG.booking.minDays) {
            const daysBonus = (days - BONUS_CONFIG.booking.minDays) * BONUS_CONFIG.booking.bonusPerDay;
            bonusAmount += daysBonus;
            bonusDetails.push({ type: 'days', amount: daysBonus, description: `Бонусы за ${days} дней проживания` });
        }

        // Обновляем баланс
        bonuses.totalEarned += bonusAmount;
        bonuses.currentBalance += bonusAmount;

        // Добавляем в историю
        bonuses.history.push({
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            type: 'booking',
            amount: bonusAmount,
            description: `Бонусы за бронирование квартиры`,
            bookingId: booking.id,
            details: bonusDetails,
            createdAt: new Date().toISOString()
        });

        saveUserBonuses(userId, bonuses);

        // Создаем уведомление о начислении бонусов
        if (typeof createNotification === 'function') {
            createNotification(
                userId,
                'bonus_awarded',
                'Бонусы начислены!',
                `Вам начислено ${bonusAmount} бонусов за бронирование. Ваш баланс: ${bonuses.currentBalance} бонусов.`,
                booking.id
            );
        }

        return { success: true, amount: bonusAmount, balance: bonuses.currentBalance };
    } catch (error) {
        console.error('Ошибка начисления бонусов за бронирование:', error);
        return { success: false, error: error.message };
    }
}

// Начислить бонусы за отзыв
function awardReviewBonuses(userId, review) {
    try {
        let bonuses = getUserBonuses(userId);
        if (!bonuses) {
            bonuses = initUserBonuses(userId);
        }

        // Рассчитываем бонусы
        let bonusAmount = 0;
        const bonusDetails = [];

        // Базовые бонусы за отзыв
        bonusAmount += BONUS_CONFIG.review.base;
        bonusDetails.push({ type: 'base', amount: BONUS_CONFIG.review.base, description: 'Базовые бонусы за отзыв' });

        // Дополнительные бонусы за верифицированный отзыв
        if (review.verified) {
            bonusAmount += BONUS_CONFIG.review.verified;
            bonusDetails.push({ type: 'verified', amount: BONUS_CONFIG.review.verified, description: 'Бонусы за верифицированный отзыв' });
        }

        // Бонусы за качественный отзыв (длинный комментарий)
        if (review.comment && review.comment.length > 100) {
            const qualityBonus = 10;
            bonusAmount += qualityBonus;
            bonusDetails.push({ type: 'quality', amount: qualityBonus, description: 'Бонусы за подробный отзыв' });
        }

        // Бонусы за высокий рейтинг
        if (review.rating >= 5) {
            const ratingBonus = 15;
            bonusAmount += ratingBonus;
            bonusDetails.push({ type: 'rating', amount: ratingBonus, description: 'Бонусы за отличную оценку' });
        }

        // Обновляем баланс
        bonuses.totalEarned += bonusAmount;
        bonuses.currentBalance += bonusAmount;

        // Добавляем в историю
        bonuses.history.push({
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            type: 'review',
            amount: bonusAmount,
            description: `Бонусы за отзыв`,
            reviewId: review.id,
            listingId: review.listingId,
            details: bonusDetails,
            createdAt: new Date().toISOString()
        });

        saveUserBonuses(userId, bonuses);

        // Создаем уведомление о начислении бонусов
        if (typeof createNotification === 'function') {
            createNotification(
                userId,
                'bonus_awarded',
                'Бонусы начислены!',
                `Вам начислено ${bonusAmount} бонусов за отзыв. Ваш баланс: ${bonuses.currentBalance} бонусов.`,
                review.id
            );
        }

        return { success: true, amount: bonusAmount, balance: bonuses.currentBalance };
    } catch (error) {
        console.error('Ошибка начисления бонусов за отзыв:', error);
        return { success: false, error: error.message };
    }
}

// Использовать бонусы (для скидки)
function useBonuses(userId, amount) {
    try {
        const bonuses = getUserBonuses(userId);
        if (!bonuses || bonuses.currentBalance < amount) {
            return { success: false, message: 'Недостаточно бонусов' };
        }

        bonuses.currentBalance -= amount;
        bonuses.totalSpent += amount;

        // Добавляем в историю
        bonuses.history.push({
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            type: 'spent',
            amount: -amount,
            description: `Использовано бонусов: ${amount}`,
            createdAt: new Date().toISOString()
        });

        saveUserBonuses(userId, bonuses);
        return { success: true, balance: bonuses.currentBalance };
    } catch (error) {
        console.error('Ошибка использования бонусов:', error);
        return { success: false, error: error.message };
    }
}

// Получить историю бонусов
function getBonusHistory(userId, limit = 50) {
    try {
        const bonuses = getUserBonuses(userId);
        if (!bonuses) return [];
        return bonuses.history.slice(-limit).reverse();
    } catch (error) {
        console.error('Ошибка получения истории бонусов:', error);
        return [];
    }
}

// Создать акцию/промо
function createPromotion(promotionData) {
    try {
        const promotions = JSON.parse(localStorage.getItem(PROMOTIONS_STORAGE_KEY) || '[]');
        const promotion = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            ...promotionData,
            active: true,
            createdAt: new Date().toISOString()
        };
        promotions.push(promotion);
        localStorage.setItem(PROMOTIONS_STORAGE_KEY, JSON.stringify(promotions));
        return { success: true, promotion };
    } catch (error) {
        console.error('Ошибка создания акции:', error);
        return { success: false, error: error.message };
    }
}

// Получить активные акции
function getActivePromotions() {
    try {
        const promotions = JSON.parse(localStorage.getItem(PROMOTIONS_STORAGE_KEY) || '[]');
        const now = new Date();
        return promotions.filter(p => {
            if (!p.active) return false;
            const startDate = p.startDate ? new Date(p.startDate) : null;
            const endDate = p.endDate ? new Date(p.endDate) : null;
            if (startDate && now < startDate) return false;
            if (endDate && now > endDate) return false;
            return true;
        });
    } catch (error) {
        console.error('Ошибка получения акций:', error);
        return [];
    }
}

// Инициализация примерных акций
function initDefaultPromotions() {
    const promotions = JSON.parse(localStorage.getItem(PROMOTIONS_STORAGE_KEY) || '[]');
    if (promotions.length === 0) {
        const defaultPromotions = [
            {
                id: 'promo-1',
                title: 'Двойные бонусы за первое бронирование',
                description: 'Получите двойные бонусы за ваше первое бронирование!',
                type: 'double_first_booking',
                multiplier: 2,
                active: true,
                startDate: null,
                endDate: null
            },
            {
                id: 'promo-2',
                title: 'Бонусы за отзывы',
                description: 'Оставляйте отзывы и получайте бонусы!',
                type: 'review_bonus',
                active: true,
                startDate: null,
                endDate: null
            }
        ];
        localStorage.setItem(PROMOTIONS_STORAGE_KEY, JSON.stringify(defaultPromotions));
    }
}

// Проверить и применить активные акции
function checkAndApplyPromotions(userId, action, data) {
    const promotions = getActivePromotions();
    let totalBonus = 0;
    const appliedPromotions = [];

    promotions.forEach(promo => {
        if (promo.type === 'double_first_booking' && action === 'booking') {
            const allBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
            const userBookings = allBookings.filter(b => b.userId === userId && b.status === 'confirmed');
            if (userBookings.length === 0) {
                // Это первое бронирование - применяем множитель
                const bonus = awardBookingBonuses(userId, data);
                if (bonus.success) {
                    totalBonus += bonus.amount * (promo.multiplier - 1); // Дополнительные бонусы
                    appliedPromotions.push(promo);
                }
            }
        }
    });

    return { totalBonus, appliedPromotions };
}

// Экспорт функций для глобального использования
if (typeof window !== 'undefined') {
    window.getUserBonuses = getUserBonuses;
    window.awardBookingBonuses = awardBookingBonuses;
    window.awardReviewBonuses = awardReviewBonuses;
    window.useBonuses = useBonuses;
    window.getBonusHistory = getBonusHistory;
    window.initUserBonuses = initUserBonuses;
    window.getActivePromotions = getActivePromotions;
    window.createPromotion = createPromotion;
    
    // Инициализация при загрузке
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initDefaultPromotions);
    } else {
        initDefaultPromotions();
    }
}

