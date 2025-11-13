// ========== СИСТЕМА ПЕРЕВОДОВ ==========

const translations = {
    ru: {
        // Общие
        'home': 'Главная',
        'apartments': 'Квартиры',
        'news': 'Новости',
        'personalCabinet': 'Личный кабинет',
        'addListing': 'Добавить объявление',
        'messages': 'Сообщения',
        'theme': 'Тема',
        'language': 'Язык',
        'support': 'Поддержка',
        'login': 'Войти',
        'register': 'Регистрация',
        'logout': 'Выйти',
        'save': 'Сохранить',
        'cancel': 'Отмена',
        'confirm': 'Подтвердить',
        'close': 'Закрыть',
        'back': 'Назад',
        'next': 'Далее',
        'previous': 'Назад',
        'loading': 'Загрузка...',
        'error': 'Ошибка',
        'success': 'Успех',
        'yes': 'Да',
        'no': 'Нет',
        'any': 'Любое',
        
        // Объявления
        'allApartments': 'Все квартиры',
        'popularApartments': 'Популярные квартиры',
        'search': 'Поиск',
        'searchPlaceholder': 'Поиск по адресу, району или названию...',
        'price': 'Цена',
        'priceFrom': 'От',
        'priceTo': 'До',
        'priceRange': 'Диапазон цены (BYN)',
        'rooms': 'Комнаты',
        'area': 'Площадь',
        'guests': 'Гости',
        'book': 'Забронировать',
        'view': 'Просмотр',
        'edit': 'Редактировать',
        'delete': 'Удалить',
        'city': 'Город',
        'address': 'Адрес',
        'description': 'Описание',
        'amenities': 'Удобства',
        'photos': 'Фотографии',
        'rating': 'Рейтинг',
        'reviews': 'Отзывы',
        'noListings': 'Объявления не найдены',
        
        // Фильтры
        'filters': 'Фильтры',
        'advancedFilters': 'Дополнительные фильтры',
        'resetFilters': 'Сбросить все фильтры',
        'district': 'Район',
        'selectDistrict': 'Выберите район',
        'metro': 'Станция метро',
        'selectMetro': 'Выберите станцию',
        'wifi': 'Wi-Fi',
        'parking': 'Парковка',
        'washingMachine': 'Стиральная машина',
        'airConditioning': 'Кондиционер',
        'balcony': 'Балкон',
        'elevator': 'Лифт',
        'smoking': 'Курение',
        'instantBooking': 'Мгновенное бронирование',
        'sortBy': 'Сортировка',
        'sortRelevance': 'По релевантности',
        'sortPriceAsc': 'Цена: по возрастанию',
        'sortPriceDesc': 'Цена: по убыванию',
        'sortRating': 'Рейтинг: сначала высокий',
        'sortDateNew': 'Дата добавления: новые',
        'sortDateOld': 'Дата добавления: старые',
        
        // Бронирование
        'booking': 'Бронирование',
        'checkIn': 'Дата заезда',
        'checkOut': 'Дата выезда',
        'nights': 'Ночей',
        'night': 'ночь',
        'nights2': 'ночи',
        'nights5': 'ночей',
        'totalPrice': 'Итого',
        'pricePerNight': 'Цена за ночь',
        'paymentMethod': 'Способ оплаты',
        'selectDates': 'Выберите даты для бронирования',
        'bookingSuccess': 'Бронирование успешно создано!',
        'bookingError': 'Ошибка при создании бронирования',
        'datesOccupied': 'Выбранные даты уже заняты',
        'selectDatesFirst': 'Пожалуйста, выберите даты',
        'calendar': 'Календарь',
        'availability': 'Доступность',
        'booked': 'Занято',
        'available': 'Доступно',
        'pastDate': 'Прошедшая дата',
        
        // Профиль
        'profile': 'Профиль',
        'profileInfo': 'Информация о профиле',
        'myListings': 'Мои объявления',
        'myBookings': 'Мои бронирования',
        'ownerBookings': 'Бронирования моих квартир',
        'favorites': 'Избранное',
        'notifications': 'Уведомления',
        'analytics': 'Аналитика',
        'bonuses': 'Бонусы',
        'settings': 'Настройки',
        'name': 'Имя',
        'email': 'Email',
        'phone': 'Телефон',
        'avatar': 'Аватар',
        'changePassword': 'Изменить пароль',
        
        // Поддержка
        'support247': 'Поддержка 24/7',
        'online': 'Онлайн',
        'sendMessage': 'Отправить сообщение',
        'typeMessage': 'Введите сообщение...',
        
        // Уведомления
        'newListing': 'Новое объявление',
        'priceChanged': 'Изменение цены',
        'bookingConfirmed': 'Бронирование подтверждено',
        'bookingCancelled': 'Бронирование отменено',
        'newMessage': 'Новое сообщение',
        'languageChanged': 'Язык изменен',
        
        // Формы
        'required': 'Обязательное поле',
        'invalidEmail': 'Неверный email',
        'invalidPhone': 'Неверный номер телефона',
        'passwordTooShort': 'Пароль слишком короткий',
        'passwordsNotMatch': 'Пароли не совпадают',
        'fillAllFields': 'Пожалуйста, заполните все обязательные поля',
        
        // Статусы
        'pending': 'Ожидает',
        'confirmed': 'Подтверждено',
        'cancelled': 'Отменено',
        'completed': 'Завершено',
        
        // Названия языков
        'langRussian': 'Русский',
        'langEnglish': 'English',
        'langBelarusian': 'Беларуская',
        'langSpanish': 'Español',
        'langPolish': 'Polski',
    },
    en: {
        // General
        'home': 'Home',
        'apartments': 'Apartments',
        'news': 'News',
        'personalCabinet': 'Personal Cabinet',
        'addListing': 'Add Listing',
        'messages': 'Messages',
        'theme': 'Theme',
        'language': 'Language',
        'support': 'Support',
        'login': 'Login',
        'register': 'Register',
        'logout': 'Logout',
        'save': 'Save',
        'cancel': 'Cancel',
        'confirm': 'Confirm',
        'close': 'Close',
        'back': 'Back',
        'next': 'Next',
        'previous': 'Previous',
        'loading': 'Loading...',
        'error': 'Error',
        'success': 'Success',
        'yes': 'Yes',
        'no': 'No',
        'any': 'Any',
        
        // Listings
        'allApartments': 'All Apartments',
        'popularApartments': 'Popular Apartments',
        'search': 'Search',
        'searchPlaceholder': 'Search by address, district or name...',
        'price': 'Price',
        'priceFrom': 'From',
        'priceTo': 'To',
        'priceRange': 'Price Range (BYN)',
        'rooms': 'Rooms',
        'area': 'Area',
        'guests': 'Guests',
        'book': 'Book',
        'view': 'View',
        'edit': 'Edit',
        'delete': 'Delete',
        'city': 'City',
        'address': 'Address',
        'description': 'Description',
        'amenities': 'Amenities',
        'photos': 'Photos',
        'rating': 'Rating',
        'reviews': 'Reviews',
        'noListings': 'No listings found',
        
        // Filters
        'filters': 'Filters',
        'advancedFilters': 'Advanced Filters',
        'resetFilters': 'Reset All Filters',
        'district': 'District',
        'selectDistrict': 'Select District',
        'metro': 'Metro Station',
        'selectMetro': 'Select Station',
        'wifi': 'Wi-Fi',
        'parking': 'Parking',
        'washingMachine': 'Washing Machine',
        'airConditioning': 'Air Conditioning',
        'balcony': 'Balcony',
        'elevator': 'Elevator',
        'smoking': 'Smoking',
        'instantBooking': 'Instant Booking',
        'sortBy': 'Sort By',
        'sortRelevance': 'By Relevance',
        'sortPriceAsc': 'Price: Low to High',
        'sortPriceDesc': 'Price: High to Low',
        'sortRating': 'Rating: Highest First',
        'sortDateNew': 'Date: Newest',
        'sortDateOld': 'Date: Oldest',
        
        // Booking
        'booking': 'Booking',
        'checkIn': 'Check-in Date',
        'checkOut': 'Check-out Date',
        'nights': 'Nights',
        'night': 'night',
        'nights2': 'nights',
        'nights5': 'nights',
        'totalPrice': 'Total Price',
        'pricePerNight': 'Price per Night',
        'paymentMethod': 'Payment Method',
        'selectDates': 'Select Dates for Booking',
        'bookingSuccess': 'Booking created successfully!',
        'bookingError': 'Error creating booking',
        'datesOccupied': 'Selected dates are already occupied',
        'selectDatesFirst': 'Please select dates first',
        'calendar': 'Calendar',
        'availability': 'Availability',
        'booked': 'Booked',
        'available': 'Available',
        'pastDate': 'Past Date',
        
        // Profile
        'profile': 'Profile',
        'profileInfo': 'Profile Information',
        'myListings': 'My Listings',
        'myBookings': 'My Bookings',
        'ownerBookings': 'Owner Bookings',
        'favorites': 'Favorites',
        'notifications': 'Notifications',
        'analytics': 'Analytics',
        'bonuses': 'Bonuses',
        'settings': 'Settings',
        'name': 'Name',
        'email': 'Email',
        'phone': 'Phone',
        'avatar': 'Avatar',
        'changePassword': 'Change Password',
        
        // Support
        'support247': 'Support 24/7',
        'online': 'Online',
        'sendMessage': 'Send Message',
        'typeMessage': 'Type a message...',
        
        // Notifications
        'newListing': 'New Listing',
        'priceChanged': 'Price Changed',
        'bookingConfirmed': 'Booking Confirmed',
        'bookingCancelled': 'Booking Cancelled',
        'newMessage': 'New Message',
        'languageChanged': 'Language changed',
        
        // Forms
        'required': 'Required field',
        'invalidEmail': 'Invalid email',
        'invalidPhone': 'Invalid phone number',
        'passwordTooShort': 'Password too short',
        'passwordsNotMatch': 'Passwords do not match',
        'fillAllFields': 'Please fill all required fields',
        
        // Statuses
        'pending': 'Pending',
        'confirmed': 'Confirmed',
        'cancelled': 'Cancelled',
        'completed': 'Completed',
        
        // Language names
        'langRussian': 'Русский',
        'langEnglish': 'English',
        'langBelarusian': 'Беларуская',
        'langSpanish': 'Español',
        'langPolish': 'Polski',
    },
    be: {
        // Агульныя
        'home': 'Галоўная',
        'apartments': 'Кватэры',
        'news': 'Навіны',
        'personalCabinet': 'Асабісты кабінет',
        'addListing': 'Дадаць аб\'яву',
        'messages': 'Паведамленні',
        'theme': 'Тэма',
        'language': 'Мова',
        'support': 'Падтрымка',
        'login': 'Увайсці',
        'register': 'Рэгістрацыя',
        'logout': 'Выйсці',
        'save': 'Захаваць',
        'cancel': 'Адмена',
        'confirm': 'Пацвердзіць',
        'close': 'Закрыць',
        'back': 'Назад',
        'next': 'Далей',
        'previous': 'Назад',
        'loading': 'Загрузка...',
        'error': 'Памылка',
        'success': 'Поспех',
        'yes': 'Так',
        'no': 'Не',
        'any': 'Любое',
        
        // Аб'явы
        'allApartments': 'Усе кватэры',
        'popularApartments': 'Папулярныя кватэры',
        'search': 'Пошук',
        'searchPlaceholder': 'Пошук па адрасе, раёне або назве...',
        'price': 'Цана',
        'priceFrom': 'Ад',
        'priceTo': 'Да',
        'priceRange': 'Дыяпазон цэны (BYN)',
        'rooms': 'Пакоі',
        'area': 'Плошча',
        'guests': 'Госці',
        'book': 'Заброніраваць',
        'view': 'Прагляд',
        'edit': 'Рэдагаваць',
        'delete': 'Выдаліць',
        'city': 'Горад',
        'address': 'Адрас',
        'description': 'Апісанне',
        'amenities': 'Зручнасці',
        'photos': 'Фотаздымкі',
        'rating': 'Рэйтынг',
        'reviews': 'Водгукі',
        'noListings': 'Аб\'явы не знойдзены',
        
        // Фільтры
        'filters': 'Фільтры',
        'advancedFilters': 'Дадатковыя фільтры',
        'resetFilters': 'Скінуць усе фільтры',
        'district': 'Раён',
        'selectDistrict': 'Выберыце раён',
        'metro': 'Станцыя метро',
        'selectMetro': 'Выберыце станцыю',
        'wifi': 'Wi-Fi',
        'parking': 'Паркоўка',
        'washingMachine': 'Пральная машына',
        'airConditioning': 'Кандыцыянер',
        'balcony': 'Балкон',
        'elevator': 'Ліфт',
        'smoking': 'Курэнне',
        'instantBooking': 'Мгнавеннае броніраванне',
        'sortBy': 'Сартаванне',
        'sortRelevance': 'Па рэлевантнасці',
        'sortPriceAsc': 'Цана: па ўзрастанні',
        'sortPriceDesc': 'Цана: па змяншэнні',
        'sortRating': 'Рэйтынг: спачатку высокі',
        'sortDateNew': 'Дата дадання: новыя',
        'sortDateOld': 'Дата дадання: старыя',
        
        // Броніраванне
        'booking': 'Броніраванне',
        'checkIn': 'Дата заезду',
        'checkOut': 'Дата выезду',
        'nights': 'Начэй',
        'night': 'ноч',
        'nights2': 'ночы',
        'nights5': 'начэй',
        'totalPrice': 'Усяго',
        'pricePerNight': 'Цана за ноч',
        'paymentMethod': 'Спосаб аплаты',
        'selectDates': 'Выберыце даты для броніравання',
        'bookingSuccess': 'Броніраванне паспяхова створана!',
        'bookingError': 'Памылка пры стварэнні броніравання',
        'datesOccupied': 'Выбраныя даты ўжо заняты',
        'selectDatesFirst': 'Калі ласка, выберыце даты',
        'calendar': 'Каляндар',
        'availability': 'Даступнасць',
        'booked': 'Занята',
        'available': 'Даступна',
        'pastDate': 'Мінулая дата',
        
        // Профіль
        'profile': 'Профіль',
        'profileInfo': 'Інфармацыя пра профіль',
        'myListings': 'Мае аб\'явы',
        'myBookings': 'Мае броніраванні',
        'ownerBookings': 'Броніраванні маіх кватэр',
        'favorites': 'Абранае',
        'notifications': 'Апавяшчэнні',
        'analytics': 'Аналітыка',
        'bonuses': 'Бонусы',
        'settings': 'Налады',
        'name': 'Імя',
        'email': 'Email',
        'phone': 'Тэлефон',
        'avatar': 'Аватар',
        'changePassword': 'Змяніць пароль',
        
        // Падтрымка
        'support247': 'Падтрымка 24/7',
        'online': 'Анлайн',
        'sendMessage': 'Адправіць паведамленне',
        'typeMessage': 'Увядзіце паведамленне...',
        
        // Апавяшчэнні
        'newListing': 'Новая аб\'ява',
        'priceChanged': 'Змена цэны',
        'bookingConfirmed': 'Броніраванне пацверджана',
        'bookingCancelled': 'Броніраванне адменена',
        'newMessage': 'Новае паведамленне',
        'languageChanged': 'Мова зменена',
        
        // Формы
        'required': 'Абавязковае поле',
        'invalidEmail': 'Няверны email',
        'invalidPhone': 'Няверны нумар тэлефона',
        'passwordTooShort': 'Пароль занадта кароткі',
        'passwordsNotMatch': 'Паролі не супадаюць',
        'fillAllFields': 'Калі ласка, запоўніце ўсе абавязковыя палі',
        
        // Статусы
        'pending': 'Чакае',
        'confirmed': 'Пацверджана',
        'cancelled': 'Адменена',
        'completed': 'Завершана',
        
        // Назвы моў
        'langRussian': 'Русский',
        'langEnglish': 'English',
        'langBelarusian': 'Беларуская',
        'langSpanish': 'Español',
        'langPolish': 'Polski',
    },
    es: {
        // General
        'home': 'Inicio',
        'apartments': 'Apartamentos',
        'news': 'Noticias',
        'personalCabinet': 'Panel Personal',
        'addListing': 'Añadir Anuncio',
        'messages': 'Mensajes',
        'theme': 'Tema',
        'language': 'Idioma',
        'support': 'Soporte',
        'login': 'Iniciar Sesión',
        'register': 'Registrarse',
        'logout': 'Cerrar Sesión',
        'save': 'Guardar',
        'cancel': 'Cancelar',
        'confirm': 'Confirmar',
        'close': 'Cerrar',
        'back': 'Atrás',
        'next': 'Siguiente',
        'previous': 'Anterior',
        'loading': 'Cargando...',
        'error': 'Error',
        'success': 'Éxito',
        'yes': 'Sí',
        'no': 'No',
        'any': 'Cualquiera',
        
        // Listings
        'allApartments': 'Todos los Apartamentos',
        'popularApartments': 'Apartamentos Populares',
        'search': 'Buscar',
        'searchPlaceholder': 'Buscar por dirección, distrito o nombre...',
        'price': 'Precio',
        'priceFrom': 'Desde',
        'priceTo': 'Hasta',
        'priceRange': 'Rango de Precio (BYN)',
        'rooms': 'Habitaciones',
        'area': 'Área',
        'guests': 'Huéspedes',
        'book': 'Reservar',
        'view': 'Ver',
        'edit': 'Editar',
        'delete': 'Eliminar',
        'city': 'Ciudad',
        'address': 'Dirección',
        'description': 'Descripción',
        'amenities': 'Comodidades',
        'photos': 'Fotos',
        'rating': 'Calificación',
        'reviews': 'Reseñas',
        'noListings': 'No se encontraron anuncios',
        
        // Filters
        'filters': 'Filtros',
        'advancedFilters': 'Filtros Avanzados',
        'resetFilters': 'Restablecer Todos los Filtros',
        'district': 'Distrito',
        'selectDistrict': 'Seleccionar Distrito',
        'metro': 'Estación de Metro',
        'selectMetro': 'Seleccionar Estación',
        'wifi': 'Wi-Fi',
        'parking': 'Estacionamiento',
        'washingMachine': 'Lavadora',
        'airConditioning': 'Aire Acondicionado',
        'balcony': 'Balcón',
        'elevator': 'Ascensor',
        'smoking': 'Fumar',
        'instantBooking': 'Reserva Instantánea',
        'sortBy': 'Ordenar Por',
        'sortRelevance': 'Por Relevancia',
        'sortPriceAsc': 'Precio: Menor a Mayor',
        'sortPriceDesc': 'Precio: Mayor a Menor',
        'sortRating': 'Calificación: Más Alta Primero',
        'sortDateNew': 'Fecha: Más Recientes',
        'sortDateOld': 'Fecha: Más Antiguos',
        
        // Booking
        'booking': 'Reserva',
        'checkIn': 'Fecha de Entrada',
        'checkOut': 'Fecha de Salida',
        'nights': 'Noches',
        'night': 'noche',
        'nights2': 'noches',
        'nights5': 'noches',
        'totalPrice': 'Precio Total',
        'pricePerNight': 'Precio por Noche',
        'paymentMethod': 'Método de Pago',
        'selectDates': 'Seleccionar Fechas para Reservar',
        'bookingSuccess': '¡Reserva creada con éxito!',
        'bookingError': 'Error al crear la reserva',
        'datesOccupied': 'Las fechas seleccionadas ya están ocupadas',
        'selectDatesFirst': 'Por favor, seleccione las fechas primero',
        'calendar': 'Calendario',
        'availability': 'Disponibilidad',
        'booked': 'Reservado',
        'available': 'Disponible',
        'pastDate': 'Fecha Pasada',
        
        // Profile
        'profile': 'Perfil',
        'profileInfo': 'Información del Perfil',
        'myListings': 'Mis Anuncios',
        'myBookings': 'Mis Reservas',
        'ownerBookings': 'Reservas de Mis Apartamentos',
        'favorites': 'Favoritos',
        'notifications': 'Notificaciones',
        'analytics': 'Analítica',
        'bonuses': 'Bonos',
        'settings': 'Configuración',
        'name': 'Nombre',
        'email': 'Email',
        'phone': 'Teléfono',
        'avatar': 'Avatar',
        'changePassword': 'Cambiar Contraseña',
        
        // Support
        'support247': 'Soporte 24/7',
        'online': 'En Línea',
        'sendMessage': 'Enviar Mensaje',
        'typeMessage': 'Escriba un mensaje...',
        
        // Notifications
        'newListing': 'Nuevo Anuncio',
        'priceChanged': 'Precio Cambiado',
        'bookingConfirmed': 'Reserva Confirmada',
        'bookingCancelled': 'Reserva Cancelada',
        'newMessage': 'Nuevo Mensaje',
        'languageChanged': 'Idioma cambiado',
        
        // Forms
        'required': 'Campo obligatorio',
        'invalidEmail': 'Email inválido',
        'invalidPhone': 'Número de teléfono inválido',
        'passwordTooShort': 'Contraseña demasiado corta',
        'passwordsNotMatch': 'Las contraseñas no coinciden',
        'fillAllFields': 'Por favor, complete todos los campos obligatorios',
        
        // Statuses
        'pending': 'Pendiente',
        'confirmed': 'Confirmado',
        'cancelled': 'Cancelado',
        'completed': 'Completado',
        
        // Language names
        'langRussian': 'Русский',
        'langEnglish': 'English',
        'langBelarusian': 'Беларуская',
        'langSpanish': 'Español',
        'langPolish': 'Polski',
    },
    pl: {
        // Ogólne
        'home': 'Strona Główna',
        'apartments': 'Mieszkania',
        'news': 'Aktualności',
        'personalCabinet': 'Panel Osobisty',
        'addListing': 'Dodaj Ogłoszenie',
        'messages': 'Wiadomości',
        'theme': 'Motyw',
        'language': 'Język',
        'support': 'Wsparcie',
        'login': 'Zaloguj się',
        'register': 'Zarejestruj się',
        'logout': 'Wyloguj się',
        'save': 'Zapisz',
        'cancel': 'Anuluj',
        'confirm': 'Potwierdź',
        'close': 'Zamknij',
        'back': 'Wstecz',
        'next': 'Dalej',
        'previous': 'Poprzedni',
        'loading': 'Ładowanie...',
        'error': 'Błąd',
        'success': 'Sukces',
        'yes': 'Tak',
        'no': 'Nie',
        'any': 'Dowolne',
        
        // Ogłoszenia
        'allApartments': 'Wszystkie Mieszkania',
        'popularApartments': 'Popularne Mieszkania',
        'search': 'Szukaj',
        'searchPlaceholder': 'Szukaj według adresu, dzielnicy lub nazwy...',
        'price': 'Cena',
        'priceFrom': 'Od',
        'priceTo': 'Do',
        'priceRange': 'Zakres Ceny (BYN)',
        'rooms': 'Pokoje',
        'area': 'Powierzchnia',
        'guests': 'Goście',
        'book': 'Zarezerwuj',
        'view': 'Zobacz',
        'edit': 'Edytuj',
        'delete': 'Usuń',
        'city': 'Miasto',
        'address': 'Adres',
        'description': 'Opis',
        'amenities': 'Udogodnienia',
        'photos': 'Zdjęcia',
        'rating': 'Ocena',
        'reviews': 'Opinie',
        'noListings': 'Nie znaleziono ogłoszeń',
        
        // Filtry
        'filters': 'Filtry',
        'advancedFilters': 'Zaawansowane Filtry',
        'resetFilters': 'Resetuj Wszystkie Filtry',
        'district': 'Dzielnica',
        'selectDistrict': 'Wybierz Dzielnicę',
        'metro': 'Stacja Metra',
        'selectMetro': 'Wybierz Stację',
        'wifi': 'Wi-Fi',
        'parking': 'Parking',
        'washingMachine': 'Pralka',
        'airConditioning': 'Klimatyzacja',
        'balcony': 'Balkon',
        'elevator': 'Winda',
        'smoking': 'Palenie',
        'instantBooking': 'Natychmiastowa Rezerwacja',
        'sortBy': 'Sortuj Według',
        'sortRelevance': 'Według Relewancji',
        'sortPriceAsc': 'Cena: Od Najniższej',
        'sortPriceDesc': 'Cena: Od Najwyższej',
        'sortRating': 'Ocena: Najwyższa Najpierw',
        'sortDateNew': 'Data: Najnowsze',
        'sortDateOld': 'Data: Najstarsze',
        
        // Rezerwacja
        'booking': 'Rezerwacja',
        'checkIn': 'Data Przyjazdu',
        'checkOut': 'Data Wyjazdu',
        'nights': 'Nocy',
        'night': 'noc',
        'nights2': 'noce',
        'nights5': 'nocy',
        'totalPrice': 'Cena Całkowita',
        'pricePerNight': 'Cena za Noc',
        'paymentMethod': 'Metoda Płatności',
        'selectDates': 'Wybierz Daty do Rezerwacji',
        'bookingSuccess': 'Rezerwacja utworzona pomyślnie!',
        'bookingError': 'Błąd podczas tworzenia rezerwacji',
        'datesOccupied': 'Wybrane daty są już zajęte',
        'selectDatesFirst': 'Proszę najpierw wybrać daty',
        'calendar': 'Kalendarz',
        'availability': 'Dostępność',
        'booked': 'Zarezerwowane',
        'available': 'Dostępne',
        'pastDate': 'Przeszła Data',
        
        // Profil
        'profile': 'Profil',
        'profileInfo': 'Informacje o Profilu',
        'myListings': 'Moje Ogłoszenia',
        'myBookings': 'Moje Rezerwacje',
        'ownerBookings': 'Rezerwacje Moich Mieszkań',
        'favorites': 'Ulubione',
        'notifications': 'Powiadomienia',
        'analytics': 'Analityka',
        'bonuses': 'Bonusy',
        'settings': 'Ustawienia',
        'name': 'Imię',
        'email': 'Email',
        'phone': 'Telefon',
        'avatar': 'Awatar',
        'changePassword': 'Zmień Hasło',
        
        // Wsparcie
        'support247': 'Wsparcie 24/7',
        'online': 'Online',
        'sendMessage': 'Wyślij Wiadomość',
        'typeMessage': 'Wpisz wiadomość...',
        
        // Powiadomienia
        'newListing': 'Nowe Ogłoszenie',
        'priceChanged': 'Zmiana Ceny',
        'bookingConfirmed': 'Rezerwacja Potwierdzona',
        'bookingCancelled': 'Rezerwacja Anulowana',
        'newMessage': 'Nowa Wiadomość',
        'languageChanged': 'Język zmieniony',
        
        // Formularze
        'required': 'Pole wymagane',
        'invalidEmail': 'Nieprawidłowy email',
        'invalidPhone': 'Nieprawidłowy numer telefonu',
        'passwordTooShort': 'Hasło zbyt krótkie',
        'passwordsNotMatch': 'Hasła nie pasują',
        'fillAllFields': 'Proszę wypełnić wszystkie wymagane pola',
        
        // Statusy
        'pending': 'Oczekujące',
        'confirmed': 'Potwierdzone',
        'cancelled': 'Anulowane',
        'completed': 'Zakończone',
        
        // Nazwy języków
        'langRussian': 'Русский',
        'langEnglish': 'English',
        'langBelarusian': 'Беларуская',
        'langSpanish': 'Español',
        'langPolish': 'Polski',
    }
};

