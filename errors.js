// errors.js — перехват и логирование ошибок UI
(function () {
	try {
		// Хранилище для отслеживания показанных ошибок (дедупликация)
		const shownErrors = new Map();
		const ERROR_DEDUP_INTERVAL = 10000; // 10 секунд между одинаковыми ошибками
		
		// Функция для проверки, является ли ошибка "известной" и её можно игнорировать
		function isKnownError(message, filename) {
			if (!message && !filename) return true;
			
			const errorText = (message || '') + (filename || '');
			
			// Известные ошибки, которые не нужно показывать пользователю
			const knownErrors = [
				'via.placeholder.com',
				'Service Worker',
				'file://',
				'Failed to register a ServiceWorker',
				'protocol of the current origin',
				'ERR_NAME_NOT_RESOLVED',
				'net::ERR_',
				'ResizeObserver',
				'Non-Error promise rejection',
				'Script error',
				'NetworkError',
				'Failed to fetch',
				'Loading chunk',
				'ChunkLoadError',
				'Loading CSS',
				'favicon.ico',
				'404 (Not Found)',
				'robots.txt',
				'sitemap.xml'
			];
			
			// Проверяем, содержит ли ошибка известные паттерны
			for (const knownError of knownErrors) {
				if (errorText.includes(knownError)) {
					return true;
				}
			}
			
			// Игнорируем ошибки из внешних скриптов (CORS)
			if (message === 'Script error.' || message === 'Script error') {
				return true;
			}
			
			return false;
		}
		
		// Функция для проверки, нужно ли показывать ошибку (дедупликация)
		function shouldShowError(message, title) {
			const errorKey = `${title}:${message}`;
			const now = Date.now();
			const lastShown = shownErrors.get(errorKey);
			
			// Если ошибка уже показывалась недавно, пропускаем
			if (lastShown && (now - lastShown) < ERROR_DEDUP_INTERVAL) {
				return false;
			}
			
			// Обновляем время последнего показа
			shownErrors.set(errorKey, now);
			
			// Очищаем старые записи (старше 1 минуты)
			if (shownErrors.size > 50) {
				for (const [key, time] of shownErrors.entries()) {
					if (now - time > 60000) {
						shownErrors.delete(key);
					}
				}
			}
			
			return true;
		}
		
		// Сетевые события
		let offlineNotificationShown = false;
		window.addEventListener('offline', function () {
			if (!offlineNotificationShown && typeof showNotification === 'function') {
				offlineNotificationShown = true;
				showNotification('Офлайн', 'Похоже, что соединение потеряно. Некоторые функции могут быть недоступны.', 'warning');
			}
		});
		window.addEventListener('online', function () {
			if (offlineNotificationShown && typeof showNotification === 'function') {
				offlineNotificationShown = false;
				showNotification('Онлайн', 'Соединение восстановлено.', 'success');
			}
		});

		window.addEventListener('error', function (event) {
			try {
				const { message, filename, lineno, colno, error } = event;
				
				// Проверяем, является ли ошибка известной
				if (isKnownError(message, filename)) {
					console.warn('Известная ошибка (не показываем пользователю):', { message, filename });
					return; // Не показываем известные ошибки
				}
				
				const payload = {
					type: 'error',
					message,
					filename,
					lineno,
					colno,
					error: error ? (error.message || String(error)) : null,
					userAgent: navigator.userAgent,
					timestamp: new Date().toISOString()
				};
				
				// Логируем ошибку
				const logs = JSON.parse(localStorage.getItem('errorLogs') || '[]');
				logs.push(payload);
				localStorage.setItem('errorLogs', JSON.stringify(logs.slice(-100)));
				
				// Показываем уведомление только если ошибка не была показана недавно
				if (typeof showNotification === 'function') {
					const errorTitle = 'Ошибка приложения';
					const errorMessage = 'Произошла непредвиденная ошибка. Попробуйте обновить страницу.';
					
					if (shouldShowError(errorMessage, errorTitle)) {
						showNotification(errorTitle, errorMessage, 'error');
					}
				}
			} catch (e) {
				console.warn('Ошибка логирования ошибки:', e);
			}
		});
		
		window.addEventListener('unhandledrejection', function (event) {
			try {
				const reason = event.reason ? (event.reason.message || String(event.reason)) : 'unknown';
				
				// Проверяем, является ли ошибка известной
				if (isKnownError(reason, '')) {
					console.warn('Известная ошибка promise (не показываем пользователю):', reason);
					return; // Не показываем известные ошибки
				}
				
				const payload = {
					type: 'unhandledrejection',
					reason: reason,
					userAgent: navigator.userAgent,
					timestamp: new Date().toISOString()
				};
				
				// Логируем ошибку
				const logs = JSON.parse(localStorage.getItem('errorLogs') || '[]');
				logs.push(payload);
				localStorage.setItem('errorLogs', JSON.stringify(logs.slice(-100)));
				
				// Показываем уведомление только если ошибка не была показана недавно
				if (typeof showNotification === 'function') {
					const errorTitle = 'Ошибка приложения';
					const errorMessage = 'Произошла ошибка при выполнении операции.';
					
					if (shouldShowError(errorMessage, errorTitle)) {
						showNotification(errorTitle, errorMessage, 'error');
					}
				}
			} catch (e) {
				console.warn('Ошибка логирования исключения:', e);
			}
		});
	} catch (e) {
		console.warn('Инициализация трекинга ошибок не удалась:', e);
	}
})();


