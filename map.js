// Функции для работы с картами (Яндекс.Карты)

let listingsMap = null;
let detailMap = null;
let coordinatePickerMap = null;

// Проверка наличия Яндекс.Карт
function isYandexMapsLoaded() {
    return typeof ymaps !== 'undefined';
}

// Ожидание загрузки Яндекс.Карт
function waitForYandexMaps(callback) {
    if (isYandexMapsLoaded()) {
        ymaps.ready(callback);
    } else {
        // Проверяем каждые 100мс
        const checkInterval = setInterval(() => {
            if (isYandexMapsLoaded()) {
                clearInterval(checkInterval);
                ymaps.ready(callback);
            }
        }, 100);
        
        // Таймаут через 10 секунд
        setTimeout(() => {
            clearInterval(checkInterval);
            console.error('Яндекс.Карты не загрузились');
        }, 10000);
    }
}

// Инициализация карты для списка квартир
function initListingsMap(listings) {
    const mapContainer = document.getElementById('listingsMap');
    if (!mapContainer) return;
    
    waitForYandexMaps(function() {
        try {
            // Удалить предыдущую карту, если она существует
            if (listingsMap) {
                listingsMap.destroy();
            }
            
            // Создать новую карту
            listingsMap = new ymaps.Map('listingsMap', {
                center: [53.9, 27.55], // Центр Беларуси
                zoom: 7,
                controls: ['zoomControl', 'typeSelector', 'fullscreenControl']
            });
            
            // Массив для границ карты
            const coordinates = [];
            
            // Добавить маркеры для каждой квартиры
            listings.forEach(listing => {
                try {
                    if (listing.latitude && listing.longitude) {
                        const lat = parseFloat(listing.latitude);
                        const lon = parseFloat(listing.longitude);
                        
                        if (isNaN(lat) || isNaN(lon)) return;
                        
                        coordinates.push([lat, lon]);
                        
                        // Создаем контент балуна
                        const price = listing.price || 0;
                        const rating = listing.rating ? `⭐ ${listing.rating.toFixed(1)}` : 'Нет оценок';
                        const coverImage = Array.isArray(listing.gallery) && listing.gallery.length > 0
                            ? listing.gallery[0]
                            : listing.image;
                        
                        const balloonContent = `
                            <div style="min-width: 250px; max-width: 300px; padding: 10px;">
                                ${coverImage ? `<img src="${coverImage}" loading="lazy" style="width: 100%; height: 150px; object-fit: cover; border-radius: 8px; margin-bottom: 10px;" alt="${listing.title}">` : ''}
                                <h4 style="margin: 0 0 10px 0; color: var(--primary-color); font-size: 16px; font-weight: 600;">${listing.title || 'Без названия'}</h4>
                                <p style="margin: 5px 0; color: var(--text-secondary); font-size: 14px;"><strong>Цена:</strong> ${price} BYN/сутки</p>
                                <p style="margin: 5px 0; color: var(--text-secondary); font-size: 14px;"><strong>Рейтинг:</strong> ${rating}</p>
                                <p style="margin: 5px 0; color: var(--text-secondary); font-size: 14px;"><strong>Адрес:</strong> ${listing.city || ''}, ${listing.address || ''}</p>
                                ${listing.rooms ? `<p style="margin: 5px 0; color: var(--text-secondary); font-size: 14px;"><strong>Комнат:</strong> ${listing.rooms}</p>` : ''}
                                <a href="listing-detail.html?id=${listing.id}" style="display: inline-block; margin-top: 10px; padding: 8px 16px; background: var(--primary-color); color: white; text-decoration: none; border-radius: 6px; font-size: 14px; font-weight: 500;">Подробнее</a>
                            </div>
                        `;
                        
                        // Создаем кастомную иконку с ценой используя HTML layout
                        const iconLayout = ymaps.templateLayoutFactory.createClass(
                            '<div style="background: #1a1a2e; color: white; padding: 8px 12px; border-radius: 20px; font-weight: 600; font-size: 14px; white-space: nowrap; box-shadow: 0 2px 4px rgba(0,0,0,0.3); text-align: center; cursor: pointer;">$[properties.iconContent]</div>'
                        );
                        
                        const placemark = new ymaps.Placemark([lat, lon], {
                            balloonContent: balloonContent,
                            hintContent: listing.title || 'Квартира',
                            iconContent: price + ' BYN'
                        }, {
                            iconLayout: iconLayout,
                            iconShape: {
                                type: 'Rectangle',
                                coordinates: [[0, 0], [100, 30]]
                            }
                        });
                        
                        listingsMap.geoObjects.add(placemark);
                    }
                } catch (error) {
                    console.error('Ошибка добавления маркера для объявления:', listing.id, error);
                }
            });
            
            // Если есть квартиры с координатами, подогнать карту под них
            if (coordinates.length > 0) {
                try {
                    listingsMap.setBounds(listingsMap.geoObjects.getBounds(), {
                        checkZoomRange: true,
                        duration: 300
                    });
                } catch (error) {
                    console.error('Ошибка подгонки карты:', error);
                }
            }
        } catch (error) {
            console.error('Ошибка инициализации карты:', error);
            const mapContainer = document.getElementById('listingsMap');
            if (mapContainer) {
                mapContainer.innerHTML = '<p style="padding: 20px; text-align: center; color: var(--text-secondary);">Ошибка загрузки карты</p>';
            }
        }
    });
}

