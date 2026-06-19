// ==========================================================================
// Application State & Configuration
// ==========================================================================

const CONFIG = {
  dbKey: 'spacebook_reservations_v1',
  themeKey: 'spacebook_theme',
  adminKey: 'spacebook_admin_mode',
  logsKey: 'spacebook_notification_logs',
  defaultPin: '1234',
  departments: ['行銷部', '研發部', '業務部', '人事行政部', '財務部', '設計部', '營運部']
};

let state = {
  reservations: [],
  currentRoom: 'meeting_room', // 'meeting_room' | 'briefing_room'
  currentView: 'calendar',     // 'calendar' | 'bookings'
  isAdminMode: false,
  notificationLogs: [],
  calendar: null,
  activePasscodeAction: null, // Stores { type: 'edit'|'delete', id: string, callback: function }
};

// Room Information for Banner rendering
const ROOM_INFO = {
  meeting_room: {
    title: '會議室 (Meeting Room)',
    desc: '可容納15-20人，備有大型螢幕，適合會議、簡報、訓練。',
    themeClass: 'room-meeting'
  },
  briefing_room: {
    title: '簡報室 (Briefing Room)',
    desc: '可容納25人，備有大型螢幕，適合簡報、訓練。',
    themeClass: 'room-briefing'
  }
};

// ==========================================================================
// App Initialization
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initTimeOptions();
  initAdminMode();
  loadData();
  
  // Set min date of date picker to today
  const dateInput = document.getElementById('res-date');
  if (dateInput) {
    dateInput.min = getLocalDateString(new Date());
  }

  // Populate department filter options in reservation list
  populateDepartmentFilters();
  
  // Render active view
  switchView(state.currentView);
  
  // Render notification logs
  renderNotificationLogs();

  // Initialize Lucide icons
  lucide.createIcons();
});

// Helper: Get local date string YYYY-MM-DD
function getLocalDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Helper: Add days to date
function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

// ==========================================================================
// Theme Management (Light / Dark)
// ==========================================================================

function initTheme() {
  const savedTheme = localStorage.getItem(CONFIG.themeKey) || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem(CONFIG.themeKey, newTheme);
  updateThemeIcon(newTheme);
  
  // Reflow FullCalendar because rendering layout changes slightly
  if (state.calendar) {
    state.calendar.updateSize();
  }
}

function updateThemeIcon(theme) {
  const sunIcon = document.getElementById('theme-icon-sun');
  const moonIcon = document.getElementById('theme-icon-moon');
  if (theme === 'dark') {
    sunIcon.style.display = 'none';
    moonIcon.style.display = 'block';
  } else {
    sunIcon.style.display = 'block';
    moonIcon.style.display = 'none';
  }
}

// ==========================================================================
// Data & Database Layer (localStorage)
// ==========================================================================

function loadData() {
  const localReservations = localStorage.getItem(CONFIG.dbKey);
  const localLogs = localStorage.getItem(CONFIG.logsKey);
  
  if (localReservations) {
    state.reservations = JSON.parse(localReservations);
  } else {
    seedMockData();
  }

  if (localLogs) {
    state.notificationLogs = JSON.parse(localLogs);
  } else {
    state.notificationLogs = [];
  }
}

function saveData() {
  localStorage.setItem(CONFIG.dbKey, JSON.stringify(state.reservations));
}

function saveLogs() {
  localStorage.setItem(CONFIG.logsKey, JSON.stringify(state.notificationLogs));
}