let currentLanguage = localStorage.getItem('siteLanguage') || 'ru';

// Получить перевод
function t(key, lang = currentLanguage) {
    return translations[lang]?.[key] || translations['ru'][key] || key;
}

// Установить язык
function setLanguage(lang) {
    if (translations[lang]) {
        currentLanguage = lang;
        localStorage.setItem('siteLanguage', lang);
        
        // Применяем переводы сразу
        applyTranslations();
        
        // Переводим описания объявлений асинхронно
        if (typeof translateListingDescriptions === 'function') {
            translateListingDescriptions();
        }
        
        // НЕ вызываем initNavigation() здесь, чтобы не потерять обработчики событий
        // Навигация обновляется через translateNavigation() в applyTranslations()
        
        return true;
    }
    return false;
}

// Инициализация языка при загрузке
function initLanguage() {
    const savedLang = localStorage.getItem('siteLanguage') || 'ru';
    if (savedLang !== currentLanguage) {
        setLanguage(savedLang);
    } else {
        applyTranslations();
    }
}

// Применить переводы к странице
function applyTranslations() {
    // Обновляем атрибут lang у html
    document.documentElement.lang = currentLanguage;
    
    // Переводим элементы с атрибутом data-translate
    document.querySelectorAll('[data-translate]').forEach(el => {
        const key = el.getAttribute('data-translate');
        el.textContent = t(key);
    });
    
    // Переводим placeholder'ы
    document.querySelectorAll('[data-translate-placeholder]').forEach(el => {
        const key = el.getAttribute('data-translate-placeholder');
        el.placeholder = t(key);
    });
    
    // Переводим навигацию
    translateNavigation();
    
    // Переводим элементы по ID и классам
    translateCommonElements();
}

