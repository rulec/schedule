(function () {
    var START_DATE_ISO = '2026-12-09';
    var MONTHS_TO_SHOW = 3;
    var MONTH_NAMES = [
        'Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень',
        'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'
    ];

    // Формат "місяць-день" (місяць 0..11)
    var HOLIDAY_OFF_KEYS = {
        '0-1': true,   // 1 січня
        '0-2': true,   // 2 січня
        '0-3': true,   // 3 січня
        '11-25': true, // 25 грудня
        '11-31': true  // 31 грудня
    };

    var calendarsEl = document.getElementById('calendars');
    var selectedCounterEl = document.getElementById('selected-counter');
    var selectedDays = new Set();

    function parseYMD(iso) {
        var parts = iso.split('-');
        return {
            y: parseInt(parts[0], 10),
            m: parseInt(parts[1], 10) - 1,
            d: parseInt(parts[2], 10)
        };
    }

    function dayIndexUTC(y, m, d) {
        return Math.floor(Date.UTC(y, m, d) / 86400000);
    }

    function isWeekendIndex(idx) {
        var mod = ((idx + 4) % 7 + 7) % 7;
        return mod === 6 || mod === 0; // Сб або Нд
    }

    function isHolidayOff(month, day) {
        return Boolean(HOLIDAY_OFF_KEYS[month + '-' + day]);
    }

    function updateSelectedCounter() {
        if (!selectedCounterEl) return;
        selectedCounterEl.innerHTML = 'Обрано днів: <strong>' + selectedDays.size + '</strong>';
    }

    function syncSelectedClasses() {
        var dayEls = calendarsEl.querySelectorAll('.day[data-day-idx]');
        for (var i = 0; i < dayEls.length; i++) {
            var el = dayEls[i];
            var idx = Number(el.getAttribute('data-day-idx'));
            if (selectedDays.has(idx)) {
                el.classList.add('selected');
            } else {
                el.classList.remove('selected');
            }
        }
        updateSelectedCounter();
    }

    function handleDayClick(event) {
        var target = event.target.closest('.day[data-day-idx]');
        if (!target) return;

        var dayIdx = Number(target.getAttribute('data-day-idx'));
        var multiSelect = event.ctrlKey || event.metaKey;

        if (multiSelect) {
            if (selectedDays.has(dayIdx)) {
                selectedDays.delete(dayIdx);
            } else {
                selectedDays.add(dayIdx);
            }
        } else {
            var wasOnlySelected = selectedDays.size === 1 && selectedDays.has(dayIdx);
            selectedDays.clear();
            if (!wasOnlySelected) {
                selectedDays.add(dayIdx);
            }
        }

        syncSelectedClasses();
    }

    calendarsEl.addEventListener('click', handleDayClick);

    function renderSchedule() {
        var ymd = parseYMD(START_DATE_ISO);
        var startIdx = dayIndexUTC(ymd.y, ymd.m, ymd.d);
        var now = new Date();
        var todayIdx = dayIndexUTC(now.getFullYear(), now.getMonth(), now.getDate());

        calendarsEl.innerHTML = '';

        for (var i = 0; i < MONTHS_TO_SHOW; i++) {
            var totalM = ymd.y * 12 + ymd.m + i;
            var year = Math.floor(totalM / 12);
            var month = ((totalM % 12) + 12) % 12;

            var daysCount = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
            var firstDow = new Date(Date.UTC(year, month, 1)).getUTCDay();
            var emptyCells = (firstDow + 6) % 7;

            var workCount = 0;
            var weekendOffCount = 0;

            var card = document.createElement('div');
            card.className = 'month-card';

            var header = document.createElement('div');
            header.className = 'month-header';

            var weekdays = document.createElement('div');
            weekdays.className = 'weekdays';
            weekdays.innerHTML = '<div>Пн</div><div>Вт</div><div>Ср</div><div>Чт</div><div>Пт</div><div>Сб</div><div>Нд</div>';

            var grid = document.createElement('div');
            grid.className = 'days-grid';

            for (var e = 0; e < emptyCells; e++) {
                var emptyDiv = document.createElement('div');
                emptyDiv.className = 'day empty';
                grid.appendChild(emptyDiv);
            }

            for (var day = 1; day <= daysCount; day++) {
                var curIdx = dayIndexUTC(year, month, day);
                var diff = curIdx - startIdx;
                var cyclePos = ((diff % 4) + 4) % 4;
                var isWork = cyclePos < 2;
                var beforeStart = diff < 0;
                var isHoliday = isHolidayOff(month, day);
                var isWeekend = isWeekendIndex(curIdx);

                var dayDiv = document.createElement('div');
                dayDiv.className = 'day';
                dayDiv.setAttribute('data-day-idx', String(curIdx));

                if (beforeStart) {
                    dayDiv.classList.add('before-start');
                }
                if (curIdx === todayIdx) {
                    dayDiv.classList.add('today');
                }
                if (selectedDays.has(curIdx)) {
                    dayDiv.classList.add('selected');
                }

                var subLabel = '';

                if (isHoliday || (!isWork && isWeekend)) {
                    dayDiv.classList.add('weekend-off');
                    subLabel = isHoliday ? 'Свят' : 'Вих';
                    if (!beforeStart) weekendOffCount++;
                } else if (isWork) {
                    dayDiv.classList.add('work');
                    subLabel = 'Роб';
                    if (!beforeStart) workCount++;
                } else {
                    dayDiv.classList.add('off');
                    subLabel = 'Вих';
                }

                dayDiv.innerHTML = '<span>' + day + '</span><span class="day-label">' + subLabel + '</span>';
                grid.appendChild(dayDiv);
            }

            header.innerHTML =
                '<div class="month-title">' + MONTH_NAMES[month] + ' ' + year + '</div>' +
                '<div class="month-stats">' +
                    'Змін: <strong>' + workCount + '</strong><br>' +
                    'Вих. (вікенд/свята): <strong>' + weekendOffCount + '</strong>' +
                '</div>';

            card.appendChild(header);
            card.appendChild(weekdays);
            card.appendChild(grid);
            calendarsEl.appendChild(card);
        }

        updateSelectedCounter();
    }

    renderSchedule();
})();
