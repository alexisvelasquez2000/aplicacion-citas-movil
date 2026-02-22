let currentMonth = 0;
let currentYear = 2026;
let appointments = JSON.parse(localStorage.getItem('appointments')) || {};
let selectedDate = null;

const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

function renderCalendar() {
    const calendar = document.getElementById('calendar');
    const currentMonthElement = document.getElementById('currentMonth');
    
    calendar.innerHTML = '';
    currentMonthElement.textContent = `${monthNames[currentMonth]} ${currentYear}`;
    
    dayNames.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'day-header';
        dayHeader.textContent = day;
        calendar.appendChild(dayHeader);
    });
    
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();
    
    for (let i = firstDay - 1; i >= 0; i--) {
        const day = createDayElement(daysInPrevMonth - i, true);
        calendar.appendChild(day);
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
        const day = createDayElement(i, false);
        calendar.appendChild(day);
    }
    
    const remainingDays = 42 - (firstDay + daysInMonth);
    for (let i = 1; i <= remainingDays; i++) {
        const day = createDayElement(i, true);
        calendar.appendChild(day);
    }
}

function createDayElement(dayNumber, isOtherMonth) {
    const day = document.createElement('div');
    day.className = 'day';
    if (isOtherMonth) {
        day.classList.add('other-month');
    }
    
    const dayNumberDiv = document.createElement('div');
    dayNumberDiv.className = 'day-number';
    dayNumberDiv.textContent = dayNumber;
    day.appendChild(dayNumberDiv);
    
    if (!isOtherMonth) {
        const dateKey = `${currentYear}-${currentMonth + 1}-${dayNumber}`;
        const dateAppointments = appointments[dateKey] || [];
        
        if (dateAppointments.length > 0) {
            const appointmentsContainer = document.createElement('div');
            appointmentsContainer.className = 'appointments-list';
            
            dateAppointments.forEach((apt, index) => {
                if (index < 8) {
                    const aptItem = document.createElement('div');
                    aptItem.className = 'appointment-name';
                    aptItem.textContent = `${apt.firstName} ${apt.lastName}`;
                    appointmentsContainer.appendChild(aptItem);
                }
            });
            
            day.appendChild(appointmentsContainer);
        }
        
        day.addEventListener('click', () => openModal(dateKey, dayNumber));
    }
    
    return day;
}

function openModal(dateKey, dayNumber) {
    selectedDate = dateKey;
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modalTitle');
    
    modalTitle.textContent = `${dayNumber} de ${monthNames[currentMonth]} ${currentYear}`;
    
    displayAppointments();
    modal.style.display = 'block';
}

function displayAppointments() {
    const appointmentsList = document.getElementById('appointmentsList');
    const dateAppointments = appointments[selectedDate] || [];
    const spotsLeft = 8 - dateAppointments.length;
    
    const spotsInfo = document.createElement('p');
    spotsInfo.style.textAlign = 'center';
    spotsInfo.style.marginBottom = '15px';
    spotsInfo.style.fontWeight = 'bold';
    spotsInfo.style.color = spotsLeft > 0 ? '#667eea' : '#dc3545';
    spotsInfo.textContent = `Cupos disponibles: ${spotsLeft} de 8`;
    
    if (dateAppointments.length === 0) {
        appointmentsList.innerHTML = '<p style="color: #999; text-align: center;">No hay citas agendadas</p>';
    } else {
        appointmentsList.innerHTML = dateAppointments.map((apt, index) => `
            <div class="appointment-item">
                <span>${apt.firstName} ${apt.lastName}</span>
                <button onclick="deleteAppointment(${index})">Eliminar</button>
            </div>
        `).join('');
    }
    
    appointmentsList.insertBefore(spotsInfo, appointmentsList.firstChild);
}

function deleteAppointment(index) {
    appointments[selectedDate].splice(index, 1);
    if (appointments[selectedDate].length === 0) {
        delete appointments[selectedDate];
    }
    saveAppointments();
    displayAppointments();
    renderCalendar();
}

function saveAppointments() {
    localStorage.setItem('appointments', JSON.stringify(appointments));
}

document.getElementById('appointmentForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    if (!appointments[selectedDate]) {
        appointments[selectedDate] = [];
    }
    
    if (appointments[selectedDate].length >= 8) {
        alert('Este día ya tiene el máximo de 8 personas agendadas');
        return;
    }
    
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    
    appointments[selectedDate].push({ firstName, lastName });
    saveAppointments();
    
    document.getElementById('firstName').value = '';
    document.getElementById('lastName').value = '';
    
    displayAppointments();
    renderCalendar();
});

document.getElementById('prevMonth').addEventListener('click', () => {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    renderCalendar();
});

document.getElementById('nextMonth').addEventListener('click', () => {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    renderCalendar();
});

document.querySelector('.close').addEventListener('click', () => {
    document.getElementById('modal').style.display = 'none';
});

window.addEventListener('click', (e) => {
    const modal = document.getElementById('modal');
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});

renderCalendar();