// Инициализация карты для детальной страницы квартиры
function initDetailMap(listing) {
    const mapContainer = document.getElementById('detailMap');
    if (!mapContainer || !listing) return;
    
    if (!listing.latitude || !listing.longitude) {
        mapContainer.innerHTML = '<p style="padding: 20px; text-align: center; color: #666;">Координаты не указаны</p>';
        return;
    }
    
    waitForYandexMaps(function() {
        try {
            // Удалить предыдущую карту, если она существует
            if (detailMap) {
                detailMap.destroy();
            }
            
            const lat = parseFloat(listing.latitude);
            const lon = parseFloat(listing.longitude);
            
            // Создать новую карту
            detailMap = new ymaps.Map('detailMap', {
                center: [lat, lon],
                zoom: 15,
                controls: ['zoomControl', 'typeSelector', 'fullscreenControl']
            });
            
            // Создаем контент балуна
            const balloonContent = `
                <div style="min-width: 200px; padding: 10px;">
                    <h4 style="margin: 0 0 10px 0;">${listing.title}</h4>
                    <p style="margin: 5px 0;"><strong>Адрес:</strong> ${listing.city}, ${listing.address}</p>
                    <p style="margin: 5px 0;"><strong>Цена:</strong> ${listing.price} BYN/сутки</p>
                </div>
            `;
            
            // Добавить маркер для квартиры
            const placemark = new ymaps.Placemark([lat, lon], {
                balloonContent: balloonContent,
                hintContent: listing.title
            });
            
            detailMap.geoObjects.add(placemark);
            placemark.balloon.open();
        } catch (error) {
            console.error('Ошибка инициализации детальной карты:', error);
            mapContainer.innerHTML = '<p style="padding: 20px; text-align: center; color: #666;">Ошибка загрузки карты</p>';
        }
    });
}

// Получить координаты по адресу (геокодирование через Яндекс.Геокодер)
async function geocodeAddress(address, city) {
    if (!isYandexMapsLoaded()) {
        console.warn('Яндекс.Карты не загружены');
        return null;
    }
    
    return new Promise((resolve) => {
        ymaps.ready(function() {
            const query = `${city}, ${address}`;
            
            ymaps.geocode(query, {
                results: 1
            }).then(function(res) {
                const firstGeoObject = res.geoObjects.get(0);
                
                if (firstGeoObject) {
                    const coords = firstGeoObject.geometry.getCoordinates();
                    // Яндекс карты используют [широта, долгота]
                    resolve({
                        latitude: coords[0], // широта
                        longitude: coords[1] // долгота
                    });
                } else {
                    resolve(null);
                }
            }).catch(function(error) {
                console.error('Ошибка геокодирования:', error);
                resolve(null);
            });
        });
    });
}

