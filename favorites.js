// Функции для работы с избранным

// Добавить в избранное
function addToFavorites(listingId) {
    const user = getCurrentUser();
    if (!user) {
        alert('Необходимо войти в систему');
        window.location.href = 'login.html';
        return false;
    }
    
    try {
        const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        
        // Проверить, не добавлено ли уже
        const existing = favorites.find(f => f.userId === user.id && f.listingId === listingId);
        
        if (existing) {
            return false; // Уже в избранном
        }
        
        const favorite = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            userId: user.id,
            listingId: listingId,
            createdAt: new Date().toISOString()
        };
        
        favorites.push(favorite);
        localStorage.setItem('favorites', JSON.stringify(favorites));
        updateFavoriteButtons(listingId, true);
        
        // Обновить список избранного, если он открыт
        const favoritesList = document.getElementById('favoritesList');
        if (favoritesList) {
            loadFavorites();
        }
        
        return true;
    } catch (error) {
        console.error('Ошибка добавления в избранное:', error);
        return false;
    }
}

// Удалить из избранного
function removeFromFavorites(listingId) {
    const user = getCurrentUser();
    if (!user) return false;
    
    try {
        const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        const favorite = favorites.find(f => f.userId === user.id && f.listingId === listingId);
        
        if (favorite) {
            const filtered = favorites.filter(f => f.id !== favorite.id);
            localStorage.setItem('favorites', JSON.stringify(filtered));
            updateFavoriteButtons(listingId, false);
            
            // Обновить список избранного, если он открыт
            const favoritesList = document.getElementById('favoritesList');
            if (favoritesList) {
                loadFavorites();
            }
            
            return true;
        }
        
        return false;
    } catch (error) {
        console.error('Ошибка удаления из избранного:', error);
        return false;
    }
}

// Проверить, в избранном ли квартира
function isFavorite(listingId) {
    const user = getCurrentUser();
    if (!user) return false;
    
    try {
        const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        return favorites.some(f => f.userId === user.id && f.listingId === listingId);
    } catch (error) {
        console.error('Ошибка проверки избранного:', error);
        return false;
    }
}

// Обновить кнопки избранного
function updateFavoriteButtons(listingId, isFav) {
    const buttons = document.querySelectorAll(`[data-listing-id="${listingId}"] .favorite-btn`);
    buttons.forEach(btn => {
        if (isFav) {
            btn.classList.add('active');
            btn.innerHTML = '♥ В избранном';
            btn.onclick = () => removeFromFavorites(listingId);
        } else {
            btn.classList.remove('active');
            btn.innerHTML = '♡ В избранное';
            btn.onclick = () => addToFavorites(listingId);
        }
    });
}

// Загрузить избранные квартиры
function loadFavorites() {
    const user = getCurrentUser();
    const container = document.getElementById('favoritesList');
    if (!container || !user) return;
    
    try {
        const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        const userFavorites = favorites.filter(f => f.userId === user.id);
        container.innerHTML = '';
        
        if (userFavorites.length === 0) {
            container.innerHTML = '<p>У вас пока нет избранных квартир</p>';
            return;
        }
        
        for (const favorite of userFavorites) {
            const listing = getListingById(favorite.listingId);
            if (!listing) continue;
            
            const card = document.createElement('div');
            card.className = 'listing-card';
            const coverImage = Array.isArray(listing.gallery) && listing.gallery.length > 0
                ? listing.gallery[0]
                : (listing.image || 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="100%25" height="100%25" fill="%23e5e7eb"/%3E%3Ctext x="50%25" y="50%25" font-family="Arial, sans-serif" font-size="18" fill="%23999" text-anchor="middle" dy=".3em"%3E%D0%9A%D0%B2%D0%B0%D1%80%D1%82%D0%B8%D1%80%D0%B0%3C/text%3E%3C/svg%3E');
            const placeholder = typeof LAZY_IMAGE_PLACEHOLDER !== 'undefined'
                ? LAZY_IMAGE_PLACEHOLDER
                : 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="16" height="10" preserveAspectRatio="none"%3E%3Crect width="16" height="10" fill="%23e5e7eb"%3E%3C/rect%3E%3C/svg%3E';
            card.innerHTML = `
                <img src="${placeholder}" alt="${listing.title}">
                <div class="listing-card-content">
                    <h3>${listing.title}</h3>
                    <div class="price">${listing.price} BYN/сутки</div>
                    <div class="location" style="display: flex; align-items: center; gap: 0.5rem; color: var(--text-secondary); font-size: 0.9rem; margin-top: 0.5rem;">
                        <span>📍</span>
                        <span>${listing.city}, ${listing.address}</span>
                    </div>
                    <div class="details" style="display: flex; gap: 1rem; margin-top: 0.5rem; color: var(--text-secondary); font-size: 0.9rem;">
                        <span style="display: flex; align-items: center; gap: 0.25rem;"><span>🛏</span> <span>${listing.rooms} ${listing.rooms === 1 ? 'комната' : listing.rooms < 5 ? 'комнаты' : 'комнат'}</span></span>
                        <span style="display: flex; align-items: center; gap: 0.25rem;"><span>📐</span> <span>${listing.area} м²</span></span>
                    </div>
                    <div class="listing-actions">
                        <a href="listing-detail.html?id=${listing.id}" class="btn btn-primary">Просмотр</a>
                        <button onclick="removeFromFavorites('${listing.id}')" class="btn btn-secondary favorite-btn active" title="Удалить из избранного">♥ Удалить</button>
                    </div>
                </div>
            `;
            if (typeof registerLazyImage === 'function') {
                registerLazyImage(card.querySelector('img'), coverImage);
            } else {
                const imgEl = card.querySelector('img');
                if (imgEl) {
                    imgEl.src = coverImage;
                }
            }
            container.appendChild(card);
        }
    } catch (error) {
        console.error('Ошибка загрузки избранного:', error);
        container.innerHTML = '<p>Ошибка загрузки данных</p>';
    }
}

// Инициализация кнопок избранного на странице
function initFavoriteButtons() {
    const user = getCurrentUser();
    if (!user) return;
    
    const buttons = document.querySelectorAll('.favorite-btn');
    for (const btn of buttons) {
        const listingId = btn.getAttribute('data-listing-id') || btn.closest('[data-listing-id]')?.getAttribute('data-listing-id');
        if (listingId) {
            const isFav = isFavorite(listingId);
            updateFavoriteButtons(listingId, isFav);
        }
    }
}
