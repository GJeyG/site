// ========== СИСТЕМА НОВОСТЕЙ ==========

const NEWS_STORAGE_KEY = 'news';

// Функция для создания красивого изображения новости
function createNewsImage(title, color1 = '#3B82F6', color2 = '#8B5CF6') {
    const encodedTitle = encodeURIComponent(title.substring(0, 30));
    return `data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400"%3E%3Cdefs%3E%3ClinearGradient id="grad" x1="0%25" y1="0%25" x2="100%25" y2="100%25"%3E%3Cstop offset="0%25" style="stop-color:${encodeURIComponent(color1)};stop-opacity:1" /%3E%3Cstop offset="100%25" style="stop-color:${encodeURIComponent(color2)};stop-opacity:1" /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width="800" height="400" fill="url(%23grad)"/%3E%3Ctext x="50%25" y="50%25" font-family="Arial, sans-serif" font-size="32" fill="white" text-anchor="middle" dy=".3em" font-weight="bold"%3E${encodedTitle}%3C/text%3E%3C/svg%3E`;
}

// Инициализация новостей (примеры)
function initNews() {
    const existingNews = JSON.parse(localStorage.getItem(NEWS_STORAGE_KEY) || '[]');
    if (existingNews.length === 0) {
        const sampleNews = [
            {
                id: 'news-1',
                title: 'Рынок недвижимости Беларуси: тенденции 2024 года',
                content: 'В 2024 году рынок недвижимости Беларуси демонстрирует стабильный рост. Особенно популярна посуточная аренда квартир в Минске и других крупных городах. Специалисты отмечают увеличение спроса на краткосрочную аренду на 25% по сравнению с прошлым годом. Эксперты прогнозируют дальнейший рост рынка в связи с увеличением туристического потока и развитием инфраструктуры.',
                excerpt: 'Рынок недвижимости Беларуси демонстрирует стабильный рост. Особенно популярна посуточная аренда квартир...',
                image: createNewsImage('Рынок недвижимости', '#2563EB', '#7C3AED'),
                category: 'Рынок недвижимости',
                author: 'Администратор',
                publishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 день назад
                views: 1250,
                tags: ['рынок', 'тренды', 'статистика']
            },
            {
                id: 'news-2',
                title: 'Новые правила аренды жилья в Беларуси',
                content: 'С 2024 года вступили в силу новые правила аренды жилья, которые упрощают процесс оформления договоров и защищают права как арендодателей, так и арендаторов. Теперь для посуточной аренды не требуется регистрация договора, что значительно упрощает процесс. Это изменение направлено на стимулирование развития рынка краткосрочной аренды.',
                excerpt: 'С 2024 года вступили в силу новые правила аренды жилья, которые упрощают процесс оформления договоров...',
                image: createNewsImage('Новые правила', '#DC2626', '#EA580C'),
                category: 'Законодательство',
                author: 'Администратор',
                publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 дня назад
                views: 890,
                tags: ['закон', 'правила', 'аренда']
            },
            {
                id: 'news-3',
                title: 'Популярные районы Минска для посуточной аренды',
                content: 'Центральный район, Лошица и район метро Площадь Победы остаются самыми востребованными для посуточной аренды. Средняя стоимость аренды в центре составляет 80-120 BYN за сутки, в спальных районах - 50-80 BYN. Туристы предпочитают центральные районы из-за близости к достопримечательностям и развитой инфраструктуре. Также популярны районы рядом с аэропортом.',
                excerpt: 'Центральный район, Лошица и район метро Площадь Победы остаются самыми востребованными для посуточной аренды...',
                image: createNewsImage('Районы Минска', '#059669', '#0D9488'),
                category: 'Районы',
                author: 'Администратор',
                publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 дня назад
                views: 1560,
                tags: ['минск', 'районы', 'цены']
            },
            {
                id: 'news-4',
                title: 'Сезонность аренды: когда лучше снимать квартиру',
                content: 'Пик сезона посуточной аренды в Беларуси приходится на летние месяцы (июнь-август) и новогодние праздники. В это время цены могут вырасти на 30-50%. Для экономии рекомендуется бронировать жилье заранее или выбирать даты в межсезонье. Весенние и осенние месяцы предлагают более выгодные цены при сохранении комфортных условий.',
                excerpt: 'Пик сезона посуточной аренды в Беларуси приходится на летние месяцы и новогодние праздники...',
                image: createNewsImage('Сезонность', '#D97706', '#F59E0B'),
                category: 'Советы',
                author: 'Администратор',
                publishedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), // 4 дня назад
                views: 2100,
                tags: ['сезонность', 'советы', 'экономия']
            },
            {
                id: 'news-5',
                title: 'Цифровизация рынка аренды: онлайн-платформы набирают популярность',
                content: 'Все больше владельцев недвижимости предпочитают размещать объявления на онлайн-платформах. Это позволяет быстрее находить арендаторов, управлять бронированиями и получать отзывы. Цифровизация делает процесс аренды более прозрачным и удобным для всех сторон. Мобильные приложения и автоматизированные системы упрощают процесс бронирования.',
                excerpt: 'Все больше владельцев недвижимости предпочитают размещать объявления на онлайн-платформах...',
                image: createNewsImage('Цифровизация', '#7C2D12', '#B91C1C'),
                category: 'Технологии',
                author: 'Администратор',
                publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 дней назад
                views: 980,
                tags: ['технологии', 'онлайн', 'платформы']
            },
            {
                id: 'news-6',
                title: 'Безопасность при аренде: как защитить себя от мошенников',
                content: 'При аренде квартиры посуточно важно проверять репутацию владельца, читать отзывы и использовать безопасные способы оплаты. Рекомендуется бронировать через проверенные платформы, которые гарантируют возврат средств в случае проблем. Никогда не переводите деньги до подтверждения бронирования. Обращайте внимание на детали объявления и фотографии.',
                excerpt: 'При аренде квартиры посуточно важно проверять репутацию владельца и использовать безопасные способы оплаты...',
                image: createNewsImage('Безопасность', '#1E40AF', '#3730A3'),
                category: 'Безопасность',
                author: 'Администратор',
                publishedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(), // 6 дней назад
                views: 1750,
                tags: ['безопасность', 'советы', 'мошенничество']
            },
            {
                id: 'news-7',
                title: 'Экологичные решения в арендованном жилье',
                content: 'Все больше арендодателей внедряют экологичные решения в своих квартирах: энергосберегающие технологии, переработка отходов, использование экологически чистых материалов. Это не только заботится об окружающей среде, но и привлекает ответственных арендаторов. Многие гости ценят наличие системы раздельного сбора мусора и энергоэффективное оборудование.',
                excerpt: 'Все больше арендодателей внедряют экологичные решения в своих квартирах...',
                image: createNewsImage('Экология', '#047857', '#065F46'),
                category: 'Экология',
                author: 'Администратор',
                publishedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(), // 8 дней назад
                views: 1340,
                tags: ['экология', 'технологии', 'устойчивое развитие']
            },
            {
                id: 'news-8',
                title: 'Как подготовить квартиру для посуточной аренды',
                content: 'Подготовка квартиры для посуточной аренды требует внимания к деталям: чистота, качественная мебель, современная техника, хорошее освещение. Важно создать уютную атмосферу, которая понравится гостям. Рекомендуется сделать качественные фотографии и описать все удобства. Также стоит обеспечить быстрый Wi-Fi и удобное расположение.',
                excerpt: 'Подготовка квартиры для посуточной аренды требует внимания к деталям...',
                image: createNewsImage('Подготовка квартиры', '#BE185D', '#9F1239'),
                category: 'Советы',
                author: 'Администратор',
                publishedAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(), // 9 дней назад
                views: 1980,
                tags: ['советы', 'подготовка', 'интерьер']
            },
            {
                id: 'news-9',
                title: 'Налогообложение доходов от аренды недвижимости',
                content: 'Доходы от посуточной аренды недвижимости подлежат налогообложению. Арендодатели обязаны декларировать доходы и уплачивать налоги в соответствии с законодательством Беларуси. Существуют различные налоговые режимы, которые могут быть выгодны в зависимости от объема доходов. Рекомендуется проконсультироваться с налоговым консультантом.',
                excerpt: 'Доходы от посуточной аренды недвижимости подлежат налогообложению...',
                image: createNewsImage('Налоги', '#92400E', '#78350F'),
                category: 'Законодательство',
                author: 'Администратор',
                publishedAt: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000).toISOString(), // 11 дней назад
                views: 1120,
                tags: ['налоги', 'законодательство', 'доходы']
            },
            {
                id: 'news-10',
                title: 'Туристический поток в Беларуси: влияние на рынок аренды',
                content: 'Увеличение туристического потока в Беларуси положительно влияет на рынок посуточной аренды. Туристы из разных стран выбирают квартиры вместо отелей за комфорт и доступность. Особенно популярны студии и однокомнатные квартиры для пар и небольших групп. Развитие туризма создает новые возможности для арендодателей.',
                excerpt: 'Увеличение туристического потока в Беларуси положительно влияет на рынок посуточной аренды...',
                image: createNewsImage('Туризм', '#0891B2', '#0E7490'),
                category: 'Рынок недвижимости',
                author: 'Администратор',
                publishedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(), // 12 дней назад
                views: 1670,
                tags: ['туризм', 'рынок', 'тренды']
            },
            {
                id: 'news-11',
                title: 'Умный дом в арендованном жилье: новые возможности',
                content: 'Технологии умного дома становятся все более популярными в посуточной аренде. Умные замки, термостаты, системы освещения и безопасности делают пребывание гостей более комфортным, а управление для владельцев - более удобным. Автоматизация процессов позволяет экономить время и ресурсы.',
                excerpt: 'Технологии умного дома становятся все более популярными в посуточной аренде...',
                image: createNewsImage('Умный дом', '#4C1D95', '#5B21B6'),
                category: 'Технологии',
                author: 'Администратор',
                publishedAt: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000).toISOString(), // 13 дней назад
                views: 1450,
                tags: ['технологии', 'умный дом', 'автоматизация']
            },
            {
                id: 'news-12',
                title: 'Особенности аренды для бизнес-путешественников',
                content: 'Бизнес-путешественники предъявляют особые требования к арендуемому жилью: быстрый интернет, рабочий стол, тишина, удобное расположение рядом с деловыми центрами. Многие предпочитают квартиры с возможностью длительного проживания. Создание условий для работы становится конкурентным преимуществом для арендодателей.',
                excerpt: 'Бизнес-путешественники предъявляют особые требования к арендуемому жилью...',
                image: createNewsImage('Бизнес-аренда', '#1F2937', '#111827'),
                category: 'Бизнес',
                author: 'Администратор',
                publishedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 дней назад
                views: 980,
                tags: ['бизнес', 'деловые поездки', 'особенности']
            },
            {
                id: 'news-13',
                title: 'Карантин и аренда: изменения в правилах',
                content: 'В связи с изменениями в санитарных требованиях были обновлены правила уборки и дезинфекции в арендуемых квартирах. Теперь между гостями требуется более тщательная уборка и проветривание. Многие арендодатели увеличили интервалы между бронированиями для обеспечения безопасности.',
                excerpt: 'В связи с изменениями в санитарных требованиях были обновлены правила уборки...',
                image: createNewsImage('Карантин', '#78350F', '#92400E'),
                category: 'Безопасность',
                author: 'Администратор',
                publishedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 дней назад
                views: 2100,
                tags: ['безопасность', 'здоровье', 'правила']
            },
            {
                id: 'news-14',
                title: 'Виртуальные туры: новый стандарт в аренде',
                content: 'Виртуальные туры 360° становятся стандартом для качественных объявлений о посуточной аренде. Они позволяют гостям детально ознакомиться с квартирой перед бронированием, что увеличивает доверие и снижает количество отмен. Создание виртуального тура стало доступным благодаря развитию технологий.',
                excerpt: 'Виртуальные туры 360° становятся стандартом для качественных объявлений...',
                image: createNewsImage('Виртуальные туры', '#0F766E', '#134E4A'),
                category: 'Технологии',
                author: 'Администратор',
                publishedAt: new Date(Date.now() - 16 * 24 * 60 * 60 * 1000).toISOString(), // 16 дней назад
                views: 1320,
                tags: ['технологии', 'виртуальные туры', 'маркетинг']
            },
            {
                id: 'news-15',
                title: 'Пет-френдли аренда: квартиры для путешественников с животными',
                content: 'Все больше арендодателей разрешают размещение с домашними животными. Это расширяет целевую аудиторию и увеличивает доходы. Для успешной аренды с животными важно продумать покрытие полов, наличие двора или парка рядом, и четко прописать правила в объявлении.',
                excerpt: 'Все больше арендодателей разрешают размещение с домашними животными...',
                image: createNewsImage('Животные', '#7C2D12', '#991B1B'),
                category: 'Советы',
                author: 'Администратор',
                publishedAt: new Date(Date.now() - 17 * 24 * 60 * 60 * 1000).toISOString(), // 17 дней назад
                views: 1890,
                tags: ['животные', 'советы', 'особенности']
            },
            {
                id: 'news-16',
                title: 'Долгосрочная аренда vs посуточная: сравнительный анализ',
                content: 'Выбор между долгосрочной и посуточной арендой зависит от многих факторов: местоположения, состояния квартиры, готовности к управлению. Посуточная аренда может приносить больше дохода, но требует больше времени и усилий. Долгосрочная аренда более стабильна, но доходы обычно ниже.',
                excerpt: 'Выбор между долгосрочной и посуточной арендой зависит от многих факторов...',
                image: createNewsImage('Сравнение', '#4338CA', '#4F46E5'),
                category: 'Рынок недвижимости',
                author: 'Администратор',
                publishedAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(), // 18 дней назад
                views: 1560,
                tags: ['сравнение', 'анализ', 'решения']
            },
            {
                id: 'news-17',
                title: 'Рейтинговая система: как получить хорошие отзывы',
                content: 'Получение положительных отзывов от гостей критически важно для успешной посуточной аренды. Для этого важно поддерживать чистоту, обеспечивать заявленные удобства, быстро реагировать на запросы гостей и создавать приятную атмосферу. Хорошие отзывы повышают рейтинг и привлекают больше гостей.',
                excerpt: 'Получение положительных отзывов от гостей критически важно для успешной аренды...',
                image: createNewsImage('Отзывы', '#B45309', '#D97706'),
                category: 'Советы',
                author: 'Администратор',
                publishedAt: new Date(Date.now() - 19 * 24 * 60 * 60 * 1000).toISOString(), // 19 дней назад
                views: 1780,
                tags: ['отзывы', 'рейтинг', 'советы']
            },
            {
                id: 'news-18',
                title: 'Мобильные приложения для управления арендой',
                content: 'Современные мобильные приложения упрощают управление посуточной арендой: автоматизация бронирований, управление календарем, общение с гостями, управление финансами. Это экономит время и позволяет эффективно управлять несколькими объектами недвижимости.',
                excerpt: 'Современные мобильные приложения упрощают управление посуточной арендой...',
                image: createNewsImage('Мобильные приложения', '#1E3A8A', '#1E40AF'),
                category: 'Технологии',
                author: 'Администратор',
                publishedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(), // 20 дней назад
                views: 1230,
                tags: ['технологии', 'мобильные приложения', 'управление']
            },
            {
                id: 'news-19',
                title: 'Экономика совместного потребления в недвижимости',
                content: 'Экономика совместного потребления (sharing economy) трансформирует рынок недвижимости. Посуточная аренда является частью этой тенденции, позволяя эффективнее использовать жилье. Это создает новые возможности для владельцев недвижимости и более доступные варианты для путешественников.',
                excerpt: 'Экономика совместного потребления трансформирует рынок недвижимости...',
                image: createNewsImage('Совместное потребление', '#065F46', '#047857'),
                category: 'Рынок недвижимости',
                author: 'Администратор',
                publishedAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(), // 21 день назад
                views: 990,
                tags: ['экономика', 'тренды', 'рынок']
            },
            {
                id: 'news-20',
                title: 'Инвестиции в недвижимость для аренды: перспективы',
                content: 'Инвестиции в недвижимость для посуточной аренды остаются привлекательными в Беларуси. При правильном выборе объекта и управлении можно получить хорошую доходность. Важно учитывать местоположение, состояние объекта, конкурентную среду и перспективы развития района.',
                excerpt: 'Инвестиции в недвижимость для посуточной аренды остаются привлекательными...',
                image: createNewsImage('Инвестиции', '#7C2D12', '#92400E'),
                category: 'Инвестиции',
                author: 'Администратор',
                publishedAt: new Date(Date.now() - 22 * 24 * 60 * 60 * 1000).toISOString(), // 22 дня назад
                views: 1670,
                tags: ['инвестиции', 'недвижимость', 'перспективы']
            }
        ];
        localStorage.setItem(NEWS_STORAGE_KEY, JSON.stringify(sampleNews));
        return sampleNews;
    }
    return existingNews;
}

