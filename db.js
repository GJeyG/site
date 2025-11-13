// IndexedDB - более мощная база данных для браузера
let db = null;

const DB_NAME = 'RentalDB';
const DB_VERSION = 1;

// Инициализация базы данных
function initDB() {
    return new Promise((resolve, reject) => {
        // Если БД уже открыта, вернуть её
        if (db) {
            resolve(db);
            return;
        }
        
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => {
            console.error('Ошибка открытия базы данных:', request.error);
            reject(request.error);
        };

        request.onsuccess = () => {
            db = request.result;
            console.log('База данных успешно открыта');
            resolve(db);
        };

        request.onupgradeneeded = (event) => {
            const db = event.target.result;

            // Хранилище пользователей
            if (!db.objectStoreNames.contains('users')) {
                const userStore = db.createObjectStore('users', { keyPath: 'id' });
                userStore.createIndex('email', 'email', { unique: true });
            }

            // Хранилище объявлений
            if (!db.objectStoreNames.contains('listings')) {
                const listingStore = db.createObjectStore('listings', { keyPath: 'id' });
                listingStore.createIndex('ownerId', 'ownerId', { unique: false });
                listingStore.createIndex('city', 'city', { unique: false });
            }

            // Хранилище бронирований
            if (!db.objectStoreNames.contains('bookings')) {
                const bookingStore = db.createObjectStore('bookings', { keyPath: 'id' });
                bookingStore.createIndex('userId', 'userId', { unique: false });
                bookingStore.createIndex('listingId', 'listingId', { unique: false });
                bookingStore.createIndex('status', 'status', { unique: false });
            }

            // Хранилище сообщений
            if (!db.objectStoreNames.contains('messages')) {
                const messageStore = db.createObjectStore('messages', { keyPath: 'id' });
                messageStore.createIndex('fromId', 'fromId', { unique: false });
                messageStore.createIndex('toId', 'toId', { unique: false });
                messageStore.createIndex('timestamp', 'timestamp', { unique: false });
            }

            // Хранилище уведомлений
            if (!db.objectStoreNames.contains('notifications')) {
                const notificationStore = db.createObjectStore('notifications', { keyPath: 'id' });
                notificationStore.createIndex('userId', 'userId', { unique: false });
                notificationStore.createIndex('read', 'read', { unique: false });
                notificationStore.createIndex('timestamp', 'timestamp', { unique: false });
            }

            // Хранилище избранного
            if (!db.objectStoreNames.contains('favorites')) {
                const favoriteStore = db.createObjectStore('favorites', { keyPath: 'id' });
                favoriteStore.createIndex('userId', 'userId', { unique: false });
                favoriteStore.createIndex('listingId', 'listingId', { unique: false });
                favoriteStore.createIndex('userId_listingId', ['userId', 'listingId'], { unique: true });
            }
        };
    });
}

// Получить все записи из хранилища
function getAll(storeName) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.getAll();

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// Получить запись по ID
function getById(storeName, id) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.get(id);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// Добавить запись
function add(storeName, data) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.add(data);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// Обновить запись
function update(storeName, data) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.put(data);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// Удалить запись
function remove(storeName, id) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.delete(id);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// Поиск по индексу
function getByIndex(storeName, indexName, value) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        const index = store.index(indexName);
        const request = index.getAll(value);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// Поиск по диапазону
function getByIndexRange(storeName, indexName, range) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        const index = store.index(indexName);
        const request = index.getAll(range);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// Миграция данных из localStorage в IndexedDB
async function migrateFromLocalStorage() {
    try {
        // Миграция пользователей
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        for (const user of users) {
            try {
                await add('users', user);
            } catch (e) {
                // Пользователь уже существует
            }
        }

        // Миграция объявлений
        const listings = JSON.parse(localStorage.getItem('listings') || '[]');
        for (const listing of listings) {
            try {
                await add('listings', listing);
            } catch (e) {
                // Объявление уже существует
            }
        }

        // Миграция бронирований
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        for (const booking of bookings) {
            try {
                await add('bookings', booking);
            } catch (e) {
                // Бронирование уже существует
            }
        }

        // Миграция сообщений
        const messages = JSON.parse(localStorage.getItem('messages') || '[]');
        for (const message of messages) {
            try {
                await add('messages', message);
            } catch (e) {
                // Сообщение уже существует
            }
        }

        console.log('Миграция данных завершена');
    } catch (error) {
        console.error('Ошибка миграции:', error);
    }
}

// Инициализация при загрузке
if (typeof window !== 'undefined') {
    // Инициализация БД происходит в app.js через initApp()
    // Здесь только миграция данных после инициализации
    window.addEventListener('DOMContentLoaded', async () => {
        try {
            if (!db) {
                await initDB();
            }
            await migrateFromLocalStorage();
        } catch (error) {
            console.error('Ошибка миграции данных:', error);
        }
    });
}

