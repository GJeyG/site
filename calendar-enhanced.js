// ========== УЛУЧШЕННЫЙ КАЛЕНДАРЬ ==========

// Глобальные переменные для выбора диапазона дат
let selectedStartDate = null;
let selectedEndDate = null;
let isSelectingRange = false;
let calendarListingId = null;

// Загрузка улучшенного календаря с несколькими месяцами
function loadEnhancedAvailabilityCalendar(listingId, monthsToShow = 3, enableRangeSelection = false) {
    const container = document.getElementById('availabilityCalendar');
    if (!container) return;
    
    const listing = getListingById(listingId);
    if (!listing) return;
    
    calendarListingId = listingId;
    isSelectingRange = enableRangeSelection;
    selectedStartDate = null;
    selectedEndDate = null;
    
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    const listingBookings = bookings.filter(b => b.listingId === listingId);
    
    // Получить все забронированные даты (только подтвержденные)
    const bookedDates = new Set();
    listingBookings.forEach(booking => {
        if (booking.status === 'cancelled' || booking.status === 'pending') return;
        const checkIn = new Date(booking.checkIn);
        const checkOut = new Date(booking.checkOut);
        const current = new Date(checkIn);
        while (current <= checkOut) {
            bookedDates.add(current.toISOString().split('T')[0]);
            current.setDate(current.getDate() + 1);
        }
    });
    
    const today = new Date();
    const calendarContainer = document.createElement('div');
    calendarContainer.className = 'enhanced-calendar';
    calendarContainer.style.cssText = 'display: flex; flex-direction: column; gap: 2rem;';
    
    // Если включен выбор диапазона, добавляем информацию
    if (enableRangeSelection) {
        const rangeInfo = document.createElement('div');
        rangeInfo.className = 'calendar-range-info';
        rangeInfo.style.cssText = 'padding: 1rem; background: var(--bg-secondary); border-radius: 8px; border: 1px solid var(--border-color); margin-bottom: 1rem;';
        rangeInfo.innerHTML = `
            <p style="color: var(--text-primary); margin-bottom: 0.5rem;"><strong>Выберите диапазон дат:</strong></p>
            <p style="color: var(--text-secondary); font-size: 0.9rem;">Нажмите на дату заезда, затем на дату выезда</p>
            <div id="selectedRangeDisplay" style="margin-top: 0.75rem; padding: 0.75rem; background: var(--bg-primary); border-radius: 6px; border: 1px solid var(--border-color);">
                <span style="color: var(--text-secondary);">Диапазон не выбран</span>
            </div>
        `;
        calendarContainer.appendChild(rangeInfo);
    }
    
    // Создаем календари для нескольких месяцев
    for (let monthOffset = 0; monthOffset < monthsToShow; monthOffset++) {
        const currentMonth = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
        const monthCalendar = createMonthCalendar(currentMonth, bookedDates, today, enableRangeSelection);
        calendarContainer.appendChild(monthCalendar);
    }
    
    container.innerHTML = '';
    container.appendChild(calendarContainer);
    
    // Обновляем отображение выбранного диапазона
    updateRangeDisplay();
}

