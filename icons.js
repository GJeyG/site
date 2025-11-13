// Утилиты для замены эмодзи на текстовые иконки

// Иконки удобств
const amenityIcons = {
    hasAirConditioning: { text: 'Кондиционер', symbol: '❄' },
    hasDishwasher: { text: 'Посудомоечная машина', symbol: '🍽' },
    hasParking: { text: 'Парковка', symbol: '🅿' },
    petsAllowed: { text: 'Можно с животными', symbol: '🐾' },
    eventsAllowed: { text: 'Подходит для мероприятий', symbol: '🎉' },
    quietYard: { text: 'Тихий двор', symbol: '🌳' }
};

// Получить HTML для иконки удобства
function getAmenityIcon(key, showText = false) {
    const amenity = amenityIcons[key];
    if (!amenity) return '';
    
    if (showText) {
        return `<span class="amenity-item"><span class="amenity-icon">${amenity.symbol}</span> ${amenity.text}</span>`;
    }
    return `<span class="amenity-icon" title="${amenity.text}">${amenity.symbol}</span>`;
}

// Получить HTML для локации
function getLocationIcon(city, address) {
    return `<span class="location-icon">📍</span> <span>${city}, ${address}</span>`;
}

// Получить HTML для комнат
function getRoomsIcon(rooms) {
    return `<span class="detail-icon">🛏</span> <span>${rooms} ${rooms === 1 ? 'комната' : rooms < 5 ? 'комнаты' : 'комнат'}</span>`;
}

// Получить HTML для площади
function getAreaIcon(area) {
    return `<span class="detail-icon">📐</span> <span>${area} м²</span>`;
}

// Получить HTML для избранного
function getFavoriteIcon(isFavorite) {
    return isFavorite ? '<span class="favorite-icon active">♥</span>' : '<span class="favorite-icon">♡</span>';
}