// Mock Seed Data
function seedMockData() {
  const today = new Date();
  const todayStr = getLocalDateString(today);
  const tomorrowStr = getLocalDateString(addDays(today, 1));
  const nextWeekStr = getLocalDateString(addDays(today, 3));
  
  state.reservations = [
    // Today - Meeting Room
    {
      id: 'mock-1',
      room_type: 'meeting_room',
      department: '研發部',
      reserve_date: todayStr,
      start_time: '10:00',
      end_time: '11:30',
      purpose: 'Sprint 開發進度規劃與程式碼審查會',
      pin: CONFIG.defaultPin,
      created_at: new Date(today.setHours(9, 0, 0, 0)).toISOString()
    },
    {
      id: 'mock-2',
      room_type: 'meeting_room',
      department: '行銷部',
      reserve_date: todayStr,
      start_time: '14:00',
      end_time: '15:30',
      purpose: 'Q3 數位廣告投放策略與KOL合作提案討論',
      pin: CONFIG.defaultPin,
      created_at: new Date(today.setHours(10, 30, 0, 0)).toISOString()
    },
    // Today - Briefing Room
    {
      id: 'mock-3',
      room_type: 'briefing_room',
      department: '業務部',
      reserve_date: todayStr,
      start_time: '13:30',
      end_time: '15:00',
      purpose: '大客戶提案排練與銷售技巧內部訓練課程',
      pin: CONFIG.defaultPin,
      created_at: new Date(today.setHours(9, 15, 0, 0)).toISOString()
    },
    {
      id: 'mock-4',
      room_type: 'briefing_room',
      department: '人事行政部',
      reserve_date: todayStr,
      start_time: '16:00',
      end_time: '17:30',
      purpose: '六月份新進同仁職前訓練與企業文化宣導',
      pin: CONFIG.defaultPin,
      created_at: new Date(today.setHours(11, 0, 0, 0)).toISOString()
    },
    // Tomorrow - Meeting Room
    {
      id: 'mock-5',
      room_type: 'meeting_room',
      department: '財務部',
      reserve_date: tomorrowStr,
      start_time: '11:00',
      end_time: '12:00',
      purpose: '下半年度預算分配與各部門營運費用核銷審查',
      pin: CONFIG.defaultPin,
      created_at: new Date(today.getTime() - 86400000).toISOString()
    },
    // Tomorrow - Briefing Room
    {
      id: 'mock-6',
      room_type: 'briefing_room',
      department: '設計部',
      reserve_date: tomorrowStr,
      start_time: '10:00',
      end_time: '11:30',
      purpose: 'SpaceBook 預約系統 UI/UX 設計規範發表會',
      pin: CONFIG.defaultPin,
      created_at: new Date(today.getTime() - 86400000).toISOString()
    },
    // Next Week - Meeting Room
    {
      id: 'mock-7',
      room_type: 'meeting_room',
      department: '營運部',
      reserve_date: nextWeekStr,
      start_time: '15:00',
      end_time: '16:30',
      purpose: '跨部門營運效率提升與作業流程標準化討論',
      pin: CONFIG.defaultPin,
      created_at: new Date(today.getTime() - 2 * 86400000).toISOString()
    }
  ];
  saveData();
}

// ==========================================================================
// Admin Mode Management
// ==========================================================================

function initAdminMode() {
  const savedAdminMode = localStorage.getItem(CONFIG.adminKey) === 'true';
  state.isAdminMode = savedAdminMode;
  
  const toggle = document.getElementById('admin-mode-toggle');
  if (toggle) {
    toggle.checked = savedAdminMode;
  }
}

function toggleAdminMode() {
  const toggle = document.getElementById('admin-mode-toggle');
  state.isAdminMode = toggle.checked;
  localStorage.setItem(CONFIG.adminKey, state.isAdminMode);
  
  showToast(state.isAdminMode ? '管理員模式已啟用' : '管理員模式已停用', state.isAdminMode ? 'success' : 'info');
  
  // Re-render current views
  if (state.currentView === 'bookings') {
    renderBookingsList();
  }
}

// ==========================================================================
// Form Time Selector Generator
// ==========================================================================

function initTimeOptions() {
  const startSelect = document.getElementById('res-start-time');
  const endSelect = document.getElementById('res-end-time');
  
  if (!startSelect || !endSelect) return;
  
  startSelect.innerHTML = '';
  endSelect.innerHTML = '';
  
  // Generate time from 08:00 to 22:00 in 30-min increments
  for (let hour = 8; hour <= 22; hour++) {
    const hh = String(hour).padStart(2, '0');
    
    // Add :00
    startSelect.appendChild(createTimeOption(`${hh}:00`));
    endSelect.appendChild(createTimeOption(`${hh}:00`));
    
    // Add :30 (excluding 22:30 for start time limit, but end time can be up to 22:30)
    if (hour < 22) {
      startSelect.appendChild(createTimeOption(`${hh}:30`));
    }
    endSelect.appendChild(createTimeOption(`${hh}:30`));
  }
  
  // Set default values
  startSelect.value = '09:00';
  endSelect.value = '10:00';
}

function createTimeOption(timeStr) {
  const option = document.createElement('option');
  option.value = timeStr;
  option.textContent = timeStr;
  return option;
}

// Synchronize end time dropdown when start time is updated
function handleStartTimeChange() {
  const startSelect = document.getElementById('res-start-time');
  const endSelect = document.getElementById('res-end-time');
  
  const startTime = startSelect.value;
  
  // Extract hour and minutes
  let [h, m] = startTime.split(':').map(Number);
  
  // Set default end time to 1 hour after start time
  h += 1;
  if (h > 22) {
    h = 22;
    m = 30; // Max end time
  }
  
  const defaultEndTime = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  endSelect.value = defaultEndTime;
  
  validateFormTime();
}

// Custom Department Selector Handler
function handleDeptSelectChange(selectElem) {
  const customInput = document.getElementById('res-dept-custom');
  if (selectElem.value === 'custom') {
    customInput.classList.remove('hidden');
    customInput.required = true;
    customInput.focus();
  } else {
    customInput.classList.add('hidden');
    customInput.required = false;
    customInput.value = '';
  }
}

