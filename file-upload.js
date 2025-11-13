// ========== ЗАГРУЗКА ФАЙЛОВ ==========

// Конвертация файла в base64
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        try {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        } catch (error) {
            reject(error);
        }
    });
}

// Валидация изображения
function validateImageFile(file) {
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = [
        'image/jpeg', 
        'image/jpg', 
        'image/png', 
        'image/webp',
        'image/gif',
        'image/bmp',
        'image/svg+xml',
        'image/heic',
        'image/heif',
        'image/avif'
    ];
    
    if (!file) {
        return { valid: false, message: 'Файл не выбран' };
    }
    
    // Проверяем по MIME типу
    if (!allowedTypes.includes(file.type)) {
        // Дополнительная проверка по расширению файла (на случай, если браузер не определяет MIME тип)
        const fileName = file.name.toLowerCase();
        const validExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp', '.svg', '.heic', '.heif', '.avif'];
        const hasValidExtension = validExtensions.some(ext => fileName.endsWith(ext));
        
        if (!hasValidExtension) {
            return { 
                valid: false, 
                message: 'Разрешены только изображения: JPG, PNG, WebP, GIF, BMP, SVG, HEIC, HEIF, AVIF' 
            };
        }
    }
    
    if (file.size > maxSize) {
        return { valid: false, message: 'Размер файла не должен превышать 10MB' };
    }
    
    return { valid: true, message: 'Файл валиден' };
}

// Загрузка изображения
async function uploadImage(file) {
    try {
        const validation = validateImageFile(file);
        if (!validation.valid) {
            return { success: false, message: validation.message };
        }
        
        // В реальном приложении здесь будет загрузка на сервер
        // Для демонстрации конвертируем в base64 и сохраняем в localStorage
        const base64 = await fileToBase64(file);
        
        // Сохраняем в localStorage (в продакшене это должно быть на сервере)
        const uploads = JSON.parse(localStorage.getItem('imageUploads') || '[]');
        const uploadId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
        uploads.push({
            id: uploadId,
            data: base64,
            filename: file.name,
            size: file.size,
            type: file.type,
            uploadedAt: new Date().toISOString()
        });
        localStorage.setItem('imageUploads', JSON.stringify(uploads));
        
        return { success: true, url: base64, id: uploadId };
    } catch (error) {
        console.error('Ошибка загрузки изображения:', error);
        return { success: false, message: 'Ошибка при загрузке изображения' };
    }
}

// Загрузка нескольких изображений
async function uploadMultipleImages(files) {
    try {
        const results = [];
        for (const file of files) {
            const result = await uploadImage(file);
            results.push(result);
        }
        return results;
    } catch (error) {
        console.error('Ошибка загрузки изображений:', error);
        return [];
    }
}

// Получить загруженное изображение по ID
function getUploadedImage(uploadId) {
    try {
        const uploads = JSON.parse(localStorage.getItem('imageUploads') || '[]');
        const upload = uploads.find(u => u.id === uploadId);
        return upload ? upload.data : null;
    } catch (error) {
        console.error('Ошибка получения изображения:', error);
        return null;
    }
}

// Предпросмотр изображения перед загрузкой
function previewImage(file, previewElementId) {
    try {
        const preview = document.getElementById(previewElementId);
        if (!preview) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            preview.src = e.target.result;
            preview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    } catch (error) {
        console.error('Ошибка предпросмотра изображения:', error);
    }
}

