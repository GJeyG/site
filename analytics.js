// Аналитика для личного кабинета

// Загрузить аналитику для владельца
function loadOwnerAnalytics() {
    const user = getCurrentUser();
    if (!user) return;
    
    const container = document.getElementById('analyticsContainer');
    if (!container) return;
    
    try {
        const listings = getUserListings(user.id);
        const allBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        const allReviews = JSON.parse(localStorage.getItem('reviews') || '[]');
        
        // Бронирования для квартир владельца
        const listingIds = listings.map(l => l.id);
        const ownerBookings = allBookings.filter(b => listingIds.includes(b.listingId));
        
        // Статистика по бронированиям
        const confirmedBookings = ownerBookings.filter(b => b.status === 'confirmed');
        const pendingBookings = ownerBookings.filter(b => b.status === 'pending');
        const cancelledBookings = ownerBookings.filter(b => b.status === 'cancelled');
        
        // Общий доход (только подтвержденные бронирования)
        const totalRevenue = confirmedBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
        
        // Средний рейтинг всех квартир
        const listingsWithReviews = listings.filter(l => l.rating > 0);
        const avgRating = listingsWithReviews.length > 0
            ? (listingsWithReviews.reduce((sum, l) => sum + l.rating, 0) / listingsWithReviews.length).toFixed(1)
            : 0;
        
        // Общее количество отзывов
        const totalReviews = allReviews.filter(r => listingIds.includes(r.listingId)).length;
        
        // Статистика по месяцам (последние 6 месяцев)
        const monthlyStats = getMonthlyStats(confirmedBookings);
        
        // Топ квартиры по бронированиям
        const topListings = getTopListings(listings, confirmedBookings);
        
        const chartId = 'revenueChart';
        container.innerHTML = `
            <div class="analytics-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem; margin-bottom: 2rem;">
                <div class="stat-card" style="background: var(--bg-secondary); padding: 1.5rem; border-radius: 8px; border: 1px solid var(--border-color); box-shadow: var(--shadow-sm);">
                    <div style="font-size: 1.5rem; margin-bottom: 0.75rem; color: var(--primary-color); font-weight: 600;">Объявления</div>
                    <h3 style="color: var(--primary-color); margin-bottom: 0.5rem; font-size: 0.95rem; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px;">Всего объявлений</h3>
                    <div style="font-size: 2.5rem; font-weight: 700; color: var(--text-primary);">${listings.length}</div>
                </div>
                
                <div class="stat-card" style="background: var(--bg-secondary); padding: 1.5rem; border-radius: 8px; border: 1px solid var(--border-color); box-shadow: var(--shadow-sm);">
                    <div style="font-size: 1.5rem; margin-bottom: 0.75rem; color: var(--primary-color); font-weight: 600;">Доход</div>
                    <h3 style="color: var(--primary-color); margin-bottom: 0.5rem; font-size: 0.95rem; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px;">Общий доход</h3>
                    <div style="font-size: 2.5rem; font-weight: 700; color: var(--text-primary);">${totalRevenue.toFixed(2)} BYN</div>
                </div>
                
                <div class="stat-card" style="background: var(--bg-secondary); padding: 1.5rem; border-radius: 8px; border: 1px solid var(--border-color); box-shadow: var(--shadow-sm);">
                    <div style="font-size: 1.5rem; margin-bottom: 0.75rem; color: var(--primary-color); font-weight: 600;">★</div>
                    <h3 style="color: var(--primary-color); margin-bottom: 0.5rem; font-size: 0.95rem; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px;">Средний рейтинг</h3>
                    <div style="font-size: 2.5rem; font-weight: 700; color: var(--text-primary);">${avgRating > 0 ? avgRating : '—'}</div>
                </div>
                
                <div class="stat-card" style="background: var(--bg-secondary); padding: 1.5rem; border-radius: 8px; border: 1px solid var(--border-color); box-shadow: var(--shadow-sm);">
                    <div style="font-size: 1.5rem; margin-bottom: 0.75rem; color: var(--primary-color); font-weight: 600;">Отзывы</div>
                    <h3 style="color: var(--primary-color); margin-bottom: 0.5rem; font-size: 0.95rem; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px;">Всего отзывов</h3>
                    <div style="font-size: 2.5rem; font-weight: 700; color: var(--text-primary);">${totalReviews}</div>
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem; margin-bottom: 2rem;">
                <div class="stat-card" style="background: var(--bg-secondary); padding: 1.5rem; border-radius: 8px; border: 1px solid var(--border-color); box-shadow: var(--shadow-sm);">
                    <h3 style="color: var(--primary-color); margin-bottom: 1rem; font-weight: 600; font-size: 1.1rem;">Статусы бронирований</h3>
                    <div style="display: flex; flex-direction: column; gap: 0.75rem;">
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem 0;">
                            <span style="display: flex; align-items: center; gap: 0.5rem;"><span style="color: #10b981;">●</span> Подтверждено:</span>
                            <strong style="font-size: 1.1rem;">${confirmedBookings.length}</strong>
                        </div>
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem 0;">
                            <span style="display: flex; align-items: center; gap: 0.5rem;"><span style="color: #f59e0b;">●</span> Ожидает:</span>
                            <strong style="font-size: 1.1rem;">${pendingBookings.length}</strong>
                        </div>
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem 0;">
                            <span style="display: flex; align-items: center; gap: 0.5rem;"><span style="color: #ef4444;">●</span> Отменено:</span>
                            <strong style="font-size: 1.1rem;">${cancelledBookings.length}</strong>
                        </div>
                    </div>
                </div>
                
                <div class="stat-card" style="background: var(--bg-secondary); padding: 1.5rem; border-radius: 8px; border: 1px solid var(--border-color); box-shadow: var(--shadow-sm);">
                    <h3 style="color: var(--primary-color); margin-bottom: 1rem; font-weight: 600; font-size: 1.1rem;">Доход по месяцам</h3>
                    <div style="height: 220px;">
                        <canvas id="${chartId}" height="200"></canvas>
                    </div>
                </div>
            </div>
            
            ${topListings.length > 0 ? `
                <div class="stat-card" style="background: var(--bg-secondary); padding: 1.5rem; border-radius: 8px; border: 1px solid var(--border-color); box-shadow: var(--shadow-sm);">
                    <h3 style="color: var(--primary-color); margin-bottom: 1rem; font-weight: 600; font-size: 1.1rem;">Топ квартиры по бронированиям</h3>
                    <div style="display: flex; flex-direction: column; gap: 0.75rem;">
                        ${topListings.map((listing, index) => `
                            <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem; background: var(--bg-primary); border-radius: 5px;">
                                <div>
                                    <strong>${index + 1}. ${listing.title}</strong>
                                    <div style="font-size: 0.9rem; color: var(--text-secondary);">
                                        ${listing.bookingsCount} ${listing.bookingsCount === 1 ? 'бронирование' : listing.bookingsCount < 5 ? 'бронирования' : 'бронирований'}
                                    </div>
                                </div>
                                <a href="listing-detail.html?id=${listing.id}" class="btn btn-primary" style="padding: 0.5rem 1rem; font-size: 0.9rem;">Просмотр</a>
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : ''}
        `;

        // Рендер графика, если доступен Chart.js
        try {
            if (window.Chart && document.getElementById(chartId)) {
                const ctx = document.getElementById(chartId).getContext('2d');
                const labels = monthlyStats.map(m => m.month);
                const data = monthlyStats.map(m => Number((m.revenue || 0).toFixed(2)));
                new Chart(ctx, {
                    type: 'line',
                    data: {
                        labels,
                        datasets: [{
                            label: 'Доход (BYN)',
                            data,
                            borderColor: '#1a1a2e',
                            backgroundColor: 'rgba(26,26,46,0.15)',
                            fill: true,
                            tension: 0.3,
                            pointRadius: 3
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: true } },
                        scales: { y: { beginAtZero: true } }
                    }
                });
            }
        } catch (e) {
            console.warn('Chart render error:', e);
        }
    } catch (error) {
        console.error('Ошибка загрузки аналитики:', error);
        container.innerHTML = '<p>Ошибка загрузки данных</p>';
    }
}

// Получить статистику по месяцам
function getMonthlyStats(bookings) {
    const months = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthName = date.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });
        
        const monthBookings = bookings.filter(b => {
            const bookingDate = new Date(b.createdAt);
            return bookingDate.getMonth() === date.getMonth() && 
                   bookingDate.getFullYear() === date.getFullYear();
        });
        
        const revenue = monthBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
        
        months.push({
            month: monthName,
            revenue: revenue
        });
    }
    
    return months;
}

// Получить топ квартиры по бронированиям
function getTopListings(listings, bookings) {
    const listingStats = listings.map(listing => {
        const listingBookings = bookings.filter(b => b.listingId === listing.id);
        return {
            ...listing,
            bookingsCount: listingBookings.length
        };
    });
    
    return listingStats
        .filter(l => l.bookingsCount > 0)
        .sort((a, b) => b.bookingsCount - a.bookingsCount)
        .slice(0, 5);
}

