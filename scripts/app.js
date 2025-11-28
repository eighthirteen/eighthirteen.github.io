        // 事件数据存储
        let events = JSON.parse(localStorage.getItem('calendarEvents')) || {};
        let selectedDate = null;
        let selectedEvent = null;
        let currentDate = new Date();

        // 修改createDayElement函数
        function createDayElement(day, isOtherMonth, year, month) {
            const dayElement = document.createElement('div');
            dayElement.className = `calendar-day ${isOtherMonth ? 'other-month' : ''}`;
            
            const dayNumber = document.createElement('div');
            dayNumber.className = 'day-number';
            dayNumber.textContent = day;
            dayElement.appendChild(dayNumber);
            
            // 添加真实事件
            if (!isOtherMonth) {
                const dateKey = `${year}-${month + 1}-${day}`;
                const dayEvents = events[dateKey] || [];
                
                dayEvents.forEach(event => {
                    const eventElement = document.createElement('div');
                    eventElement.className = `event ${event.type}`;
                    eventElement.textContent = `${event.startTime} ${event.title}`;
                    eventElement.setAttribute('data-event-id', event.id);
                    eventElement.addEventListener('click', (e) => {
                        e.stopPropagation();
                        showEventDetail(event, dateKey);
                    });
                    dayElement.appendChild(eventElement);
                });
            }
            
            // 添加事件按钮
            const addButton = document.createElement('div');
            addButton.className = 'add-event-btn';
            addButton.innerHTML = '<i class="fas fa-plus"></i>';
            addButton.addEventListener('click', (e) => {
                e.stopPropagation();
                if (!isOtherMonth) {
                    openAddEventModal(day, year, month);
                }
            });
            dayElement.appendChild(addButton);
            
            return dayElement;
        }

        // 打开添加事件模态框
        function openAddEventModal(day, year, month) {
            selectedDate = `${year}-${month + 1}-${day}`;
            document.getElementById('selectedDate').value = selectedDate;
            document.getElementById('eventTitle').value = '';
            document.getElementById('eventType').value = '';
            document.getElementById('eventStartTime').value = '09:00';
            document.getElementById('eventEndTime').value = '10:00';
            document.getElementById('eventDescription').value = '';
            document.getElementById('addEventModal').style.display = 'block';
        }

        // 显示事件详情
        function showEventDetail(event, dateKey) {
            selectedEvent = { ...event, dateKey };
            document.getElementById('detailEventTitle').textContent = event.title;
            document.getElementById('detailEventType').textContent = 
                event.type === 'event-work' ? '工作' : 
                event.type === 'event-personal' ? '个人' : '会议';
            document.getElementById('detailEventTime').textContent = `${event.startTime} - ${event.endTime}`;
            document.getElementById('detailEventDescription').textContent = event.description || '无描述';
            document.getElementById('eventDetailModal').style.display = 'block';
        }

        // 保存事件到本地存储
        function saveEvents() {
            localStorage.setItem('calendarEvents', JSON.stringify(events));
        }

        // 事件表单提交
        document.getElementById('eventForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const eventData = {
                id: Date.now().toString(),
                title: document.getElementById('eventTitle').value,
                type: document.getElementById('eventType').value,
                startTime: document.getElementById('eventStartTime').value,
                endTime: document.getElementById('eventEndTime').value,
                description: document.getElementById('eventDescription').value
            };
            
            const dateKey = document.getElementById('selectedDate').value;
            
            if (!events[dateKey]) {
                events[dateKey] = [];
            }
            
            events[dateKey].push(eventData);
            saveEvents();
            
            document.getElementById('addEventModal').style.display = 'none';
            renderCalendar(currentDate);
            
            alert('事件添加成功！');
        });

        // 删除事件
        document.getElementById('deleteEvent').addEventListener('click', function() {
            if (selectedEvent && confirm('确定要删除这个事件吗？')) {
                const eventIndex = events[selectedEvent.dateKey].findIndex(
                    event => event.id === selectedEvent.id
                );
                
                if (eventIndex > -1) {
                    events[selectedEvent.dateKey].splice(eventIndex, 1);
                    
                    if (events[selectedEvent.dateKey].length === 0) {
                        delete events[selectedEvent.dateKey];
                    }
                    
                    saveEvents();
                    document.getElementById('eventDetailModal').style.display = 'none';
                    renderCalendar(currentDate);
                }
            }
        });

        // 模态框关闭功能
        document.getElementById('closeAddEventModal').addEventListener('click', function() {
            document.getElementById('addEventModal').style.display = 'none';
        });
        
        document.getElementById('cancelAddEvent').addEventListener('click', function() {
            document.getElementById('addEventModal').style.display = 'none';
        });
        
        document.getElementById('closeEventDetail').addEventListener('click', function() {
            document.getElementById('eventDetailModal').style.display = 'none';
        });
        
        document.getElementById('closeEventDetailBtn').addEventListener('click', function() {
            document.getElementById('eventDetailModal').style.display = 'none';
        });

        // 点击模态框外部关闭
        window.addEventListener('click', function(e) {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });

        // 修改renderCalendar函数
        function renderCalendar(date) {
            const calendarGrid = document.getElementById('calendarGrid');
            const currentMonthElement = document.getElementById('currentMonth');
            
            calendarGrid.innerHTML = '';
            
            const monthNames = ["1月", "2月", "3月", "4月", "5月", "6月", 
                               "7月", "8月", "9月", "10月", "11月", "12月"];
            currentMonthElement.textContent = `${date.getFullYear()}年${monthNames[date.getMonth()]}`;
            
            const dayNames = ["日", "一", "二", "三", "四", "五", "六"];
            dayNames.forEach(day => {
                const dayElement = document.createElement('div');
                dayElement.className = 'calendar-day-header';
                dayElement.textContent = day;
                calendarGrid.appendChild(dayElement);
            });
            
            const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
            const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);
            const startDay = firstDay.getDay();
            
            const prevMonthLastDay = new Date(date.getFullYear(), date.getMonth(), 0).getDate();
            for (let i = startDay - 1; i >= 0; i--) {
                const dayElement = createDayElement(prevMonthLastDay - i, true, date.getFullYear(), date.getMonth());
                calendarGrid.appendChild(dayElement);
            }
            
            for (let i = 1; i <= lastDay.getDate(); i++) {
                const dayElement = createDayElement(i, false, date.getFullYear(), date.getMonth());
                
                const today = new Date();
                if (date.getFullYear() === today.getFullYear() && 
                    date.getMonth() === today.getMonth() && 
                    i === today.getDate()) {
                    dayElement.classList.add('today');
                }
                
                calendarGrid.appendChild(dayElement);
            }
            
            const totalCells = 42;
            const remainingCells = totalCells - (startDay + lastDay.getDate());
            for (let i = 1; i <= remainingCells; i++) {
                const dayElement = createDayElement(i, true, date.getFullYear(), date.getMonth());
                calendarGrid.appendChild(dayElement);
            }
        }

        function initCalendar() {
            renderCalendar(currentDate);
        }

        // 页面导航功能
        document.querySelectorAll('.nav-item[data-page]').forEach(item => {
            item.addEventListener('click', function() {
                const pageId = this.getAttribute('data-page') + 'Page';
                
                document.querySelectorAll('.page').forEach(page => {
                    page.classList.remove('active');
                });
                
                document.getElementById(pageId).classList.add('active');
                document.getElementById(pageId).classList.add('fade-in');
                
                document.querySelectorAll('.nav-item').forEach(navItem => {
                    navItem.classList.remove('active');
                });
                this.classList.add('active');
                
                if (pageId === 'calendarPage') {
                    initCalendar();
                }
            });
        });
        
        document.getElementById('homeBtn').addEventListener('click', function() {
            document.querySelectorAll('.page').forEach(page => {
                page.classList.remove('active');
            });
            document.getElementById('dashboardPage').classList.add('active');
            
            document.querySelectorAll('.nav-item').forEach(navItem => {
                navItem.classList.remove('active');
            });
            document.querySelector('.nav-item[data-page="dashboard"]').classList.add('active');
        });
        
        document.getElementById('prevMonth').addEventListener('click', function() {
            currentDate.setMonth(currentDate.getMonth() - 1);
            renderCalendar(currentDate);
        });
        
        document.getElementById('nextMonth').addEventListener('click', function() {
            currentDate.setMonth(currentDate.getMonth() + 1);
            renderCalendar(currentDate);
        });
        
        document.querySelectorAll('.view-option').forEach(option => {
            option.addEventListener('click', function() {
                document.querySelectorAll('.view-option').forEach(opt => {
                    opt.classList.remove('active');
                });
                this.classList.add('active');
            });
        });
        
        document.querySelectorAll('.action-btn').forEach(button => {
            button.addEventListener('click', function() {
                this.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    this.style.transform = '';
                }, 150);
            });
        });

        // 页面加载时初始化
        document.addEventListener('DOMContentLoaded', function() {
            if (document.getElementById('calendarPage').classList.contains('active')) {
                initCalendar();
            }
        });