(function () {
    var START_DATE_ISO = '2026-12-09';
    var MONTHS_TO_SHOW = 3;
    var MONTH_NAMES = [
        'Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень',
        'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'
    ];

    var startDateText = document.getElementById('startDateText');
    var calendarsEl = document.getElementById('calendars');

    function parseYMD(iso) {
        var parts = iso.split('-');
        return {
            y: parseInt(parts[0], 10),
            m: parseInt(parts[1], 10) - 1,
            d: parseInt(parts[2], 10)
        };
    }

    function formatUA(ymd) {
        var dd = String(ymd.d).padStart(2, '0');
        var mm = String(ymd.m + 1).padStart(2, '0');
        return dd + '.' + mm + '.' + ymd.y;
    }

    function dayIndexUTC(y, m, d) {
        return Math.floor(Date.UTC(y, m, d) / 86400000);
    }

    function isWeekdayIndex(idx) {
        var mod = ((idx + 4) % 7 + 7) % 7;
        return mod >= 1 && mod <= 5;
    }

    function renderSchedule() {
        var ymd = parseYMD(START_DATE_ISO);
        startDateText.textContent = formatUA(ymd);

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
            var pairsCount = 0;

            var card = document.createElement('div');
            card.className = 'month-card';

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
                var weekday = isWeekdayIndex(curIdx);

                var dayDiv = document.createElement('div');
                dayDiv.className = 'day';

                if (beforeStart) {
                    dayDiv.classList.add('before-start');
                }
                if (curIdx === todayIdx) {
                    dayDiv.classList.add('today');
                }

                var subLabel = '';

                if (isWork) {
                    var firstIdx = cyclePos === 0 ? curIdx : curIdx - 1;
                    var secondIdx = firstIdx + 1;
                    var isPairInWeekdays = isWeekdayIndex(firstIdx) && isWeekdayIndex(secondIdx);

                    if (cyclePos === 0 && isPairInWeekdays && firstIdx >= startIdx) {
                        pairsCount++;
                    }

                    dayDiv.classList.add(isPairInWeekdays ? 'work-weekday-pair' : 'work');
                    subLabel = 'Роб';
                    if (!beforeStart) workCount++;
                } else if (!weekday) {
                    dayDiv.classList.add('weekend-off');
                    subLabel = 'Вих';
                    if (!beforeStart) weekendOffCount++;
                } else {
                    dayDiv.classList.add('off');
                    subLabel = 'Вих';
                }

                dayDiv.innerHTML = '<span>' + day + '</span><span class="day-label">' + subLabel + '</span>';
                grid.appendChild(dayDiv);
            }

            var header = document.createElement('div');
            header.className = 'month-header';
            header.innerHTML =
                '<div class="month-title">' + MONTH_NAMES[month] + ' ' + year + '</div>' +
                '<div class="month-stats">' +
                    'Змін: <strong>' + workCount + '</strong><br>' +
                    'Вих. на вікенд: <strong>' + weekendOffCount + '</strong><br>' +
                    '<span class="pair-stat">Пар у будні: <strong>' + pairsCount + '</strong></span>' +
                '</div>';

            card.appendChild(header);
            card.appendChild(weekdays);
            card.appendChild(grid);
            calendarsEl.appendChild(card);
        }
    }

    renderSchedule();
})();
