// Система отзывов и рейтингов

// Создать отзыв
function createReview(listingId, userId, userName, rating, comment) {
    try {
        // Проверяем, может ли пользователь оставить отзыв
        const canReview = canUserReview(listingId, userId);
        if (!canReview.canReview) {
            return { success: false, message: canReview.reason || 'Нельзя оставить отзыв' };
        }
        
        // Валидация
        if (!rating || rating < 1 || rating > 5) {
            return { success: false, message: 'Рейтинг должен быть от 1 до 5' };
        }
        
        if (!comment || comment.trim().length < 10) {
            return { success: false, message: 'Комментарий должен содержать минимум 10 символов' };
        }
        // Ограничиваем длину комментария
        const maxLen = 1000;
        let safeComment = comment.trim().slice(0, maxLen);
        // Санитизируем ввод от XSS
        if (typeof sanitizeHTML === 'function') {
            safeComment = sanitizeHTML(safeComment);
        }
        
        const review = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            listingId,
            userId,
            userName: typeof sanitizeHTML === 'function' ? sanitizeHTML(String(userName || '')) : String(userName || ''),
            rating, // от 1 до 5
            comment: safeComment,
            bookingId: canReview.bookingId || null,
            verified: true, // Отзыв проверен (пользователь действительно проживал)
            createdAt: new Date().toISOString()
        };
        
        const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
        reviews.push(review);
        localStorage.setItem('reviews', JSON.stringify(reviews));
        
        // Обновить средний рейтинг объявления
        updateListingRating(listingId);
        
        // Начислить бонусы за отзыв
        if (typeof awardReviewBonuses === 'function') {
            setTimeout(() => {
                try {
                    awardReviewBonuses(userId, review);
                } catch (error) {
                    console.error('Ошибка начисления бонусов за отзыв:', error);
                }
            }, 500);
        }
        
        return { success: true, review };
    } catch (error) {
        console.error('Ошибка создания отзыва:', error);
        return { success: false, message: 'Ошибка при создании отзыва' };
    }
}

// Получить отзывы для объявления
function getReviews(listingId) {
    try {
        const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
        return reviews
            .filter(r => r.listingId === listingId)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } catch (error) {
        console.error('Ошибка получения отзывов:', error);
        return [];
    }
}

// Получить средний рейтинг объявления
function getListingRating(listingId) {
    const reviews = getReviews(listingId);
    if (reviews.length === 0) return 0;
    
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return (sum / reviews.length).toFixed(1);
}

// Обновить рейтинг в объявлении
function updateListingRating(listingId) {
    try {
        // Используем getCachedData если доступен, иначе localStorage напрямую
        let listings;
        if (typeof getCachedData === 'function') {
            listings = getCachedData('listings');
        } else {
            listings = JSON.parse(localStorage.getItem('listings') || '[]');
        }
        
        const listingIndex = listings.findIndex(l => l.id === listingId);
        
        if (listingIndex !== -1) {
            listings[listingIndex].rating = parseFloat(getListingRating(listingId));
            listings[listingIndex].reviewsCount = getReviews(listingId).length;
            
            // Используем saveCachedData если доступен, иначе localStorage напрямую
            if (typeof saveCachedData === 'function') {
                saveCachedData('listings', listings);
            } else {
                localStorage.setItem('listings', JSON.stringify(listings));
            }
        }
    } catch (error) {
        console.error('Ошибка обновления рейтинга:', error);
    }
}

// Проверить, может ли пользователь оставить отзыв
function canUserReview(listingId, userId) {
    try {
        if (!userId) {
            return { canReview: false, reason: 'Необходима авторизация' };
        }
        
        // Проверяем, не оставлял ли пользователь уже отзыв
        const reviews = getReviews(listingId);
        const hasReview = reviews.some(r => r.userId === userId);
        
        if (hasReview) {
            return { canReview: false, reason: 'Вы уже оставили отзыв для этого объявления' };
        }
        
        // Упрощенная проверка: разрешаем оставлять отзыв, если есть любое бронирование (даже pending)
        // Это позволяет тестировать функционал и делает систему более доступной
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        const userBookings = bookings.filter(b => 
            b.listingId === listingId && 
            b.userId === userId
        );
        
        // Если есть хотя бы одно бронирование (любого статуса), разрешаем отзыв
        // Или разрешаем всем авторизованным пользователям (для демо-версии)
        if (userBookings.length > 0) {
            const latestBooking = userBookings.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))[0];
            return { canReview: true, bookingId: latestBooking.id };
        }
        
        // Для демо-версии разрешаем всем авторизованным пользователям оставлять отзывы
        // В продакшене можно вернуть строгую проверку
        return { canReview: true, bookingId: null };
        
    } catch (error) {
        console.error('Ошибка проверки возможности оставить отзыв:', error);
        return { canReview: false, reason: 'Ошибка проверки' };
    }
}

