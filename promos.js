// promos.js — управление промокодами (localStorage)
// Формат промо: { code: string, discountPercent: number (1-100), expiresAt: ISO string, createdAt }

const PROMOS_KEY = 'promos';

function getPromos() {
	try {
		const raw = localStorage.getItem(PROMOS_KEY);
		return raw ? JSON.parse(raw) : [];
	} catch (e) {
		console.error('Ошибка чтения промокодов:', e);
		return [];
	}
}

function savePromos(list) {
	try {
		localStorage.setItem(PROMOS_KEY, JSON.stringify(list || []));
		return true;
	} catch (e) {
		console.error('Ошибка сохранения промокодов:', e);
		return false;
	}
}

// Создание промокода
function createPromo(code, discountPercent, expiresAt) {
	try {
		if (!code || typeof code !== 'string') {
			return { success: false, message: 'Некорректный код' };
		}
		const percent = Number(discountPercent);
		if (!(percent > 0 && percent <= 100)) {
			return { success: false, message: 'Скидка должна быть от 1% до 100%' };
		}
		const expires = new Date(expiresAt);
		if (isNaN(expires.getTime())) {
			return { success: false, message: 'Некорректная дата окончания' };
		}
		const promos = getPromos();
		if (promos.find(p => p.code.toLowerCase() === code.toLowerCase())) {
			return { success: false, message: 'Такой промокод уже существует' };
		}
		const item = {
			code: code.trim(),
			discountPercent: percent,
			expiresAt: expires.toISOString(),
			createdAt: new Date().toISOString()
		};
		promos.push(item);
		savePromos(promos);
		return { success: true, message: 'Промокод создан', promo: item };
	} catch (e) {
		console.error('Ошибка создания промокода:', e);
		return { success: false, message: 'Ошибка создания промокода' };
	}
}

// Проверка валидности промокода
function validatePromo(code) {
	try {
		if (!code) return { valid: false, message: 'Укажите промокод' };
		const promos = getPromos();
		const promo = promos.find(p => p.code.toLowerCase() === String(code).toLowerCase());
		if (!promo) return { valid: false, message: 'Промокод не найден' };
		const now = new Date();
		if (new Date(promo.expiresAt) < now) {
			return { valid: false, message: 'Срок действия промокода истек' };
		}
		return { valid: true, message: 'Промокод применен', promo };
	} catch (e) {
		console.error('Ошибка проверки промокода:', e);
		return { valid: false, message: 'Ошибка проверки промокода' };
	}
}

// Применить скидку к сумме
function applyPromoToAmount(amount, code) {
	try {
		const validation = validatePromo(code);
		if (!validation.valid) {
			return { success: false, message: validation.message, total: amount, discount: 0 };
		}
		const { discountPercent } = validation.promo;
		const discount = Math.round((amount * discountPercent) / 100);
		const total = Math.max(0, Math.round(amount - discount));
		return { success: true, total, discount, percent: discountPercent };
	} catch (e) {
		console.error('Ошибка применения промокода:', e);
		return { success: false, message: 'Ошибка применения промокода', total: amount, discount: 0 };
	}
}

// Экспорт в window для совместимости со старыми страницами
if (typeof window !== 'undefined') {
	window.createPromo = createPromo;
	window.validatePromo = validatePromo;
	window.applyPromoToAmount = applyPromoToAmount;
}