// Получить все новости
function getAllNews() {
    try {
        const news = JSON.parse(localStorage.getItem(NEWS_STORAGE_KEY) || '[]');
        return news.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
    } catch (error) {
        console.error('Ошибка получения новостей:', error);
        return [];
    }
}

// Получить новость по ID
function getNewsById(id) {
    try {
        const news = getAllNews();
        return news.find(n => n.id === id) || null;
    } catch (error) {
        console.error('Ошибка получения новости:', error);
        return null;
    }
}

// Получить новости по категории
function getNewsByCategory(category) {
    const news = getAllNews();
    return news.filter(n => n.category === category);
}

// Получить последние новости
function getLatestNews(limit = 6) {
    const news = getAllNews();
    return news.slice(0, limit);
}

// Создать новость
function createNews(newsData) {
    try {
        const news = getAllNews();
        const imageUrl = newsData.image || createNewsImage(newsData.title || 'Новость', '#3B82F6', '#8B5CF6');
        const newNews = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            title: newsData.title || '',
            content: newsData.content || '',
            excerpt: newsData.excerpt || (newsData.content ? newsData.content.substring(0, 150) + '...' : ''),
            image: imageUrl,
            category: newsData.category || 'Общее',
            author: newsData.author || 'Администратор',
            publishedAt: newsData.publishedAt || new Date().toISOString(),
            views: 0,
            tags: newsData.tags || []
        };
        
        news.unshift(newNews); // Добавляем в начало
        localStorage.setItem(NEWS_STORAGE_KEY, JSON.stringify(news));
        return { success: true, news: newNews };
    } catch (error) {
        console.error('Ошибка создания новости:', error);
        return { success: false, error: error.message };
    }
}