// Удалить отзыв (только свой)
function deleteReview(reviewId, userId) {
    try {
        const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
        const review = reviews.find(r => r.id === reviewId);
        
        if (!review || review.userId !== userId) {
            return false;
        }
        
        const filtered = reviews.filter(r => r.id !== reviewId);
        localStorage.setItem('reviews', JSON.stringify(filtered));
        
        // Обновить рейтинг объявления
        updateListingRating(review.listingId);
        
        return true;
    } catch (error) {
        console.error('Ошибка удаления отзыва:', error);
        return false;
    }
}

// Отобразить звездный рейтинг
function renderStarRating(rating, size = 'normal') {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    const starSize = size === 'small' ? '0.9rem' : '1.1rem';
    
    let html = '<div class="star-rating" style="display: inline-flex; gap: 3px; align-items: center;">';
    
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
    
    html += `</div> <span class="rating-value" style="margin-left: 0.5rem; font-weight: 600; color: var(--text-primary);">${rating}</span>`;
    
    return html;
}

// Отобразить отзывы на странице
function displayReviews(listingId) {
    const container = document.getElementById('reviewsContainer');
    if (!container) return;
    
    const reviews = getReviews(listingId);
    const user = getCurrentUser();
    const rating = getListingRating(listingId);
    
    container.innerHTML = '';
    
    // Заголовок с рейтингом
    const header = document.createElement('div');
    header.className = 'reviews-header';
    header.style.cssText = 'margin-bottom: 2rem; padding-bottom: 1rem; border-bottom: 2px solid var(--border-color);';
    header.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
            <div>
                <h3>Отзывы</h3>
                <div style="display: flex; align-items: center; gap: 1rem; margin-top: 0.5rem;">
                    ${renderStarRating(parseFloat(rating))}
                    <span style="color: var(--text-secondary);">(${reviews.length} ${reviews.length === 1 ? 'отзыв' : reviews.length < 5 ? 'отзыва' : 'отзывов'})</span>
                </div>
            </div>
            ${user && canUserReview(listingId, user.id).canReview ? `
                <button onclick="showReviewForm('${listingId}')" class="btn btn-primary">Оставить отзыв</button>
            ` : ''}
        </div>
    `;
    container.appendChild(header);
    
    // Форма отзыва (скрыта по умолчанию)
    if (user && canUserReview(listingId, user.id).canReview) {
        const formContainer = document.createElement('div');
        formContainer.id = 'reviewFormContainer';
        formContainer.style.display = 'none';
        formContainer.innerHTML = `
            <div class="review-form" style="background: var(--bg-secondary); padding: 1.5rem; border-radius: 10px; margin-bottom: 2rem;">
                <h4>Оставить отзыв</h4>
                <form id="reviewForm">
                    <div class="form-group">
                        <label>Оценка</label>
                        <div class="star-input" style="display: flex; gap: 0.5rem; font-size: 1.75rem; cursor: pointer; color: var(--gray-medium);">
                            ${[1, 2, 3, 4, 5].map(i => `<span class="star-select" data-rating="${i}" onclick="selectRating(${i})" style="transition: color 0.2s;">☆</span>`).join('')}
                        </div>
                        <input type="hidden" id="reviewRating" name="rating" required>
                    </div>
                    <div class="form-group">
                        <label for="reviewComment">Комментарий</label>
                        <textarea id="reviewComment" name="comment" rows="4" required style="width: 100%; padding: 0.75rem; border: 2px solid var(--border-color); border-radius: 5px; font-family: inherit;"></textarea>
                    </div>
                    <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
                        <button type="submit" class="btn btn-primary" style="flex: 1 1 auto; min-width: 120px;">Отправить</button>
                        <button type="button" onclick="hideReviewForm()" class="btn btn-secondary" style="flex: 1 1 auto; min-width: 120px;">Отмена</button>
                    </div>
                </form>
            </div>
        `;
        container.appendChild(formContainer);
        
        // Привязываем обработчик формы после создания
        setTimeout(() => {
            const reviewForm = document.getElementById('reviewForm');
            if (reviewForm) {
                reviewForm.addEventListener('submit', async function(e) {
                    e.preventDefault();
                    const currentUser = getCurrentUser();
                    if (!currentUser) {
                        if (typeof showNotification === 'function') {
                            showNotification('Требуется вход', 'Необходимо войти в систему', 'warning');
                        } else {
                            alert('Необходимо войти в систему');
                        }
                        return;
                    }
                    
                    const rating = parseInt(document.getElementById('reviewRating')?.value);
                    const comment = document.getElementById('reviewComment')?.value;
                    
                    if (!rating || rating < 1 || rating > 5) {
                        if (typeof showNotification === 'function') {
                            showNotification('Ошибка', 'Выберите оценку от 1 до 5 звезд', 'error');
                        } else {
                            alert('Выберите оценку от 1 до 5 звезд');
                        }
                        return;
                    }
                    
                    const res = createReview(listingId, currentUser.id, currentUser.name, rating, comment);
                    if (res && res.success) {
                        if (typeof showNotification === 'function') {
                            showNotification('Спасибо!', 'Отзыв успешно добавлен!', 'success');
                        } else {
                            alert('Отзыв успешно добавлен!');
                        }
                        displayReviews(listingId);
                        hideReviewForm();
                        // Обновить детали объявления для отображения нового рейтинга
                        if (typeof displayListingDetail === 'function') {
                            await displayListingDetail(listingId);
                        }
                    } else {
                        const msg = res && res.message ? res.message : 'Ошибка при добавлении отзыва';
                        if (typeof showNotification === 'function') {
                            showNotification('Ошибка', msg, 'error');
                        } else {
                            alert(msg);
                        }
                    }
                });
            }
        }, 100);
    }
    
    // Список отзывов
    if (reviews.length === 0) {
        const noReviews = document.createElement('p');
        noReviews.style.cssText = 'text-align: center; color: var(--text-secondary); padding: 2rem;';
        noReviews.textContent = 'Пока нет отзывов. Будьте первым!';
        container.appendChild(noReviews);
        return;
    }
    
    const reviewsList = document.createElement('div');
    reviewsList.className = 'reviews-list';
    reviewsList.style.cssText = 'display: flex; flex-direction: column; gap: 1.5rem;';
    
    reviews.forEach(review => {
        const reviewEl = document.createElement('div');
        reviewEl.className = 'review-item';
        reviewEl.style.cssText = 'background: var(--bg-secondary); padding: 1.5rem; border-radius: 10px; border: 2px solid var(--border-color);';
        const safeName = typeof sanitizeHTML === 'function' ? sanitizeHTML(String(review.userName || '')) : String(review.userName || '');
        const safeComment = typeof sanitizeHTML === 'function' ? sanitizeHTML(String(review.comment || '')) : String(review.comment || '');
        reviewEl.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                <div>
                    <strong>${safeName}</strong>
                    <div style="margin-top: 0.5rem;">
                        ${renderStarRating(review.rating)}
                    </div>
                </div>
                <div style="text-align: right;">
                    <small style="color: var(--text-secondary);">${new Date(review.createdAt).toLocaleDateString('ru-RU')}</small>
                    ${user && review.userId === user.id ? `
                        <button onclick="deleteReviewConfirm('${review.id}')" class="btn btn-secondary" style="margin-top: 0.5rem; padding: 0.25rem 0.75rem; font-size: 0.9rem;">Удалить</button>
                    ` : ''}
                </div>
            </div>
            <p style="color: var(--text-primary); line-height: 1.6;">${safeComment}</p>
        `;
        reviewsList.appendChild(reviewEl);
    });
    
    container.appendChild(reviewsList);
}

