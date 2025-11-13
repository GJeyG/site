// ========== СИСТЕМА ИДЕНТИФИКАЦИИ ГОСТЕЙ ==========

// Загрузить документ для верификации
async function uploadIdentityDocument(file, type = 'passport') {
    try {
        // Валидация файла
        const maxSize = 10 * 1024 * 1024; // 10MB
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
        
        if (!file) {
            return { success: false, message: 'Файл не выбран' };
        }
        
        if (!allowedTypes.includes(file.type)) {
            return { success: false, message: 'Разрешены только изображения (JPG, PNG) или PDF' };
        }
        
        if (file.size > maxSize) {
            return { success: false, message: 'Размер файла не должен превышать 10MB' };
        }
        
        // Конвертация в base64 (в продакшене это должно быть на сервере)
        const base64 = await fileToBase64(file);
        
        // Сохраняем в localStorage (в продакшене это должно быть на сервере)
        const user = getCurrentUser();
        if (!user) {
            return { success: false, message: 'Пользователь не авторизован' };
        }
        
        const verifications = JSON.parse(localStorage.getItem('identityVerifications') || '[]');
        const verificationId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
        
        verifications.push({
            id: verificationId,
            userId: user.id,
            type: type, // 'passport', 'id', 'driver_license'
            document: base64,
            filename: file.name,
            status: 'pending', // 'pending', 'approved', 'rejected'
            uploadedAt: new Date().toISOString(),
            verifiedAt: null
        });
        
        localStorage.setItem('identityVerifications', JSON.stringify(verifications));
        
        return { success: true, id: verificationId, message: 'Документ загружен и отправлен на проверку' };
    } catch (error) {
        console.error('Ошибка загрузки документа:', error);
        return { success: false, message: 'Ошибка при загрузке документа' };
    }
}

// Загрузить селфи для верификации
async function uploadSelfie(file) {
    try {
        const validation = validateImageFile(file);
        if (!validation.valid) {
            return { success: false, message: validation.message };
        }
        
        const base64 = await fileToBase64(file);
        
        const user = getCurrentUser();
        if (!user) {
            return { success: false, message: 'Пользователь не авторизован' };
        }
        
        const verifications = JSON.parse(localStorage.getItem('identityVerifications') || '[]');
        const verificationId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
        
        verifications.push({
            id: verificationId,
            userId: user.id,
            type: 'selfie',
            document: base64,
            filename: file.name,
            status: 'pending',
            uploadedAt: new Date().toISOString(),
            verifiedAt: null
        });
        
        localStorage.setItem('identityVerifications', JSON.stringify(verifications));
        
        return { success: true, id: verificationId, message: 'Селфи загружено и отправлено на проверку' };
    } catch (error) {
        console.error('Ошибка загрузки селфи:', error);
        return { success: false, message: 'Ошибка при загрузке селфи' };
    }
}

// Получить статус верификации пользователя
function getUserVerificationStatus(userId) {
    try {
        const verifications = JSON.parse(localStorage.getItem('identityVerifications') || '[]');
        const userVerifications = verifications.filter(v => v.userId === userId);
        
        if (userVerifications.length === 0) {
            return { verified: false, status: 'not_uploaded', message: 'Документы не загружены' };
        }
        
        const approved = userVerifications.filter(v => v.status === 'approved');
        const pending = userVerifications.filter(v => v.status === 'pending');
        const rejected = userVerifications.filter(v => v.status === 'rejected');
        
        if (approved.length > 0) {
            return { verified: true, status: 'approved', message: 'Верификация пройдена' };
        } else if (pending.length > 0) {
            return { verified: false, status: 'pending', message: 'Документы на проверке' };
        } else if (rejected.length > 0) {
            return { verified: false, status: 'rejected', message: 'Верификация отклонена' };
        }
        
        return { verified: false, status: 'unknown', message: 'Статус неизвестен' };
    } catch (error) {
        console.error('Ошибка получения статуса верификации:', error);
        return { verified: false, status: 'error', message: 'Ошибка проверки статуса' };
    }
}

// Проверить, требуется ли верификация для бронирования
function isVerificationRequiredForBooking(listingId) {
    try {
        const listing = getListingById(listingId);
        if (!listing) return false;
        
        // Верификация может требоваться для дорогих объявлений или по настройкам владельца
        // В демо-версии требуем верификацию для объявлений дороже 100 BYN/сутки
        return listing.price > 100;
    } catch (error) {
        console.error('Ошибка проверки требования верификации:', error);
        return false;
    }
}

