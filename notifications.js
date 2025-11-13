// Система уведомлений
function createNotification(userId, type, title, message, relatedId = null) {
    const notification = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        userId,
        type, // 'booking_request', 'booking_confirmed', 'booking_cancelled', 'booking_rejected'
        title,
        message,
        relatedId,
        read: false,
        timestamp: new Date().toISOString()
    };
    
    try {
        const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
        notifications.push(notification);
        localStorage.setItem('notifications', JSON.stringify(notifications));
        updateNotificationBadge(userId);
        showNotificationToast(title, message);
        return notification;
    } catch (error) {
        console.error('Ошибка создания уведомления:', error);
        return null;
    }
}

function getNotifications(userId, unreadOnly = false) {
    try {
        const allNotifications = JSON.parse(localStorage.getItem('notifications') || '[]');
        let notifications = allNotifications
            .filter(n => n.userId === userId)
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        if (unreadOnly) {
            notifications = notifications.filter(n => !n.read);
        }
        
        return notifications;
    } catch (error) {
        console.error('Ошибка получения уведомлений:', error);
        return [];
    }
}

function markAsRead(notificationId) {
    try {
        const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
        const notification = notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.read = true;
            const index = notifications.findIndex(n => n.id === notificationId);
            notifications[index] = notification;
            localStorage.setItem('notifications', JSON.stringify(notifications));
            updateNotificationBadge(notification.userId);
        }
    } catch (error) {
        console.error('Ошибка отметки уведомления:', error);
    }
}

function markAllAsRead(userId) {
    try {
        const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
        const userNotifications = notifications.filter(n => n.userId === userId && !n.read);
        
        userNotifications.forEach(notification => {
            notification.read = true;
            const index = notifications.findIndex(n => n.id === notification.id);
            notifications[index] = notification;
        });
        
        localStorage.setItem('notifications', JSON.stringify(notifications));
        updateNotificationBadge(userId);
    } catch (error) {
        console.error('Ошибка отметки всех уведомлений:', error);
    }
}

function getUnreadCount(userId) {
    try {
        const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
        return notifications.filter(n => n.userId === userId && !n.read).length;
    } catch (error) {
        console.error('Ошибка подсчета уведомлений:', error);
        return 0;
    }
}

function updateNotificationBadge(userId) {
    const count = getUnreadCount(userId);
    const badge = document.getElementById('notificationBadge');
    if (badge) {
        if (count > 0) {
            badge.textContent = count;
            badge.style.display = 'inline-block';
        } else {
            badge.style.display = 'none';
        }
    }
}

// Реакция на изменения localStorage (реал-тайм обновление бейджа между вкладками)
if (typeof window !== 'undefined') {
    window.addEventListener('storage', function (e) {
        try {
            if (e.key === 'notifications' || e.key === 'messages') {
                const user = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
                if (user) {
                    updateNotificationBadge(user.id);
                }
            }
        } catch (err) {
            console.warn('Ошибка обновления бейджа уведомлений:', err);
        }
    });
}

function showNotificationToast(title, message) {
    // Создать элемент уведомления
    const toast = document.createElement('div');
    toast.className = 'notification-toast';
    toast.innerHTML = `
        <div class="notification-content">
            <strong>${title}</strong>
            <p>${message}</p>
        </div>
        <button class="notification-close" onclick="this.parentElement.remove()">×</button>
    `;
    
    // Добавить в контейнер уведомлений
    let container = document.getElementById('notificationContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'notificationContainer';
        container.className = 'notification-container';
        document.body.appendChild(container);
    }
    
    container.appendChild(toast);
    
    // Автоматически удалить через 5 секунд
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 5000);
}