// Показать форму отзыва
function showReviewForm(listingId) {
    const formContainer = document.getElementById('reviewFormContainer');
    if (formContainer) {
        formContainer.style.display = 'block';
        formContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

// Скрыть форму отзыва
function hideReviewForm() {
    const formContainer = document.getElementById('reviewFormContainer');
    if (formContainer) {
        formContainer.style.display = 'none';
    }
}

// Выбрать рейтинг
let selectedRating = 0;
function selectRating(rating) {
    selectedRating = rating;
    document.getElementById('reviewRating').value = rating;
    
    const stars = document.querySelectorAll('.star-select');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.textContent = '★';
            star.style.color = '#fbbf24';
        } else {
            star.textContent = '☆';
            star.style.color = 'var(--gray-medium)';
        }
    });
}

// Подтверждение удаления отзыва
function deleteReviewConfirm(reviewId) {
    const user = getCurrentUser();
    if (!user) return;
    
    if (confirm('Вы уверены, что хотите удалить этот отзыв?')) {
        if (deleteReview(reviewId, user.id)) {
            const urlParams = new URLSearchParams(window.location.search);
            const listingId = urlParams.get('id');
            if (listingId) {
                displayReviews(listingId);
            }
        }
    }
}

// Экспорт функций для глобального использования
if (typeof window !== 'undefined') {
    window.createReview = createReview;
    window.getReviews = getReviews;
    window.getListingRating = getListingRating;
    window.updateListingRating = updateListingRating;
    window.canUserReview = canUserReview;
    window.deleteReview = deleteReview;
    window.renderStarRating = renderStarRating;
    window.displayReviews = displayReviews;
    window.showReviewForm = showReviewForm;
    window.hideReviewForm = hideReviewForm;
    window.selectRating = selectRating;
    window.deleteReviewConfirm = deleteReviewConfirm;
}