// Автоматическое добавление новых новостей (имитация поступления новостей)
function addNewNewsAutomatically() {
    try {
        const news = getAllNews();
        
        // Новости для автоматического добавления
        const newNewsTemplates = [
            {
                title: 'Новые удобства в арендуемых квартирах',
                content: 'Арендодатели все чаще добавляют современные удобства: кофемашины, проекторы, игровые приставки, фитнес-оборудование. Это повышает конкурентоспособность объявлений и удовлетворенность гостей. Инвестиции в удобства окупаются за счет увеличения бронирований и более высоких цен.',
                category: 'Советы',
                tags: ['удобства', 'технологии', 'конкуренция'],
                colors: ['#6366F1', '#8B5CF6']
            },
            {
                title: 'Страхование арендуемого жилья: новые возможности',
                content: 'Страховые компании предлагают специальные программы для посуточной аренды, которые покрывают ущерб, причиненный гостями, и защищают от финансовых потерь. Это дает арендодателям уверенность и позволяет более гибко работать с различными категориями гостей.',
                category: 'Безопасность',
                tags: ['страхование', 'безопасность', 'защита'],
                colors: ['#059669', '#0D9488']
            },
            {
                title: 'Развитие инфраструктуры в новых районах',
                content: 'Развитие инфраструктуры в новых районах Минска создает новые возможности для посуточной аренды. Современные торговые центры, парки, спортивные объекты привлекают туристов и делают районы более привлекательными для краткосрочной аренды.',
                category: 'Районы',
                tags: ['инфраструктура', 'развитие', 'районы'],
                colors: ['#DC2626', '#EA580C']
            },
            {
                title: 'Экологический туризм и аренда',
                content: 'Рост популярности экологического туризма влияет на рынок аренды. Гости все чаще ищут экологичные варианты проживания: квартиры с солнечными панелями, системами переработки, органическим садом. Это открывает новые ниши для арендодателей.',
                category: 'Экология',
                tags: ['экология', 'туризм', 'устойчивое развитие'],
                colors: ['#047857', '#065F46']
            },
            {
                title: 'Цифровые кошельки в аренде',
                content: 'Использование цифровых кошельков и криптовалют для оплаты аренды становится все более популярным. Это упрощает международные платежи, снижает комиссии и привлекает технологически продвинутых гостей. Платформы интегрируют различные способы оплаты.',
                category: 'Технологии',
                tags: ['платежи', 'технологии', 'цифровизация'],
                colors: ['#7C3AED', '#9333EA']
            }
        ];
        
        // Проверяем, какие новости уже добавлены
        const newsToAdd = newNewsTemplates.filter(template => {
            return !news.some(n => n.title === template.title);
        });
        
        if (newsToAdd.length === 0) return;
        
        // Добавляем случайную новость из шаблонов
        const randomTemplate = newsToAdd[Math.floor(Math.random() * newsToAdd.length)];
        const hoursAgo = Math.floor(Math.random() * 48); // 0-48 часов назад
        
        const newNewsItem = {
            title: randomTemplate.title,
            content: randomTemplate.content,
            excerpt: randomTemplate.content.substring(0, 150) + '...',
            image: createNewsImage(randomTemplate.title, randomTemplate.colors[0], randomTemplate.colors[1]),
            category: randomTemplate.category,
            author: 'Администратор',
            publishedAt: new Date(Date.now() - hoursAgo * 60 * 60 * 1000).toISOString(),
            views: Math.floor(Math.random() * 500),
            tags: randomTemplate.tags
        };
        
        createNews(newNewsItem);
        console.log('Добавлена новая новость:', newNewsItem.title);
        
        return { success: true, news: newNewsItem };
    } catch (error) {
        console.error('Ошибка автоматического добавления новости:', error);
        return { success: false, error: error.message };
    }
}