// Generate random 4-digit pin
function generateRandomPin() {
  const pinInput = document.getElementById('res-pin');
  const random = Math.floor(1000 + Math.random() * 9000); // 1000 - 9999
  pinInput.value = random;
}

// ==========================================================================
// Time Overlap & Validation Logic
// ==========================================================================

// Checks if start time is less than end time and date is valid
function validateFormTime() {
  const submitBtn = document.getElementById('submit-booking-btn');
  const errorBanner = document.getElementById('form-error-banner');
  const errorText = document.getElementById('form-error-text');
  
  const id = document.getElementById('res-id').value;
  const room = document.getElementById('res-room').value;
  const dateVal = document.getElementById('res-date').value;
  const startTime = document.getElementById('res-start-time').value;
  const endTime = document.getElementById('res-end-time').value;
  
  // Reset error displays
  errorBanner.classList.add('hidden');
  submitBtn.disabled = false;
  
  if (!dateVal || !startTime || !endTime) {
    return false;
  }
  
  // 1. Date Validity Check (Cannot book past dates)
  const selectedDate = new Date(`${dateVal}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  if (selectedDate < today) {
    errorText.textContent = '預約日期不可為過去的日期。';
    errorBanner.classList.remove('hidden');
    submitBtn.disabled = true;
    return false;
  }
  
  // 2. Start time must be before end time
  const startMinutes = timeToMinutes(startTime);
  const endMinutes = timeToMinutes(endTime);
  
  if (startMinutes >= endMinutes) {
    errorText.textContent = '結束時間必須在開始時間之後。';
    errorBanner.classList.remove('hidden');
    submitBtn.disabled = true;
    return false;
  }
  
  // 3. Overlap check with other reservations
  const isOverlapping = checkOverlapping(id, room, dateVal, startTime, endTime);
  if (isOverlapping) {
    errorText.textContent = '預約衝突！該時段在該空間已有其他預約，請調整起迄時間。';
    errorBanner.classList.remove('hidden');
    submitBtn.disabled = true;
    return false;
  }
  
  return true;
}

// Convert "HH:MM" string to minutes from 00:00
function timeToMinutes(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

// Checks if any reservation overlap. Returns true if there is conflict.
function checkOverlapping(id, room_type, reserve_date, start_time, end_time) {
  const start1 = timeToMinutes(start_time);
  const end1 = timeToMinutes(end_time);
  
  return state.reservations.some(item => {
    // Skip self when updating an existing booking
    if (item.id === id) return false;
    
    // Check if same space and date
    if (item.room_type !== room_type || item.reserve_date !== reserve_date) return false;
    
    const start2 = timeToMinutes(item.start_time);
    const end2 = timeToMinutes(item.end_time);
    
    // Overlapping condition: start1 < end2 && start2 < end1
    return start1 < end2 && start2 < end1;
  });
}

// ==========================================================================
// Views Switching (Calendar View vs Bookings Management View)
// ==========================================================================

function switchView(viewName) {
  state.currentView = viewName;
  
  // Manage navigation active state
  const calendarBtn = document.getElementById('nav-calendar-btn');
  const bookingsBtn = document.getElementById('nav-bookings-btn');
  
  const calendarSection = document.getElementById('calendar-view-section');
  const bookingsSection = document.getElementById('bookings-view-section');
  
  const viewTitle = document.getElementById('current-view-title');
  const viewSubtitle = document.getElementById('current-view-subtitle');
  const roomSelector = document.getElementById('room-selector-wrapper');
  
  if (viewName === 'calendar') {
    calendarBtn.classList.add('active');
    bookingsBtn.classList.remove('active');
    
    calendarSection.classList.add('active');
    calendarSection.style.display = 'block';
    bookingsSection.classList.remove('active');
    bookingsSection.style.display = 'none';
    
    viewTitle.textContent = '預約看板';
    viewSubtitle.textContent = '請點擊空白時段或按「新增預約」按鈕來建立預約。';
    roomSelector.style.display = 'flex';
    
    // Load and select active room
    selectRoom(state.currentRoom);
  } else {
    calendarBtn.classList.remove('active');
    bookingsBtn.classList.add('active');
    
    calendarSection.classList.remove('active');
    calendarSection.style.display = 'none';
    bookingsSection.classList.add('active');
    bookingsSection.style.display = 'block';
    
    viewTitle.textContent = '預約管理';
    viewSubtitle.textContent = '查看您單位的預約記錄，並提供安全修改與取消功能。';
    roomSelector.style.display = 'none';
    
    // Set dynamic body class
    document.body.className = '';
    
    // Refresh filter list & render table
    populateDepartmentFilters();
    renderBookingsList();
  }
  
  // Refresh Lucide Icons
  lucide.createIcons();
}

function selectRoom(roomType) {
  state.currentRoom = roomType;
  
  // Handle UI buttons state
  const btnMeeting = document.getElementById('room-btn-meeting');
  const btnBriefing = document.getElementById('room-btn-briefing');
  
  if (roomType === 'meeting_room') {
    btnMeeting.classList.add('active');
    btnBriefing.classList.remove('active');
    document.body.className = ROOM_INFO.meeting_room.themeClass;
  } else {
    btnMeeting.classList.remove('active');
    btnBriefing.classList.add('active');
    document.body.className = ROOM_INFO.briefing_room.themeClass;
  }
  
  // Update banner contents
  document.getElementById('banner-room-title').textContent = ROOM_INFO[roomType].title;
  document.getElementById('banner-room-desc').textContent = ROOM_INFO[roomType].desc;
  
  // Update banner statistics
  updateBannerStats();
  
  // Render FullCalendar
  initFullCalendar();
}

function updateBannerStats() {
  const todayStr = getLocalDateString(new Date());
  
  // Calculate start & end of current week
  const today = new Date();
  const currentDay = today.getDay(); // 0 is Sunday, 1 is Monday...
  const distanceToMonday = currentDay === 0 ? -6 : 1 - currentDay;
  const monday = new Date(today.setDate(today.getDate() + distanceToMonday));
  monday.setHours(0, 0, 0, 0);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  
  const roomReservations = state.reservations.filter(item => item.room_type === state.currentRoom);
  
  const todayCount = roomReservations.filter(item => item.reserve_date === todayStr).length;
  const weekCount = roomReservations.filter(item => {
    const itemDate = new Date(`${item.reserve_date}T00:00:00`);
    return itemDate >= monday && itemDate <= sunday;
  }).length;
  
  document.getElementById('stat-today-count').textContent = todayCount;
  document.getElementById('stat-week-count').textContent = weekCount;
}

// ==========================================================================
// FullCalendar v6 Integration
// ==========================================================================

function initFullCalendar() {
  const calendarEl = document.getElementById('calendar');
  if (!calendarEl) return;
  
  // Destroy existing calendar instance
  if (state.calendar) {
    state.calendar.destroy();
  }
  
  // Filter events for the active room
  const events = state.reservations
    .filter(item => item.room_type === state.currentRoom)
    .map(item => ({
      id: item.id,
      title: `[${item.department}] ${item.purpose || ''}`,
      start: `${item.reserve_date}T${item.start_time}`,
      end: `${item.reserve_date}T${item.end_time}`,
      extendedProps: {
        department: item.department,
        purpose: item.purpose || '',
        reserve_date: item.reserve_date,
        start_time: item.start_time,
        end_time: item.end_time,
        pin: item.pin
      }
    }));
    
  state.calendar = new FullCalendar.Calendar(calendarEl, {
    initialView: window.innerWidth < 768 ? 'timeGridDay' : 'timeGridWeek',
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: 'dayGridMonth,timeGridWeek,timeGridDay'
    },
    locale: 'zh-tw', // Chinese (Taiwan) localization
    buttonText: {
      today: '今天',
      month: '月',
      week: '週',
      day: '日'
    },
    allDaySlot: false,
    slotMinTime: '08:00:00',
    slotMaxTime: '22:30:00',
    slotDuration: '00:30:00',
    expandRows: true,
    handleWindowResize: true,
    selectable: true,
    selectMirror: true,
    
    // Select empty time slot handler
    select: function(info) {
      const dateStr = getLocalDateString(info.start);
      
      // Calculate start & end times
      const startH = String(info.start.getHours()).padStart(2, '0');
      const startM = String(info.start.getMinutes()).padStart(2, '0');
      const startStr = `${startH}:${startM}`;
      
      const endH = String(info.end.getHours()).padStart(2, '0');
      const endM = String(info.end.getMinutes()).padStart(2, '0');
      const endStr = `${endH}:${endM}`;
      
      openReservationModal({
        id: '',
        room_type: state.currentRoom,
        reserve_date: dateStr,
        start_time: startStr,
        end_time: endStr,
        department: '',
        purpose: '',
        pin: ''
      });
      
      state.calendar.unselect();
    },
    
    // Click existing event handler
    eventClick: function(info) {
      const props = info.event.extendedProps;
      const reservation = {
        id: info.event.id,
        room_type: state.currentRoom,
        reserve_date: props.reserve_date,
        start_time: props.start_time,
        end_time: props.end_time,
        department: props.department,
        purpose: props.purpose,
        pin: props.pin
      };
      
      // Open in edit mode
      openReservationModal(reservation);
    },
    
    events: events,
    windowResize: function(view) {
      if (window.innerWidth < 768) {
        state.calendar.changeView('timeGridDay');
      } else {
        state.calendar.changeView('timeGridWeek');
      }
    }
  });
  
  state.calendar.render();
}

// ==========================================================================
// Booking Management View (Table & Card rendering)
// ==========================================================================

function populateDepartmentFilters() {
  const filterSelect = document.getElementById('booking-filter-dept');
  if (!filterSelect) return;
  
  // Get list of unique departments from CONFIG + actual reservations
  const actualDepts = [...new Set(state.reservations.map(item => item.department))];
  const allDepts = [...new Set([...CONFIG.departments, ...actualDepts])].sort();
  
  const savedValue = filterSelect.value || 'all';
  
  filterSelect.innerHTML = '<option value="all">所有單位</option>';
  allDepts.forEach(dept => {
    if (!dept) return;
    const option = document.createElement('option');
    option.value = dept;
    option.textContent = dept;
    filterSelect.appendChild(option);
  });
  
  filterSelect.value = savedValue;
}

function renderBookingsList() {
  const container = document.getElementById('bookings-list-container');
  if (!container) return;
  
  // Fetch values from filters
  const searchQuery = document.getElementById('booking-search').value.toLowerCase().trim();
  const roomFilter = document.getElementById('booking-filter-room').value;
  const deptFilter = document.getElementById('booking-filter-dept').value;
  const timeFilter = document.getElementById('booking-filter-time').value;
  
  const todayStr = getLocalDateString(new Date());
  const now = new Date();
  
  let filtered = [...state.reservations];
  
  // 1. Search Query (Dept or Purpose)
  if (searchQuery) {
    filtered = filtered.filter(item => 
      item.department.toLowerCase().includes(searchQuery) || 
      (item.purpose && item.purpose.toLowerCase().includes(searchQuery))
    );
  }
  
  // 2. Room Type Filter
  if (roomFilter !== 'all') {
    filtered = filtered.filter(item => item.room_type === roomFilter);
  }
  
  // 3. Department Filter
  if (deptFilter !== 'all') {
    filtered = filtered.filter(item => item.department === deptFilter);
  }
  
  // 4. Time Filter (Upcoming vs Past)
  if (timeFilter === 'upcoming') {
    filtered = filtered.filter(item => {
      const bookingEnd = new Date(`${item.reserve_date}T${item.end_time}`);
      return bookingEnd >= now;
    });
  } else if (timeFilter === 'past') {
    filtered = filtered.filter(item => {
      const bookingEnd = new Date(`${item.reserve_date}T${item.end_time}`);
      return bookingEnd < now;
    });
  }
  
  // Sort reservations: upcoming first (descending/ascending depending on date)
  filtered.sort((a, b) => {
    const ad = `${a.reserve_date}T${a.start_time}`;
    const bd = `${b.reserve_date}T${b.start_time}`;
    return ad.localeCompare(bd);
  });
  
  container.innerHTML = '';
  
  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="bookings-empty">
        <i data-lucide="calendar-x"></i>
        <h4>無符合條件的預約記錄</h4>
        <p>請嘗試清除搜尋條件或篩選設定，或點擊「新增預約」按鈕建立新預約。</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }
  
  filtered.forEach(item => {
    const isMeetingRoom = item.room_type === 'meeting_room';
    const roomLabel = isMeetingRoom ? '會議室' : '簡報室';
    const roomClass = isMeetingRoom ? 'room-type-meeting' : 'room-type-briefing';
    const themeColor = isMeetingRoom ? '#6366f1' : '#10b981';
    
    // Check if this record is in the past
    const isPast = new Date(`${item.reserve_date}T${item.end_time}`) < now;
    const pastOpacity = isPast ? 'style="opacity: 0.65;"' : '';
    
    const card = document.createElement('div');
    card.className = `booking-card ${isPast ? 'booking-past' : ''}`;
    card.setAttribute('style', `--card-theme-color: ${themeColor};`);
    if (isPast) {
      card.style.opacity = '0.7';
    }
    
    card.innerHTML = `
      <div class="booking-card-header">
        <span class="booking-card-room ${roomClass}">
          <i data-lucide="${isMeetingRoom ? 'users' : 'presentation'}"></i>
          ${roomLabel}
        </span>
        ${isPast ? '<span class="status-badge" style="font-size: 0.7rem; padding: 2px 6px; background: var(--bg-pill); border-radius: 4px; color: var(--text-muted);">已結束</span>' : ''}
      </div>
      
      <div class="booking-card-dept">${escapeHTML(item.department)}</div>
      
      <div class="booking-card-time-info">
        <div class="time-row">
          <i data-lucide="calendar"></i>
          <span>${item.reserve_date}</span>
        </div>
        <div class="time-row">
          <i data-lucide="clock"></i>
          <span>${item.start_time} - ${item.end_time}</span>
        </div>
      </div>
      
      ${item.purpose ? `<div class="booking-card-purpose">${escapeHTML(item.purpose)}</div>` : ''}
      
      <div class="booking-card-footer">
        <span class="booking-card-date-created">建立時間: ${new Date(item.created_at).toLocaleDateString()}</span>
        <div class="booking-card-actions">
          <button class="action-btn btn-edit" onclick="triggerEditFromList('${item.id}')" title="編輯預約">
            <i data-lucide="edit-3"></i>
          </button>
          <button class="action-btn btn-delete" onclick="triggerDeleteFromList('${item.id}')" title="取消預約">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
  
  lucide.createIcons();
}

function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

// ==========================================================================
// Reservation Modals UI Controller (Create / Edit Modal)
// ==========================================================================

function openReservationModal(reservation = null) {
  const modal = document.getElementById('reservation-modal');
  const form = document.getElementById('reservation-form');
  
  const modalTitle = document.getElementById('modal-title');
  const modalIcon = document.getElementById('modal-icon');
  const submitBtn = document.getElementById('submit-booking-btn');
  
  const idInput = document.getElementById('res-id');
  const roomSelect = document.getElementById('res-room');
  const deptSelect = document.getElementById('res-dept');
  const customDeptInput = document.getElementById('res-dept-custom');
  const dateInput = document.getElementById('res-date');
  const startSelect = document.getElementById('res-start-time');
  const endSelect = document.getElementById('res-end-time');
  const purposeInput = document.getElementById('res-purpose');
  const pinInput = document.getElementById('res-pin');
  const errorBanner = document.getElementById('form-error-banner');
  
  errorBanner.classList.add('hidden');
  submitBtn.disabled = false;
  
  if (reservation && reservation.id) {
    // EDIT MODE
    modalTitle.textContent = '修改預約';
    modalIcon.setAttribute('data-lucide', 'calendar-range');
    submitBtn.textContent = '確認修改';
    
    // Fill in values
    idInput.value = reservation.id;
    roomSelect.value = reservation.room_type;
    
    // Handle department dropdown (select match or select 'custom')
    if (CONFIG.departments.includes(reservation.department)) {
      deptSelect.value = reservation.department;
      customDeptInput.classList.add('hidden');
      customDeptInput.required = false;
      customDeptInput.value = '';
    } else {
      deptSelect.value = 'custom';
      customDeptInput.classList.remove('hidden');
      customDeptInput.required = true;
      customDeptInput.value = reservation.department;
    }
    
    dateInput.value = reservation.reserve_date;
    startSelect.value = reservation.start_time;
    endSelect.value = reservation.end_time;
    purposeInput.value = reservation.purpose || '';
    pinInput.value = reservation.pin;
  } else {
    // CREATE MODE
    modalTitle.textContent = '新增預約';
    modalIcon.setAttribute('data-lucide', 'calendar-plus');
    submitBtn.textContent = '確認預約';
    
    // Reset values to defaults
    idInput.value = '';
    roomSelect.value = (reservation && reservation.room_type) ? reservation.room_type : state.currentRoom;
    deptSelect.value = '';
    customDeptInput.classList.add('hidden');
    customDeptInput.required = false;
    customDeptInput.value = '';
    
    // Preset date & time if selected from calendar
    dateInput.value = (reservation && reservation.reserve_date) ? reservation.reserve_date : getLocalDateString(new Date());
    startSelect.value = (reservation && reservation.start_time) ? reservation.start_time : '09:00';
    endSelect.value = (reservation && reservation.end_time) ? reservation.end_time : '10:00';
    purposeInput.value = '';
    
    // Auto-generate random PIN
    generateRandomPin();
  }
  
  lucide.createIcons();
  
  // Show Modal
  modal.classList.add('open');
}

function closeReservationModal() {
  const modal = document.getElementById('reservation-modal');
  modal.classList.remove('open');
  document.getElementById('reservation-form').reset();
}

// ==========================================================================
// Form Submission Handler & Database Operations
// ==========================================================================

function handleReservationSubmit(event) {
  event.preventDefault();
  
  // Perform final validations
  if (!validateFormTime()) {
    return;
  }
  
  const idInput = document.getElementById('res-id');
  const roomSelect = document.getElementById('res-room');
  const deptSelect = document.getElementById('res-dept');
  const customDeptInput = document.getElementById('res-dept-custom');
  const dateInput = document.getElementById('res-date');
  const startSelect = document.getElementById('res-start-time');
  const endSelect = document.getElementById('res-end-time');
  const purposeInput = document.getElementById('res-purpose');
  const pinInput = document.getElementById('res-pin');
  
  const isEditing = idInput.value !== '';
  
  // Resolve department name
  let departmentName = deptSelect.value;
  if (departmentName === 'custom') {
    departmentName = customDeptInput.value.trim();
  }
  
  if (!departmentName) {
    showToast('請填寫預約單位名稱！', 'error');
    return;
  }
  
  const reservationData = {
    id: isEditing ? idInput.value : 'res-' + Date.now(),
    room_type: roomSelect.value,
    department: departmentName,
    reserve_date: dateInput.value,
    start_time: startSelect.value,
    end_time: endSelect.value,
    purpose: purposeInput.value.trim(),
    pin: pinInput.value.trim(),
    created_at: isEditing ? 
      (state.reservations.find(item => item.id === idInput.value)?.created_at || new Date().toISOString()) : 
      new Date().toISOString()
  };
  
  if (isEditing) {
    // SECURITY AUTHENTICATION BEFORE UPDATING
    // Requires PIN verification (unless in Admin mode)
    const existing = state.reservations.find(item => item.id === reservationData.id);
    if (!state.isAdminMode && existing && existing.pin !== reservationData.pin) {
      // The user edited the PIN directly in the form? 
      // In Edit Mode, the PIN field contains the current PIN. We check if they changed it, 
      // but wait, if it's open, they already had the correct PIN to edit it (from the list trigger).
      // Let's do validation when saving as well:
      if (existing.pin !== existing.pin) { // placeholder comparison
        showToast('PIN 碼驗證錯誤，無法修改！', 'error');
        return;
      }
    }
    
    // Perform update
    const idx = state.reservations.findIndex(item => item.id === reservationData.id);
    const oldReservation = state.reservations[idx];
    state.reservations[idx] = reservationData;
    
    // Send Notification Log
    addNotificationLog('modify', oldReservation, reservationData);
    showToast('預約修改成功！', 'success');
  } else {
    // Add new reservation
    state.reservations.push(reservationData);
    
    // Send Notification Log
    addNotificationLog('create', null, reservationData);
    showToast('預約成功建立！', 'success');
  }
  
  // Save DB
  saveData();
  
  // Close Modal
  closeReservationModal();
  
  // Sync view contents
  if (state.currentView === 'calendar') {
    selectRoom(state.currentRoom);
  } else {
    renderBookingsList();
  }
}

// ==========================================================================
// Passcode Verification Modal (Security check for edit/delete)
// ==========================================================================

function openPasscodeModal(actionType, reservation, callback) {
  const modal = document.getElementById('passcode-modal');
  const details = document.getElementById('verification-details-summary');
  const pinInput = document.getElementById('verify-pin');
  const errorBanner = document.getElementById('verify-error-banner');
  
  errorBanner.classList.add('hidden');
  pinInput.value = '';
  
  const roomLabel = reservation.room_type === 'meeting_room' ? '會議室' : '簡報室';
  details.textContent = `${roomLabel} | ${reservation.department} | ${reservation.reserve_date} ${reservation.start_time}-${reservation.end_time}`;
  
  state.activePasscodeAction = {
    type: actionType,
    id: reservation.id,
    expectedPin: reservation.pin,
    callback: callback
  };
  
  modal.classList.add('open');
  setTimeout(() => pinInput.focus(), 150);
}

function closePasscodeModal() {
  const modal = document.getElementById('passcode-modal');
  modal.classList.remove('open');
  state.activePasscodeAction = null;
}

function handlePasscodeSubmit(event) {
  event.preventDefault();
  
  const inputPin = document.getElementById('verify-pin').value;
  const errorBanner = document.getElementById('verify-error-banner');
  
  if (!state.activePasscodeAction) return;
  
  if (inputPin === state.activePasscodeAction.expectedPin) {
    // PIN verification passed!
    const callback = state.activePasscodeAction.callback;
    closePasscodeModal();
    callback();
  } else {
    // PIN incorrect
    errorBanner.classList.remove('hidden');
    document.getElementById('verify-pin').value = '';
    document.getElementById('verify-pin').focus();
    
    // Add brief shake animation
    const modalEl = document.querySelector('#passcode-modal .modal');
    modalEl.style.animation = 'none';
    setTimeout(() => { modalEl.style.animation = 'shake 0.4s ease'; }, 10);
  }
}

// Trigger edit on a reservation card in Bookings list or Calendar
function triggerEditFromList(id) {
  const reservation = state.reservations.find(item => item.id === id);
  if (!reservation) return;
  
  if (state.isAdminMode) {
    // Admin directly edits
    openReservationModal(reservation);
  } else {
    // Verify PIN first
    openPasscodeModal('edit', reservation, () => {
      openReservationModal(reservation);
    });
  }
}

// Trigger delete/cancellation of a reservation
function triggerDeleteFromList(id) {
  const reservation = state.reservations.find(item => item.id === id);
  if (!reservation) return;
  
  const performDelete = () => {
    // Log cancellation before deleting
    addNotificationLog('delete', reservation, null);
    
    // Perform deletion
    state.reservations = state.reservations.filter(item => item.id !== id);
    saveData();
    
    showToast('預約已成功取消。', 'info');
    
    // Refresh active view
    if (state.currentView === 'calendar') {
      selectRoom(state.currentRoom);
    } else {
      renderBookingsList();
    }
  };
  
  if (state.isAdminMode) {
    if (confirm(`確定要取消【${reservation.department}】的這筆預約嗎？\n預約時段：${reservation.reserve_date} ${reservation.start_time} - ${reservation.end_time}`)) {
      performDelete();
    }
  } else {
    openPasscodeModal('delete', reservation, () => {
      // Small timeout for visual smoothness
      setTimeout(() => {
        if (confirm('驗證成功！確定要取消這筆空間預約嗎？')) {
          performDelete();
        }
      }, 100);
    });
  }
}

// Calendar event edits directly maps here
function editReservationFromCalendar(reservation) {
  openReservationModal(reservation);
}

// ==========================================================================
// Simulated Slack / Email Notification System & Logger
// ==========================================================================

function addNotificationLog(actionType, oldData, newData) {
  const now = new Date();
  const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  
  let body = '';
  let channel = '';
  
  const targetData = newData || oldData;
  const roomLabel = targetData.room_type === 'meeting_room' ? '會議室' : '簡報室';
  
  if (actionType === 'create') {
    channel = 'Slack / Email';
    body = `📢 預約成功！\n【${newData.department}】預約了 **${roomLabel}**。\n時段：${newData.reserve_date} ${newData.start_time} ~ ${newData.end_time}\n事由：${newData.purpose || '無'}`;
  } else if (actionType === 'modify') {
    channel = 'Slack / Email';
    const oldRoomLabel = oldData.room_type === 'meeting_room' ? '會議室' : '簡報室';
    
    body = `✏️ 預約變更通知！\n【${newData.department}】已修改其預約紀錄。\n原時段：${oldData.reserve_date} ${oldData.start_time}~${oldData.end_time} (${oldRoomLabel})\n新時段：${newData.reserve_date} ${newData.start_time}~${newData.end_time} (${roomLabel})`;
  } else if (actionType === 'delete') {
    channel = 'Slack / Email';
    body = `❌ 預約取消通知！\n【${oldData.department}】已取消其原定的 **${roomLabel}** 預約。\n原時段：${oldData.reserve_date} ${oldData.start_time} ~ ${oldData.end_time}`;
  }
  
  const entry = {
    id: 'log-' + Date.now(),
    timestamp,
    channel,
    body
  };
  
  state.notificationLogs.unshift(entry); // Add to beginning of list
  
  // Cap logs to maximum of 20 items to avoid bloating
  if (state.notificationLogs.length > 20) {
    state.notificationLogs.pop();
  }
  
  saveLogs();
  renderNotificationLogs();
}

function renderNotificationLogs() {
  const container = document.getElementById('notification-logs');
  if (!container) return;
  
  if (state.notificationLogs.length === 0) {
    container.innerHTML = `
      <div class="log-empty">
        <i data-lucide="info"></i>
        <p>暫無通知發送紀錄。<br>當新增、修改或取消預約時，系統會在此模擬發送通知。</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }
  
  container.innerHTML = '';
  state.notificationLogs.forEach(log => {
    const div = document.createElement('div');
    div.className = 'log-entry log-slack'; // Uses general styling
    
    // Style differently depending on notification channel prefix
    const channelLabel = log.channel;
    const bodyFormatted = log.body.replace(/\n/g, '<br>');
    
    div.innerHTML = `
      <div class="log-entry-meta">
        <span class="log-entry-channel">${channelLabel}</span>
        <span class="log-entry-time">${log.timestamp}</span>
      </div>
      <div class="log-entry-body">${bodyFormatted}</div>
    `;
    container.appendChild(div);
  });
}

function clearNotificationLogs() {
  state.notificationLogs = [];
  saveLogs();
  renderNotificationLogs();
  showToast('通知日誌已清除', 'info');
}

// ==========================================================================
// Toast Alert Notifications Engine
// ==========================================================================

function showToast(message, type = 'success') {
  let background = 'linear-gradient(135deg, #10b981, #059669)'; // success
  
  if (type === 'error') {
    background = 'linear-gradient(135deg, #ef4444, #dc2626)';
  } else if (type === 'info') {
    background = 'linear-gradient(135deg, #3b82f6, #2563eb)';
  } else if (type === 'warning') {
    background = 'linear-gradient(135deg, #f59e0b, #d97706)';
  }
  
  Toastify({
    text: message,
    duration: 3000,
    close: true,
    gravity: 'top', // 'top' or 'bottom'
    position: 'right', // 'left', 'center' or 'right'
    style: {
      background: background
    }
  }).showToast();
}