// Перевод навигации
function translateNavigation() {
    const navElements = {
        'navHome': 'home',
        'navListings': 'apartments',
        'navNews': 'news',
        'dashboardLink': 'personalCabinet',
        'createListingLink': 'addListing',
        'messagesLink': 'messages'
    };
    
    Object.keys(navElements).forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            const textEl = el.querySelector('.nav-text, span:not(.nav-icon)');
            if (textEl) {
                textEl.textContent = t(navElements[id]);
            } else if (el.textContent && id !== 'languageToggle') {
                // Не переводим кнопку языка, она показывает EN/RU
                el.textContent = t(navElements[id]);
            }
        }
    });
    
    // Обновляем селектор языка
    const langSelect = document.getElementById('languageSelect');
    if (langSelect) {
        const currentLang = localStorage.getItem('siteLanguage') || 'ru';
        langSelect.value = currentLang;
        
        // Обновляем текст опций
        if (typeof availableLanguages !== 'undefined' && Array.isArray(availableLanguages)) {
            Array.from(langSelect.options).forEach(option => {
                const langCode = option.value;
                const lang = availableLanguages.find(l => l.code === langCode);
                if (lang) {
                    option.textContent = t(lang.name, currentLanguage);
                }
            });
        }
    }
}

// Перевод общих элементов
function translateCommonElements() {
    // Заголовки
    const headings = {
        'Все квартиры': 'allApartments',
        'Популярные квартиры': 'allApartments',
        'Профиль': 'profile',
        'Мои объявления': 'myListings',
        'Мои бронирования': 'myBookings',
        'Бронирования моих квартир': 'ownerBookings',
        'Избранное': 'favorites',
        'Уведомления': 'notifications',
        'Настройки': 'language',
        'Поддержка 24/7': 'support247'
    };
    
    // Переводим заголовки h1, h2, h3
    document.querySelectorAll('h1, h2, h3, h4').forEach(el => {
        const text = el.textContent.trim();
        if (headings[text] && !el.hasAttribute('data-no-translate')) {
            el.textContent = t(headings[text]);
        }
    });
    
    // Переводим кнопки
    const buttons = {
        'Забронировать': 'book',
        'Просмотр': 'view',
        'Редактировать': 'edit',
        'Удалить': 'delete',
        'Найти квартиру': 'search',
        'Добавить объявление': 'addListing',
        'Сбросить все фильтры': 'filters'
    };
    
    document.querySelectorAll('button, .btn, a.btn').forEach(el => {
        const text = el.textContent.trim();
        if (buttons[text] && !el.hasAttribute('data-no-translate')) {
            el.textContent = t(buttons[text]);
        }
    });
    
    // Переводим labels и placeholder'ы
    const labels = {
        'Поиск по адресу, району или названию...': 'searchPlaceholder',
        'Search by address, district or name...': 'searchPlaceholder',
        'Пошук па адрасе, раёне або назве...': 'searchPlaceholder',
        'Buscar por dirección, distrito o nombre...': 'searchPlaceholder',
        'Szukaj według adresu, dzielnicy lub nazwy...': 'searchPlaceholder',
        'Город': 'city',
        'City': 'city',
        'Горад': 'city',
        'Ciudad': 'city',
        'Miasto': 'city',
        'Дата заезда': 'checkIn',
        'Check-in Date': 'checkIn',
        'Дата заезду': 'checkIn',
        'Fecha de Entrada': 'checkIn',
        'Data Przyjazdu': 'checkIn',
        'Дата выезда': 'checkOut',
        'Check-out Date': 'checkOut',
        'Дата выезду': 'checkOut',
        'Fecha de Salida': 'checkOut',
        'Data Wyjazdu': 'checkOut',
        'Количество комнат:': 'rooms',
        'Rooms:': 'rooms',
        'Пакоі:': 'rooms',
        'Habitaciones:': 'rooms',
        'Pokoje:': 'rooms',
        'Район:': 'district',
        'District:': 'district',
        'Раён:': 'district',
        'Distrito:': 'district',
        'Dzielnica:': 'district',
        'Станция метро:': 'metro',
        'Metro Station:': 'metro',
        'Станцыя метро:': 'metro',
        'Estación de Metro:': 'metro',
        'Stacja Metra:': 'metro',
        'Количество гостей:': 'guests',
        'Guests:': 'guests',
        'Госці:': 'guests',
        'Huéspedes:': 'guests',
        'Goście:': 'guests',
        'Тип жилья:': 'filters',
        'Wi-Fi': 'wifi',
        'Парковка': 'parking',
        'Parking': 'parking',
        'Паркоўка': 'parking',
        'Estacionamiento': 'parking',
        'Стиральная машина': 'washingMachine',
        'Washing Machine': 'washingMachine',
        'Пральная машына': 'washingMachine',
        'Lavadora': 'washingMachine',
        'Pralka': 'washingMachine',
        'Кондиционер': 'airConditioning',
        'Air Conditioning': 'airConditioning',
        'Кандыцыянер': 'airConditioning',
        'Aire Acondicionado': 'airConditioning',
        'Klimatyzacja': 'airConditioning',
        'Мгновенное бронирование': 'instantBooking',
        'Instant Booking': 'instantBooking',
        'Мгнавеннае броніраванне': 'instantBooking',
        'Reserva Instantánea': 'instantBooking',
        'Natychmiastowa Rezerwacja': 'instantBooking',
        'Выберите район': 'selectDistrict',
        'Select District': 'selectDistrict',
        'Выберыце раён': 'selectDistrict',
        'Seleccionar Distrito': 'selectDistrict',
        'Wybierz Dzielnicę': 'selectDistrict',
        'Выберите станцию': 'selectMetro',
        'Select Station': 'selectMetro',
        'Выберыце станцыю': 'selectMetro',
        'Seleccionar Estación': 'selectMetro',
        'Wybierz Stację': 'selectMetro',
        'Любое': 'any',
        'Any': 'any',
        'Любое': 'any',
        'Cualquiera': 'any',
        'Dowolne': 'any',
        'Все типы': 'filters',
        'Информация о профиле': 'profileInfo',
        'Profile Information': 'profileInfo',
        'Інфармацыя пра профіль': 'profileInfo',
        'Información del Perfil': 'profileInfo',
        'Informacje o Profilu': 'profileInfo',
        'Язык интерфейса': 'language',
        'Language': 'language',
        'Мова': 'language',
        'Idioma': 'language',
        'Język': 'language',
        'Выберите язык:': 'language',
        'Сохранить настройки': 'save',
        'Save Settings': 'save',
        'Захаваць налады': 'save',
        'Guardar Configuración': 'save',
        'Zapisz Ustawienia': 'save',
        'Диапазон цены (BYN)': 'priceRange',
        'Price Range (BYN)': 'priceRange',
        'Дыяпазон цэны (BYN)': 'priceRange',
        'Rango de Precio (BYN)': 'priceRange',
        'Zakres Ceny (BYN)': 'priceRange',
        'От': 'priceFrom',
        'From': 'priceFrom',
        'Ад': 'priceFrom',
        'Desde': 'priceFrom',
        'Od': 'priceFrom',
        'До': 'priceTo',
        'To': 'priceTo',
        'Да': 'priceTo',
        'Hasta': 'priceTo',
        'Do': 'priceTo'
    };
    
    document.querySelectorAll('label, input[placeholder], select option, h4').forEach(el => {
        const text = el.textContent?.trim() || el.placeholder?.trim() || '';
        if (labels[text] && !el.hasAttribute('data-no-translate')) {
            if (el.tagName === 'LABEL' || el.tagName === 'OPTION' || el.tagName === 'H4') {
                // Для select option не переводим значения, только текст
                if (el.tagName === 'OPTION' && el.value) {
                    // Сохраняем значение, меняем только текст
                    const value = el.value;
                    el.textContent = t(labels[text]);
                    el.value = value;
                } else {
                    el.textContent = t(labels[text]);
                }
            } else if (el.placeholder) {
                el.placeholder = t(labels[text]);
            }
        }
    });
    
    // Переводим вкладки в личном кабинете
    const tabs = {
        'Профиль': 'profile',
        'Мои объявления': 'myListings',
        'Мои бронирования': 'myBookings',
        'Бронирования моих квартир': 'ownerBookings',
        'Избранное': 'favorites',
        'Аналитика': 'notifications',
        'Уведомления': 'notifications'
    };
    
    document.querySelectorAll('.tab-btn').forEach(el => {
        const text = el.textContent.trim();
        // Убираем бейджи из текста для сравнения
        const textWithoutBadge = text.replace(/\d+/g, '').trim();
        if (tabs[textWithoutBadge] && !el.hasAttribute('data-no-translate')) {
            const badge = el.querySelector('.notification-badge');
            if (badge) {
                const badgeHTML = badge.outerHTML;
                el.innerHTML = t(tabs[textWithoutBadge]) + ' ' + badgeHTML;
            } else {
                el.textContent = t(tabs[textWithoutBadge]);
            }
        }
    });
}