// Периодическое обновление новостей (каждые 6 часов)
function startNewsAutoUpdate() {
    // Добавляем новую новость сразу при запуске (с вероятностью 30%)
    if (Math.random() < 0.3) {
        addNewNewsAutomatically();
    }
    
    // Устанавливаем интервал для проверки и добавления новых новостей
    setInterval(() => {
        // Проверяем время последнего добавления
        const lastUpdate = localStorage.getItem('newsLastUpdate');
        const now = Date.now();
        const sixHours = 6 * 60 * 60 * 1000;
        
        if (!lastUpdate || (now - parseInt(lastUpdate)) > sixHours) {
            // Добавляем новую новость с вероятностью 50%
            if (Math.random() < 0.5) {
                addNewNewsAutomatically();
                localStorage.setItem('newsLastUpdate', now.toString());
            }
        }
    }, 60 * 60 * 1000); // Проверяем каждый час
}

// Увеличить счетчик просмотров
function incrementNewsViews(newsId) {
    try {
        const news = getAllNews();
        const newsIndex = news.findIndex(n => n.id === newsId);
        if (newsIndex !== -1) {
            news[newsIndex].views = (news[newsIndex].views || 0) + 1;
            localStorage.setItem(NEWS_STORAGE_KEY, JSON.stringify(news));
        }
    } catch (error) {
        console.error('Ошибка увеличения просмотров:', error);
    }
}