// Универсальная функция для показа уведомлений с типами
(function() {
    // Дедупликация уведомлений - предотвращаем показ одинаковых уведомлений
    const notificationCache = new Map();
    const NOTIFICATION_DEDUP_INTERVAL = 3000; // 3 секунды между одинаковыми уведомлениями
    
    window.showNotification = function(title, message, type = 'info') {
        // Создаем ключ для дедупликации
        const notificationKey = `${title}:${message}:${type}`;
        const now = Date.now();
        const lastShown = notificationCache.get(notificationKey);
        
        // Если такое же уведомление показывалось недавно, пропускаем
        if (lastShown && (now - lastShown) < NOTIFICATION_DEDUP_INTERVAL) {
            console.log('Пропускаем дубликат уведомления:', notificationKey);
            return;
        }
        
        // Обновляем время последнего показа
        notificationCache.set(notificationKey, now);
        
        // Очищаем старые записи (старше 1 минуты)
        if (notificationCache.size > 100) {
            for (const [key, time] of notificationCache.entries()) {
                if (now - time > 60000) {
                    notificationCache.delete(key);
                }
            }
        }
        
        // Проверяем, есть ли уже такое же уведомление на экране
        const container = document.getElementById('notificationContainer');
        if (container) {
            const existingNotifications = container.querySelectorAll('.notification-toast');
            for (const existing of existingNotifications) {
                const existingTitle = existing.querySelector('strong')?.textContent;
                const existingMessage = existing.querySelector('p')?.textContent;
                if (existingTitle === title && existingMessage === message) {
                    console.log('Такое же уведомление уже отображается, пропускаем');
                    return;
                }
            }
        }
        
        // Создать элемент уведомления
        const toast = document.createElement('div');
        toast.className = `notification-toast notification-${type}`;
    
        // Красивые иконки для разных типов (SVG)
        const iconSvg = {
            'success': `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.1"/>
                <path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>`,
            'error': `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.1"/>
                <path d="M15 9l-6 6M9 9l6 6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>`,
            'warning': `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.1"/>
                <path d="M12 8v4M12 16h.01" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>`,
            'info': `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.1"/>
                <path d="M12 16v-4M12 8h.01" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>`
        };
        
        // Современные цвета с градиентами
        const colors = {
            'success': {
                primary: '#10b981',
                light: '#d1fae5',
                gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
            },
            'error': {
                primary: '#ef4444',
                light: '#fee2e2',
                gradient: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
            },
            'warning': {
                primary: '#f59e0b',
                light: '#fef3c7',
                gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
            },
            'info': {
                primary: '#3b82f6',
                light: '#dbeafe',
                gradient: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
            }
        };
        
        const colorScheme = colors[type] || colors.info;
        const icon = iconSvg[type] || iconSvg.info;
        
        toast.style.cssText = `
            background: var(--bg-primary);
            border: none;
            border-radius: 16px;
            padding: 0;
            margin-bottom: 0.75rem;
            display: flex;
            align-items: stretch;
            min-width: 320px;
            max-width: 420px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15), 0 4px 10px rgba(0, 0, 0, 0.1);
            overflow: hidden;
            position: relative;
            animation: slideInRight 0.4s cubic-bezier(0.16, 1, 0.3, 1);
            transition: transform 0.2s ease, box-shadow 0.2s ease;
        `;
        
        toast.onmouseenter = function() {
            this.style.transform = 'translateX(-4px)';
            this.style.boxShadow = '0 12px 30px rgba(0, 0, 0, 0.2), 0 6px 15px rgba(0, 0, 0, 0.15)';
        };
        
        toast.onmouseleave = function() {
            this.style.transform = 'translateX(0)';
            this.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.15), 0 4px 10px rgba(0, 0, 0, 0.1)';
        };
        
        toast.innerHTML = `
            <div style="
                width: 4px;
                background: ${colorScheme.gradient};
                flex-shrink: 0;
            "></div>
            <div style="
                flex: 1;
                padding: 1.25rem 1.5rem;
                display: flex;
                align-items: start;
                gap: 1rem;
                position: relative;
            ">
                <div style="
                    width: 48px;
                    height: 48px;
                    border-radius: 12px;
                    background: ${colorScheme.light};
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                    color: ${colorScheme.primary};
                ">
                    ${icon}
                </div>
                <div style="flex: 1; min-width: 0;">
                    <strong style="
                        display: block;
                        color: var(--text-primary);
                        margin-bottom: 0.5rem;
                        font-size: 1rem;
                        font-weight: 600;
                        line-height: 1.4;
                    ">${title}</strong>
                    <p style="
                        margin: 0;
                        color: var(--text-secondary);
                        font-size: 0.9rem;
                        line-height: 1.5;
                    ">${message}</p>
                </div>
                <button onclick="this.closest('.notification-toast').remove()" style="
                    background: none;
                    border: none;
                    color: var(--text-secondary);
                    font-size: 1.5rem;
                    cursor: pointer;
                    padding: 0.25rem;
                    line-height: 1;
                    flex-shrink: 0;
                    width: 28px;
                    height: 28px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 6px;
                    transition: all 0.2s ease;
                    opacity: 0.6;
                " onmouseenter="this.style.background='var(--bg-secondary)'; this.style.opacity='1';" onmouseleave="this.style.background='none'; this.style.opacity='0.6';">
                    ×
                </button>
            </div>
        `;
        
        // Добавить стили анимации, если их еще нет
        if (!document.getElementById('notificationStyles')) {
            const style = document.createElement('style');
            style.id = 'notificationStyles';
            style.textContent = `
                @keyframes slideInRight {
                    from {
                        transform: translateX(120%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                @keyframes slideOutRight {
                    from {
                        transform: translateX(0);
                        opacity: 1;
                    }
                    to {
                        transform: translateX(120%);
                        opacity: 0;
                    }
                }
                .notification-toast {
                    backdrop-filter: blur(10px);
                }
                @media (prefers-color-scheme: dark) {
                    .notification-toast {
                        background: rgba(15, 15, 30, 0.95) !important;
                        backdrop-filter: blur(20px);
                    }
                }
            `;
            document.head.appendChild(style);
        }
        
        // Добавить в контейнер уведомлений
        let container = document.getElementById('notificationContainer');
        if (!container) {
            container = document.createElement('div');
            container.id = 'notificationContainer';
            container.className = 'notification-container';
            container.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 10000;
                display: flex;
                flex-direction: column;
                gap: 0.75rem;
                pointer-events: none;
            `;
            // Разрешаем клики на уведомления
            container.addEventListener('click', (e) => {
                if (e.target.closest('.notification-toast')) {
                    e.stopPropagation();
                }
            });
            document.body.appendChild(container);
        }
        
        // Разрешаем клики на уведомление
        toast.style.pointerEvents = 'auto';
        container.appendChild(toast);
        
        // Автоматически удалить через 5 секунд (4 секунды для ошибок)
        const timeout = type === 'error' ? 4000 : 5000;
        setTimeout(() => {
            if (toast.parentElement) {
                toast.style.animation = 'slideOutRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards';
                setTimeout(() => {
                    toast.remove();
                    // Удаляем из кэша после удаления уведомления
                    notificationCache.delete(notificationKey);
                }, 300);
            }
        }, timeout);
    };
})();

function displayNotifications(userId) {
    const container = document.getElementById('notificationsList');
    if (!container) return;
    
    const notifications = getNotifications(userId);
    container.innerHTML = '';
    
    if (notifications.length === 0) {
        container.innerHTML = '<p>У вас нет уведомлений</p>';
        return;
    }
    
    notifications.forEach(notification => {
        const notificationEl = document.createElement('div');
        notificationEl.className = `notification-item ${notification.read ? '' : 'unread'}`;
        notificationEl.onclick = () => {
            markAsRead(notification.id);
            notificationEl.classList.remove('unread');
        };
        
        const icon = {
            'booking_request': '●',
            'booking_confirmed': '●',
            'booking_cancelled': '●',
            'booking_rejected': '●'
        }[notification.type] || '●';
        
        const iconColor = {
            'booking_request': '#f59e0b',
            'booking_confirmed': '#10b981',
            'booking_cancelled': '#ef4444',
            'booking_rejected': '#ef4444'
        }[notification.type] || '#6c757d';
        
        notificationEl.innerHTML = `
            <div class="notification-icon" style="color: ${iconColor}; font-size: 0.75rem; width: 8px; height: 8px; border-radius: 50%; background-color: ${iconColor}; flex-shrink: 0; margin-top: 0.5rem;"></div>
            <div class="notification-text">
                <strong>${notification.title}</strong>
                <p>${notification.message}</p>
                <small style="color: var(--text-secondary);">${new Date(notification.timestamp).toLocaleString('ru-RU')}</small>
            </div>
            ${!notification.read ? '<div class="notification-dot" style="width: 8px; height: 8px; background-color: var(--primary-color); border-radius: 50%; flex-shrink: 0; margin-top: 0.5rem;"></div>' : ''}
        `;
        
        container.appendChild(notificationEl);
    });
}