// Переводчик описаний (использует бесплатный API)
async function translateText(text, targetLang = 'en') {
    if (targetLang === 'ru' || !text) return text;
    
    try {
        // Используем бесплатный API перевода (MyMemory)
        const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=ru|${targetLang}`);
        const data = await response.json();
        
        if (data.responseData && data.responseData.translatedText) {
            return data.responseData.translatedText;
        }
    } catch (error) {
        console.error('Ошибка перевода:', error);
    }
    
    return text;
}

// Переводчик описаний объявлений
async function translateListingDescriptions() {
    if (currentLanguage === 'ru') return;
    
    // Проверяем доступность функции getAllListings
    const getAllListingsFunc = typeof getAllListings === 'function' ? getAllListings : 
                                (typeof window !== 'undefined' && typeof window.getAllListings === 'function' ? window.getAllListings : null);
    
    if (!getAllListingsFunc) {
        console.warn('getAllListings не доступна, пропускаем перевод описаний');
        return;
    }
    
    try {
        const listings = getAllListingsFunc();
        const listingElements = document.querySelectorAll('.listing-card, .listing-detail');
        
        listingElements.forEach(async (el, index) => {
            const titleEl = el.querySelector('h3, h2');
            const descEl = el.querySelector('.description, p');
            
            if (titleEl && titleEl.dataset.originalTitle) {
                titleEl.textContent = await translateText(titleEl.dataset.originalTitle, currentLanguage);
            }
            
            if (descEl && descEl.dataset.originalDescription) {
                descEl.textContent = await translateText(descEl.dataset.originalDescription, currentLanguage);
            }
        });
    } catch (error) {
        console.error('Ошибка при переводе описаний:', error);
    }
}

// Список доступных языков (определяем до использования)
let availableLanguages = [
    { code: 'ru', name: 'langRussian', flag: '🇷🇺' },
    { code: 'en', name: 'langEnglish', flag: '🇬🇧' },
    { code: 'be', name: 'langBelarusian', flag: '🇧🇾' },
    { code: 'es', name: 'langSpanish', flag: '🇪🇸' },
    { code: 'pl', name: 'langPolish', flag: '🇵🇱' }
];

// Получить текущий язык
function getCurrentLanguage() {
    return currentLanguage;
}

// Получить название языка
function getLanguageName(code) {
    const lang = availableLanguages.find(l => l.code === code);
    return lang ? t(lang.name, code) : code.toUpperCase();
}

// Переключение языка
function changeLanguage(langCode) {
    console.log('changeLanguage вызвана с кодом:', langCode);
    
    if (!translations[langCode]) {
        console.error('Язык не найден:', langCode);
        return false;
    }
    
    // Используем setLanguage для установки языка (она уже применяет переводы)
    const result = setLanguage(langCode);
    
    if (!result) {
        console.error('Не удалось установить язык:', langCode);
        return false;
    }
    
    // Обновляем селектор языка в навигации (без перерисовки всей навигации)
    const langSelect = document.getElementById('languageSelect');
    if (langSelect) {
        langSelect.value = langCode;
        // Обновляем текст опций
        if (typeof availableLanguages !== 'undefined' && Array.isArray(availableLanguages)) {
            Array.from(langSelect.options).forEach(option => {
                const optLangCode = option.value;
                const lang = availableLanguages.find(l => l.code === optLangCode);
                if (lang) {
                    option.textContent = t(lang.name, langCode);
                }
            });
        }
    }
    
    // Обновляем текст навигационных элементов без полной перерисовки
    translateNavigation();
    
    // Показываем уведомление
    if (typeof showNotification === 'function') {
        const langName = getLanguageName(langCode);
        const message = t('languageChanged') + ': ' + langName;
        showNotification(t('success'), message, 'success');
    } else {
        // Fallback - просто alert
        const langName = getLanguageName(langCode);
        alert('Язык изменен: ' + langName);
    }
    
    console.log('Язык успешно изменен на:', langCode);
    return true;
}

// Экспортируем changeLanguage сразу после определения
if (typeof window !== 'undefined') {
    window.changeLanguage = changeLanguage;
}

// Старая функция для обратной совместимости
function toggleLanguage() {
    const currentLang = localStorage.getItem('siteLanguage') || 'ru';
    const langIndex = availableLanguages.findIndex(l => l.code === currentLang);
    const nextIndex = (langIndex + 1) % availableLanguages.length;
    const newLang = availableLanguages[nextIndex].code;
    return changeLanguage(newLang);
}

// Экспорт функций в глобальную область видимости (должен быть до инициализации)
// changeLanguage уже экспортирована выше, сразу после определения
if (typeof window !== 'undefined') {
    window.t = t;
    window.setLanguage = setLanguage;
    window.getCurrentLanguage = getCurrentLanguage;
    // window.changeLanguage уже экспортирована выше
    if (!window.changeLanguage) {
        window.changeLanguage = changeLanguage;
    }
    window.toggleLanguage = toggleLanguage;
    window.getLanguageName = getLanguageName;
    window.availableLanguages = availableLanguages;
    window.translateNavigation = translateNavigation;
    window.applyTranslations = applyTranslations;
    window.initLanguage = initLanguage;
}

// Инициализация переводов
if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            initLanguage();
        });
    } else {
        initLanguage();
    }
}
