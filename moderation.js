// ========== СИСТЕМА МОДЕРАЦИИ КОНТЕНТА ==========

// Флаги модерации для объявлений
const MODERATION_STATUS = {
    PENDING: 'pending',      // Ожидает модерации
    APPROVED: 'approved',    // Одобрено
    REJECTED: 'rejected',    // Отклонено
    FLAGGED: 'flagged'       // Помечено пользователями
};

// Добавить объявление на модерацию
function submitListingForModeration(listingId) {
    const listings = JSON.parse(localStorage.getItem('listings') || '[]');
    const listing = listings.find(l => l.id === listingId);
    
    if (!listing) return false;
    
    listing.moderationStatus = MODERATION_STATUS.PENDING;
    listing.moderationDate = new Date().toISOString();
    
    const index = listings.findIndex(l => l.id === listingId);
    listings[index] = listing;
    localStorage.setItem('listings', JSON.stringify(listings));
    
    return true;
}

// Одобрить объявление
function approveListing(listingId, moderatorId) {
    const listings = JSON.parse(localStorage.getItem('listings') || '[]');
    const listing = listings.find(l => l.id === listingId);
    
    if (!listing) return false;
    
    listing.moderationStatus = MODERATION_STATUS.APPROVED;
    listing.approvedAt = new Date().toISOString();
    listing.moderatorId = moderatorId;
    
    const index = listings.findIndex(l => l.id === listingId);
    listings[index] = listing;
    localStorage.setItem('listings', JSON.stringify(listings));
    
    return true;
}

// Отклонить объявление
function rejectListing(listingId, moderatorId, reason) {
    const listings = JSON.parse(localStorage.getItem('listings') || '[]');
    const listing = listings.find(l => l.id === listingId);
    
    if (!listing) return false;
    
    listing.moderationStatus = MODERATION_STATUS.REJECTED;
    listing.rejectedAt = new Date().toISOString();
    listing.moderatorId = moderatorId;
    listing.rejectionReason = reason;
    
    const index = listings.findIndex(l => l.id === listingId);
    listings[index] = listing;
    localStorage.setItem('listings', JSON.stringify(listings));
    
    return true;
}

// Пожаловаться на объявление
function flagListing(listingId, userId, reason) {
    const listings = JSON.parse(localStorage.getItem('listings') || '[]');
    const listing = listings.find(l => l.id === listingId);
    
    if (!listing) return false;
    
    if (!listing.flags) {
        listing.flags = [];
    }
    
    // Проверяем, не жаловался ли уже этот пользователь
    if (listing.flags.find(f => f.userId === userId)) {
        return false; // Уже жаловался
    }
    
    listing.flags.push({
        userId,
        reason,
        date: new Date().toISOString()
    });
    
    // Если жалоб больше 3, автоматически помечаем на модерацию
    if (listing.flags.length >= 3) {
        listing.moderationStatus = MODERATION_STATUS.FLAGGED;
    }
    
    const index = listings.findIndex(l => l.id === listingId);
    listings[index] = listing;
    localStorage.setItem('listings', JSON.stringify(listings));
    
    return true;
}

// Получить объявления, требующие модерации
function getListingsForModeration() {
    const listings = JSON.parse(localStorage.getItem('listings') || '[]');
    return listings.filter(l => 
        l.moderationStatus === MODERATION_STATUS.PENDING || 
        l.moderationStatus === MODERATION_STATUS.FLAGGED
    );
}

// Проверка на запрещенные слова в тексте
function containsProhibitedWords(text) {
    const prohibitedWords = [
        'спам', 'реклама', 'мошенничество', 'обман'
        // В реальном приложении здесь должен быть более полный список
    ];
    
    const lowerText = text.toLowerCase();
    return prohibitedWords.some(word => lowerText.includes(word));
}

// Автоматическая проверка объявления при создании
function autoModerateListing(listing) {
    const issues = [];
    
    // Проверка на запрещенные слова
    if (containsProhibitedWords(listing.title) || containsProhibitedWords(listing.description)) {
        issues.push('Обнаружены запрещенные слова');
    }
    
    // Проверка на валидность URL изображения
    if (listing.image && !validateURL(listing.image)) {
        issues.push('Некорректный URL изображения');
    }
    if (Array.isArray(listing.gallery)) {
        const invalidGallery = listing.gallery.find(url => url && !validateURL(url));
        if (invalidGallery) {
            issues.push('Некорректная ссылка в галерее изображений');
        }
    }
    
    // Проверка на разумность цены
    if (listing.price <= 0 || listing.price > 10000) {
        issues.push('Подозрительная цена');
    }
    
    return {
        passed: issues.length === 0,
        issues
    };
}

// Показать только одобренные объявления (и pending, чтобы они были видны)
function getApprovedListings() {
    const listings = JSON.parse(localStorage.getItem('listings') || '[]');
    return listings.filter(l => 
        !l.moderationStatus || 
        l.moderationStatus === MODERATION_STATUS.APPROVED ||
        l.moderationStatus === MODERATION_STATUS.PENDING // Показываем также pending, чтобы новые объявления были видны
    );
}