// Создание календаря для одного месяца
function createMonthCalendar(monthDate, bookedDates, today, enableRangeSelection = false) {
    const monthContainer = document.createElement('div');
    monthContainer.className = 'month-calendar';
    monthContainer.style.cssText = 'background: var(--bg-secondary); padding: 1.5rem; border-radius: 8px; border: 1px solid var(--border-color);';
    
    const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 
                       'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    
    const month = monthDate.getMonth();
    const year = monthDate.getFullYear();
    
    // Заголовок месяца
    const header = document.createElement('h4');
    header.textContent = `${monthNames[month]} ${year}`;
    header.style.cssText = 'color: var(--primary-color); font-weight: 600; margin-bottom: 1rem; font-size: 1.25rem;';
    monthContainer.appendChild(header);
    
    const calendar = document.createElement('div');
    calendar.className = 'calendar';
    calendar.style.cssText = 'display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.5rem;';
    
    // Заголовки дней недели
    const weekDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    weekDays.forEach(day => {
        const header = document.createElement('div');
        header.className = 'calendar-header';
        header.textContent = day;
        header.style.cssText = 'text-align: center; font-weight: 600; color: var(--primary-color); padding: 0.5rem;';
        calendar.appendChild(header);
    });
    
    // Первый день месяца
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - startDate.getDay() + (startDate.getDay() === 0 ? -6 : 1));
    
    // Заполнить календарь
    const current = new Date(startDate);
    for (let i = 0; i < 42; i++) {
        const dayEl = document.createElement('div');
        dayEl.className = 'calendar-day';
        
        const dateStr = current.toISOString().split('T')[0];
        const isCurrentMonth = current.getMonth() === month;
        const isToday = dateStr === today.toISOString().split('T')[0];
        const isBooked = bookedDates.has(dateStr);
        const isPast = current < today && !isToday;
        
        // Проверка выбранного диапазона
        const isInSelectedRange = isDateInSelectedRange(dateStr);
        const isStartDate = selectedStartDate === dateStr;
        const isEndDate = selectedEndDate === dateStr;
        
        if (!isCurrentMonth) {
            dayEl.classList.add('other-month');
            dayEl.style.opacity = '0.3';
        }
        if (isToday) {
            dayEl.classList.add('today');
            dayEl.style.borderColor = 'var(--primary-color)';
            dayEl.style.borderWidth = '2px';
            dayEl.style.fontWeight = '700';
        }
        if (isBooked) {
            dayEl.classList.add('booked');
            dayEl.title = 'Занято';
            dayEl.style.backgroundColor = '#fee2e2';
            dayEl.style.color = '#991b1b';
            dayEl.style.cursor = 'not-allowed';
        } else if (!isPast && isCurrentMonth) {
            dayEl.classList.add('available');
            dayEl.title = 'Доступно';
            if (enableRangeSelection && !isBooked) {
                dayEl.style.cursor = 'pointer';
                dayEl.addEventListener('click', () => handleDateClick(dateStr, isBooked, isPast));
            }
            
            // Стилизация выбранного диапазона
            if (isInSelectedRange) {
                dayEl.style.backgroundColor = '#dbeafe';
                dayEl.style.color = '#1e40af';
            } else if (!isBooked) {
                dayEl.style.backgroundColor = '#dcfce7';
                dayEl.style.color = '#166534';
            }
            
            if (isStartDate || isEndDate) {
                dayEl.style.backgroundColor = 'var(--primary-color)';
                dayEl.style.color = '#ffffff';
                dayEl.style.fontWeight = '700';
            }
        } else if (isPast) {
            dayEl.style.opacity = '0.5';
            dayEl.title = 'Прошедшая дата';
            dayEl.style.cursor = 'not-allowed';
        }
        
        dayEl.style.cssText += 'aspect-ratio: 1; display: flex; align-items: center; justify-content: center; border: 1px solid var(--border-color); border-radius: 4px; transition: all 0.2s; background-color: var(--bg-primary); color: var(--text-primary); font-weight: 500;';
        dayEl.textContent = current.getDate();
        dayEl.setAttribute('data-date', dateStr);
        calendar.appendChild(dayEl);
        
        current.setDate(current.getDate() + 1);
    }
    
    monthContainer.appendChild(calendar);
    return monthContainer;
}

