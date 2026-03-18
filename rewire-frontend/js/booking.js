// Booking Logic
document.addEventListener('DOMContentLoaded', async () => {
  Auth.requireUser();

  try {
    // Render psychologists
    const psychs = await API.getPsychologists();
    renderPsychologists(psychs);

    // Render bookings
    const bookings = await API.getBookedSessions();
    renderBookings(bookings);
  } catch(error) {
    console.error("Booking error", error);
    Toast.show("Failed to load data.", "error");
  }

  // Generate Date Buttons for Modal
  generateDatepicker();
  
  const modal = new Modal('booking-modal');
  let selectedDate = null;
  let selectedTime = null;
  let selectedPsych = null;

  // Handle Date Selection
  const dateBtns = document.querySelectorAll('.date-btn');
  dateBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      dateBtns.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedDate = btn.dataset.date;
      checkConfirmState();
    });
  });

  // Handle Time Selection
  const timeBtns = document.querySelectorAll('.time-btn');
  timeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      timeBtns.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedTime = btn.dataset.time;
      checkConfirmState();
    });
  });

  // Confirm Booking
  const confirmBtn = document.getElementById('confirm-booking-btn');
  confirmBtn?.addEventListener('click', async () => {
    if(!selectedDate || !selectedTime || !selectedPsych) return;
    
    confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Confirming...';
    
    await API.bookSession({
      psychId: selectedPsych.id,
      date: selectedDate,
      time: selectedTime
    });

    Toast.show('Session booked! You\'ll get a WhatsApp reminder.');
    modal.close();
    
    setTimeout(() => {
      window.location.reload();
    }, 1500);
  });

  function checkConfirmState() {
    if(selectedDate && selectedTime) {
      confirmBtn.disabled = false;
      confirmBtn.style.opacity = '1';
    } else {
      confirmBtn.disabled = true;
      confirmBtn.style.opacity = '0.5';
    }
  }

  // Attach modal open events
  document.addEventListener('click', e => {
    if(e.target.closest('.book-btn')) {
      const btn = e.target.closest('.book-btn');
      selectedPsych = {
        id: btn.dataset.id,
        name: btn.dataset.name
      };
      document.getElementById('modal-psych-name').textContent = selectedPsych.name;
      
      // Reset selections
      dateBtns.forEach(b => b.classList.remove('selected'));
      timeBtns.forEach(b => b.classList.remove('selected'));
      selectedDate = null;
      selectedTime = null;
      checkConfirmState();
      
      modal.open();
    }
  });

  function renderPsychologists(data) {
    const grid = document.getElementById('psych-grid');
    if(!grid) return;
    
    grid.innerHTML = '';
    
    data.forEach(p => {
      const card = document.createElement('div');
      card.className = 'card flex flex-col items-center text-center';
      
      const languages = p.languages.map(l => `<span class="badge">${l}</span>`).join(' ');
      
      card.innerHTML = `
        <div class="user-avatar" style="width: 80px; height: 80px; font-size: 2rem; margin-bottom: 16px;">${p.initials}</div>
        <h3 class="text-xl font-bold mb-1">${p.name}</h3>
        <p class="text-sm text-muted mb-3" style="min-height: 40px;">${p.specialization}</p>
        
        <div class="flex gap-2 justify-center mb-4">
          ${languages}
        </div>
        
        <div class="flex justify-between w-full items-center mt-auto pt-4 border-t border-muted" style="border-top: 1px solid var(--border);">
          <div>
            <div class="text-amber font-bold"><i class="fas fa-star"></i> ${p.rating}</div>
            <div class="text-sm text-muted">₹${p.price}/session</div>
          </div>
          <button class="btn-primary book-btn" data-id="${p.id}" data-name="${p.name}">Book 30-min</button>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  function renderBookings(bookings) {
    const list = document.getElementById('upcoming-sessions-list');
    if(!list) return;
    
    if(bookings.length === 0) {
      list.innerHTML = `<p class="text-muted text-sm text-center py-4">No upcoming sessions</p>`;
      return;
    }

    list.innerHTML = '';
    bookings.forEach(b => {
      const item = document.createElement('div');
      item.className = 'card flex justify-between items-center mb-4';
      item.innerHTML = `
        <div>
          <h4 class="font-bold">${b.psychName}</h4>
          <p class="text-sm text-muted"><i class="far fa-calendar-alt"></i> ${b.date}</p>
        </div>
        <div class="flex items-center gap-4">
          <a href="#" class="text-teal text-sm font-bold underline"><i class="fab fa-whatsapp"></i> Join via WhatsApp</a>
          <a href="#" class="text-coral text-xs">Cancel</a>
        </div>
      `;
      list.appendChild(item);
    });
  }

  function generateDatepicker() {
    const container = document.getElementById('datepicker-grid');
    if(!container) return;
    
    const now = new Date();
    let html = '';
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    for(let i=1; i<=7; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() + i);
      
      const dayName = days[d.getDay()];
      const dayNum = d.getDate();
      const dateStr = d.toISOString().split('T')[0];
      
      html += `
        <button class="date-btn" data-date="${dateStr}">
          <div class="text-xs text-muted mb-1">${dayName}</div>
          <div class="font-bold text-lg">${dayNum}</div>
        </button>
      `;
    }
    
    container.innerHTML = html;
  }
});