// Получить категории новостей
function getNewsCategories() {
    const news = getAllNews();
    const categories = [...new Set(news.map(n => n.category))];
    return categories;
}

// Получить URL изображения новости (с поддержкой localStorage)
function getNewsImageUrl(imageValue) {
    if (!imageValue) return createNewsImage('Новость', '#3B82F6', '#8B5CF6');
    
    // Если это уже валидный URL (http/https/data:image), возвращаем как есть
    const trimmed = String(imageValue).trim();
    if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('data:image')) {
        return trimmed;
    }
    
    // Если это ID, пытаемся получить изображение из localStorage
    try {
        const uploads = JSON.parse(localStorage.getItem('imageUploads') || '[]');
        const upload = uploads.find(u => u.id === imageValue || u.id === trimmed);
        if (upload && upload.data) {
            return upload.data; // base64 строка
        }
    } catch (error) {
        console.error('Ошибка получения изображения из localStorage:', error);
    }
    
    return createNewsImage('Новость', '#3B82F6', '#8B5CF6');
}

// Отобразить список новостей
function displayNewsList(containerId, filterCategory = null) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    let news = getAllNews();
    if (filterCategory) {
        news = news.filter(n => n.category === filterCategory);
    }
    
    if (news.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 2rem; color: var(--text-secondary);">Новостей пока нет</p>';
        return;
    }
    
    container.innerHTML = news.map(newsItem => {
        const publishedDate = new Date(newsItem.publishedAt);
        const daysAgo = Math.floor((Date.now() - publishedDate.getTime()) / (1000 * 60 * 60 * 24));
        const hoursAgo = Math.floor((Date.now() - publishedDate.getTime()) / (1000 * 60 * 60));
        let dateText = '';
        if (daysAgo === 0) {
            dateText = hoursAgo === 0 ? 'Только что' : hoursAgo === 1 ? '1 час назад' : `${hoursAgo} часов назад`;
        } else if (daysAgo === 1) {
            dateText = 'Вчера';
        } else {
            dateText = `${daysAgo} дней назад`;
        }
        
        const imageUrl = getNewsImageUrl(newsItem.image);
        
        return `
            <article class="news-card" style="background: var(--bg-primary); border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); transition: transform 0.2s, box-shadow 0.2s; cursor: pointer;" 
                     onmouseover="this.style.transform='translateY(-4px)'; this.style.boxShadow='0 4px 16px rgba(0,0,0,0.15)'"
                     onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 8px rgba(0,0,0,0.1)'"
                     onclick="window.location.href='news-detail.html?id=${newsItem.id}'">
                <div style="position: relative; width: 100%; padding-top: 56.25%; overflow: hidden; background: var(--bg-secondary);">
                    <img src="${imageUrl}" alt="${newsItem.title}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover;" onerror="this.src='${createNewsImage(newsItem.title, '#3B82F6', '#8B5CF6')}'">
                    <div style="position: absolute; top: 1rem; left: 1rem; background: var(--primary-color); color: white; padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.85rem; font-weight: 600;">
                        ${newsItem.category}
                    </div>
                </div>
                <div style="padding: 1.5rem;">
                    <h3 style="margin: 0 0 0.75rem 0; color: var(--text-primary); font-size: 1.25rem; font-weight: 600; line-height: 1.4;">
                        ${newsItem.title}
                    </h3>
                    <p style="margin: 0 0 1rem 0; color: var(--text-secondary); line-height: 1.6; font-size: 0.95rem;">
                        ${newsItem.excerpt || newsItem.content.substring(0, 150) + '...'}
                    </p>
                    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
                        <div style="display: flex; align-items: center; gap: 1rem; font-size: 0.85rem; color: var(--text-secondary);">
                            <span>${dateText}</span>
                            <span>•</span>
                            <span>${newsItem.views || 0} просмотров</span>
                        </div>
                        ${newsItem.tags && newsItem.tags.length > 0 ? `
                            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                                ${newsItem.tags.slice(0, 3).map(tag => `
                                    <span style="background: var(--bg-secondary); padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.75rem; color: var(--text-secondary);">
                                        #${tag}
                                    </span>
                                `).join('')}
                            </div>
                        ` : ''}
                    </div>
                </div>
            </article>
        `;
    }).join('');
}