// Обработка клика по дате
function handleDateClick(dateStr, isBooked, isPast) {
    if (isBooked || isPast || !isSelectingRange) return;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const clickedDate = new Date(dateStr);
    clickedDate.setHours(0, 0, 0, 0);
    
    // Нельзя выбирать прошедшие даты
    if (clickedDate < today) return;
    
    if (!selectedStartDate || (selectedStartDate && selectedEndDate)) {
        // Начинаем новый выбор
        selectedStartDate = dateStr;
        selectedEndDate = null;
    } else if (selectedStartDate && !selectedEndDate) {
        // Завершаем выбор
        const start = new Date(selectedStartDate);
        const end = new Date(dateStr);
        
        if (end < start) {
            // Если конечная дата раньше начальной, меняем их местами
            selectedEndDate = selectedStartDate;
            selectedStartDate = dateStr;
        } else if (end.getTime() === start.getTime()) {
            // Если выбрана одна и та же дата, сбрасываем выбор
            selectedStartDate = null;
            selectedEndDate = null;
        } else {
            selectedEndDate = dateStr;
        }
        
        // Проверяем доступность диапазона
        if (selectedStartDate && selectedEndDate) {
            const allBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
            const conflictingBookings = allBookings.filter(b => {
                if (b.listingId !== calendarListingId || b.status === 'cancelled' || b.status === 'pending') return false;
                const bCheckIn = new Date(b.checkIn);
                const bCheckOut = new Date(b.checkOut);
                const newCheckIn = new Date(selectedStartDate);
                const newCheckOut = new Date(selectedEndDate);
                return (newCheckIn <= bCheckOut && newCheckOut >= bCheckIn);
            });
            
            if (conflictingBookings.length > 0) {
                alert('Выбранный диапазон дат недоступен. Пожалуйста, выберите другой период.');
                selectedStartDate = null;
                selectedEndDate = null;
                updateRangeDisplay();
                reloadCalendar();
                return;
            }
        }
        
        // Обновляем поля формы, если они есть
        const checkInInput = document.getElementById('checkIn');
        const checkOutInput = document.getElementById('checkOut');
        if (checkInInput && selectedStartDate) {
            checkInInput.value = selectedStartDate;
            // Триггерим событие change для обновления цены
            checkInInput.dispatchEvent(new Event('change', { bubbles: true }));
        }
        if (checkOutInput && selectedEndDate) {
            checkOutInput.value = selectedEndDate;
            // Обновляем минимальную дату для выезда
            const nextDay = new Date(selectedStartDate);
            nextDay.setDate(nextDay.getDate() + 1);
            checkOutInput.min = nextDay.toISOString().split('T')[0];
            // Триггерим событие change для обновления цены
            checkOutInput.dispatchEvent(new Event('change', { bubbles: true }));
        }
    }
    
    updateRangeDisplay();
    reloadCalendar();
}

// Проверка, находится ли дата в выбранном диапазоне
function isDateInSelectedRange(dateStr) {
    if (!selectedStartDate || !selectedEndDate) return false;
    const date = new Date(dateStr);
    const start = new Date(selectedStartDate);
    const end = new Date(selectedEndDate);
    return date >= start && date <= end;
}

// Обновление отображения выбранного диапазона
function updateRangeDisplay() {
    const displayEl = document.getElementById('selectedRangeDisplay');
    if (!displayEl) return;
    
    if (selectedStartDate && selectedEndDate) {
        const start = new Date(selectedStartDate);
        const end = new Date(selectedEndDate);
        const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
        displayEl.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
                <div>
                    <strong style="color: var(--primary-color);">Заезд:</strong> 
                    <span style="color: var(--text-primary);">${start.toLocaleDateString('ru-RU')}</span>
                </div>
                <div>
                    <strong style="color: var(--primary-color);">Выезд:</strong> 
                    <span style="color: var(--text-primary);">${end.toLocaleDateString('ru-RU')}</span>
                </div>
                <div>
                    <strong style="color: var(--primary-color);">Ночей:</strong> 
                    <span style="color: var(--text-primary);">${nights}</span>
                </div>
            </div>
        `;
    } else if (selectedStartDate) {
        const start = new Date(selectedStartDate);
        displayEl.innerHTML = `
            <div>
                <strong style="color: var(--primary-color);">Заезд:</strong> 
                <span style="color: var(--text-primary);">${start.toLocaleDateString('ru-RU')}</span>
                <span style="color: var(--text-secondary); margin-left: 1rem;">Выберите дату выезда</span>
            </div>
        `;
    } else {
        displayEl.innerHTML = '<span style="color: var(--text-secondary);">Диапазон не выбран</span>';
    }
}

// Перезагрузка календаря
function reloadCalendar() {
    if (calendarListingId) {
        const container = document.getElementById('availabilityCalendar');
        if (container) {
            const monthsToShow = 3; // Можно сделать настраиваемым
            loadEnhancedAvailabilityCalendar(calendarListingId, monthsToShow, isSelectingRange);
        }
    }
}

// Экспорт функций в глобальную область видимости
if (typeof window !== 'undefined') {
    window.loadEnhancedAvailabilityCalendar = loadEnhancedAvailabilityCalendar;
    window.createMonthCalendar = createMonthCalendar;
    window.handleDateClick = handleDateClick;
    window.isDateInSelectedRange = isDateInSelectedRange;
    window.updateRangeDisplay = updateRangeDisplay;
    window.reloadCalendar = reloadCalendar;
}