// Инициализация карты выбора координат при создании/редактировании объявления
function initCoordinatePickerMap() {
    const mapContainer = document.getElementById('coordinatePickerMap');
    if (!mapContainer) return null;
    
    waitForYandexMaps(function() {
        try {
            // Удалить предыдущую карту, если она существует
            if (coordinatePickerMap) {
                coordinatePickerMap.destroy();
            }
            
            coordinatePickerMap = new ymaps.Map('coordinatePickerMap', {
                center: [53.9, 27.55], // Центр Беларуси
                zoom: 10,
                controls: ['zoomControl', 'typeSelector', 'fullscreenControl']
            });
            
            let placemark = null;
            
            // Обработчик клика по карте
            coordinatePickerMap.events.add('click', function(e) {
                const coords = e.get('coords');
                const lat = coords[0];
                const lon = coords[1];
                
                // Обновить поля координат
                const latInput = document.getElementById('latitude');
                const lonInput = document.getElementById('longitude');
                if (latInput) latInput.value = lat.toFixed(6);
                if (lonInput) lonInput.value = lon.toFixed(6);
                
                // Обновить или создать маркер
                if (placemark) {
                    placemark.geometry.setCoordinates([lat, lon]);
                } else {
                    placemark = new ymaps.Placemark([lat, lon], {
                        hintContent: 'Выбранная точка'
                    });
                    coordinatePickerMap.geoObjects.add(placemark);
                }
            });
            
            // Кнопка "Найти по адресу"
            const geocodeButton = document.getElementById('geocodeButton');
            if (geocodeButton) {
                geocodeButton.addEventListener('click', async function() {
                    const address = document.getElementById('address')?.value;
                    const city = document.getElementById('city')?.value;
                    
                    if (!address || !city) {
                        alert('Введите адрес и город');
                        return;
                    }
                    
                    const coords = await geocodeAddress(address, city);
                    if (coords) {
                        const latInput = document.getElementById('latitude');
                        const lonInput = document.getElementById('longitude');
                        if (latInput) latInput.value = coords.latitude.toFixed(6);
                        if (lonInput) lonInput.value = coords.longitude.toFixed(6);
                        
                        coordinatePickerMap.setCenter([coords.latitude, coords.longitude], 15);
                        
                        if (placemark) {
                            placemark.geometry.setCoordinates([coords.latitude, coords.longitude]);
                        } else {
                            placemark = new ymaps.Placemark([coords.latitude, coords.longitude], {
                                hintContent: 'Найденная точка'
                            });
                            coordinatePickerMap.geoObjects.add(placemark);
                        }
                    } else {
                        alert('Не удалось найти координаты для этого адреса');
                    }
                });
            }
            
            // Если координаты уже есть, показать их на карте
            setTimeout(() => {
                const latInput = document.getElementById('latitude');
                const lonInput = document.getElementById('longitude');
                if (latInput && lonInput && latInput.value && lonInput.value) {
                    const lat = parseFloat(latInput.value);
                    const lon = parseFloat(lonInput.value);
                    if (!isNaN(lat) && !isNaN(lon)) {
                        coordinatePickerMap.setCenter([lat, lon], 15);
                        placemark = new ymaps.Placemark([lat, lon], {
                            hintContent: 'Текущее местоположение'
                        });
                        coordinatePickerMap.geoObjects.add(placemark);
                    }
                }
            }, 100);
        } catch (error) {
            console.error('Ошибка инициализации карты выбора координат:', error);
        }
    });
    
    return coordinatePickerMap;
}