// Отобразить детали новости
function displayNewsDetail(newsId, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const news = getNewsById(newsId);
    if (!news) {
        container.innerHTML = '<p>Новость не найдена</p>';
        return;
    }
    
    // Увеличиваем счетчик просмотров
    incrementNewsViews(newsId);
    
    const publishedDate = new Date(news.publishedAt);
    const dateText = publishedDate.toLocaleDateString('ru-RU', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    
    container.innerHTML = `
        <article class="news-detail">
            <div style="margin-bottom: 2rem;">
                <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem; flex-wrap: wrap;">
                    <span style="background: var(--primary-color); color: white; padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.9rem; font-weight: 600;">
                        ${news.category}
                    </span>
                    <span style="color: var(--text-secondary); font-size: 0.9rem;">${dateText}</span>
                    <span style="color: var(--text-secondary); font-size: 0.9rem;">•</span>
                    <span style="color: var(--text-secondary); font-size: 0.9rem;">${news.views || 0} просмотров</span>
                </div>
                <h1 style="margin: 0 0 1.5rem 0; color: var(--text-primary); font-size: 2.5rem; font-weight: 700; line-height: 1.2;">
                    ${news.title}
                </h1>
                ${news.tags && news.tags.length > 0 ? `
                    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1.5rem;">
                        ${news.tags.map(tag => `
                            <span style="background: var(--bg-secondary); padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.85rem; color: var(--text-secondary);">
                                #${tag}
                            </span>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
            
            <div style="position: relative; width: 100%; padding-top: 56.25%; overflow: hidden; background: var(--bg-secondary); border-radius: 12px; margin-bottom: 2rem;">
                <img src="${getNewsImageUrl(news.image)}" alt="${news.title}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover;" onerror="this.src='${createNewsImage(news.title, '#3B82F6', '#8B5CF6')}'">
            </div>
            
            <div style="max-width: 800px; margin: 0 auto;">
                <div style="color: var(--text-primary); line-height: 1.8; font-size: 1.1rem; white-space: pre-line;">
                    ${news.content}
                </div>
                
                <div style="margin-top: 3rem; padding-top: 2rem; border-top: 2px solid var(--border-color);">
                    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
                        <div>
                            <p style="margin: 0; color: var(--text-secondary); font-size: 0.9rem;">Автор: <strong>${news.author}</strong></p>
                        </div>
                        <a href="news.html" class="btn btn-secondary">← Вернуться к новостям</a>
                    </div>
                </div>
            </div>
        </article>
    `;
}

// Отобразить последние новости (для главной страницы)
function displayLatestNews(containerId, limit = 3) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const news = getLatestNews(limit);
    if (news.length === 0) return;
    
    container.innerHTML = `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem;">
            ${news.map(newsItem => {
                const publishedDate = new Date(newsItem.publishedAt);
                const daysAgo = Math.floor((Date.now() - publishedDate.getTime()) / (1000 * 60 * 60 * 24));
                const dateText = daysAgo === 0 ? 'Сегодня' : daysAgo === 1 ? 'Вчера' : `${daysAgo} дней назад`;
                
                return `
                    <article class="news-card" style="background: var(--bg-primary); border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); transition: transform 0.2s; cursor: pointer;"
                             onmouseover="this.style.transform='translateY(-4px)'"
                             onmouseout="this.style.transform='translateY(0)'"
                             onclick="window.location.href='news-detail.html?id=${newsItem.id}'">
                        <div style="position: relative; width: 100%; padding-top: 56.25%; overflow: hidden; background: var(--bg-secondary);">
                            <img src="${getNewsImageUrl(newsItem.image)}" alt="${newsItem.title}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover;" onerror="this.src='${createNewsImage(newsItem.title, '#3B82F6', '#8B5CF6')}'">
                            <div style="position: absolute; top: 0.75rem; left: 0.75rem; background: var(--primary-color); color: white; padding: 0.4rem 0.8rem; border-radius: 20px; font-size: 0.75rem; font-weight: 600;">
                                ${newsItem.category}
                            </div>
                        </div>
                        <div style="padding: 1.25rem;">
                            <h4 style="margin: 0 0 0.5rem 0; color: var(--text-primary); font-size: 1.1rem; font-weight: 600; line-height: 1.3;">
                                ${newsItem.title}
                            </h4>
                            <p style="margin: 0 0 0.75rem 0; color: var(--text-secondary); line-height: 1.5; font-size: 0.9rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
                                ${newsItem.excerpt || newsItem.content.substring(0, 100) + '...'}
                            </p>
                            <div style="font-size: 0.8rem; color: var(--text-secondary);">
                                ${dateText} • ${newsItem.views || 0} просмотров
                            </div>
                        </div>
                    </article>
                `;
            }).join('')}
        </div>
    `;
}

// Экспорт функций для глобального использования
if (typeof window !== 'undefined') {
    window.initNews = initNews;
    window.getAllNews = getAllNews;
    window.getNewsById = getNewsById;
    window.getNewsByCategory = getNewsByCategory;
    window.getLatestNews = getLatestNews;
    window.createNews = createNews;
    window.incrementNewsViews = incrementNewsViews;
    window.getNewsCategories = getNewsCategories;
    window.displayNewsList = displayNewsList;
    window.displayNewsDetail = displayNewsDetail;
    window.displayLatestNews = displayLatestNews;
    window.addNewNewsAutomatically = addNewNewsAutomatically;
    window.startNewsAutoUpdate = startNewsAutoUpdate;
    window.createNewsImage = createNewsImage;
    window.getNewsImageUrl = getNewsImageUrl;
    
    // Инициализация при загрузке
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            initNews();
            startNewsAutoUpdate();
        });
    } else {
        initNews();
        startNewsAutoUpdate();
    }
}

