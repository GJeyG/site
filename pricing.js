// ========== ДИНАМИЧЕСКОЕ ЦЕНООБРАЗОВАНИЕ ==========

// Получить динамическую цену для объявления
function getDynamicPrice(listing, checkInDate, checkOutDate) {
    try {
        if (!listing || !listing.price) return listing.price || 0;
        
        let basePrice = listing.price;
        let multiplier = 1.0;
        
        // Сезонные коэффициенты
        if (checkInDate) {
            const checkIn = new Date(checkInDate);
            const month = checkIn.getMonth() + 1; // 1-12
            
            // Высокий сезон (июнь-август, декабрь-январь)
            if (month >= 6 && month <= 8) {
                multiplier += 0.3; // +30% летом
            } else if (month === 12 || month === 1) {
                multiplier += 0.4; // +40% в новогодние праздники
            } else if (month >= 3 && month <= 5) {
                multiplier += 0.1; // +10% весной
            }
        }
        
        // Коэффициент загрузки (на основе количества бронирований)
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        const listingBookings = bookings.filter(b => 
            b.listingId === listing.id && 
            b.status === 'confirmed' &&
            checkInDate && checkOutDate
        );
        
        // Если много бронирований в этом периоде, повышаем цену
        if (checkInDate && checkOutDate) {
            const checkIn = new Date(checkInDate);
            const checkOut = new Date(checkOutDate);
            const daysInPeriod = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
            
            // Подсчитываем загруженность в этом периоде
            const busyDays = listingBookings.filter(b => {
                const bCheckIn = new Date(b.checkIn);
                const bCheckOut = new Date(b.checkOut);
                return (checkIn <= bCheckOut && checkOut >= bCheckIn);
            }).length;
            
            const occupancyRate = busyDays / Math.max(daysInPeriod, 1);
            if (occupancyRate > 0.7) {
                multiplier += 0.2; // +20% при высокой загрузке
            } else if (occupancyRate > 0.5) {
                multiplier += 0.1; // +10% при средней загрузке
            }
        }
        
        // Длительность пребывания (скидка за длительное пребывание)
        if (checkInDate && checkOutDate) {
            const checkIn = new Date(checkInDate);
            const checkOut = new Date(checkOutDate);
            const days = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
            
            if (days >= 7) {
                multiplier -= 0.1; // -10% за неделю и более
            } else if (days >= 3) {
                multiplier -= 0.05; // -5% за 3+ дня
            }
        }
        
        // Популярность объявления (на основе рейтинга)
        if (listing.rating && listing.rating >= 4.5) {
            multiplier += 0.15; // +15% для высокого рейтинга
        } else if (listing.rating && listing.rating >= 4.0) {
            multiplier += 0.1; // +10% для хорошего рейтинга
        }
        
        // Минимальный и максимальный множитель
        multiplier = Math.max(0.5, Math.min(2.0, multiplier));
        
        return Math.round(basePrice * multiplier);
    } catch (error) {
        console.error('Ошибка расчета динамической цены:', error);
        return listing.price || 0;
    }
}

// Получить цену за период
function getPriceForPeriod(listing, checkInDate, checkOutDate) {
    try {
        if (!checkInDate || !checkOutDate) return listing.price || 0;
        
        const checkIn = new Date(checkInDate);
        const checkOut = new Date(checkOutDate);
        const days = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
        
        if (days <= 0) return 0;
        
        const pricePerDay = getDynamicPrice(listing, checkInDate, checkOutDate);
        return pricePerDay * days;
    } catch (error) {
        console.error('Ошибка расчета цены за период:', error);
        const days = Math.ceil((new Date(checkOutDate) - new Date(checkInDate)) / (1000 * 60 * 60 * 24));
        return (listing.price || 0) * days;
    }
}

