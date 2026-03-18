// Streaks Page Logic
document.addEventListener('DOMContentLoaded', async () => {
  Auth.requireUser();

  try {
    const user = await API.getUser();
    
    document.getElementById('stat-current-streak').textContent = user.streak;
    document.getElementById('stat-best-streak').textContent = user.longestStreak;
    document.getElementById('stat-total-clean').textContent = user.cleanDays;
    
    // Remove stat skeletons
    document.querySelectorAll('.stat-number.skeleton').forEach(el => el.classList.remove('skeleton'));

    // Heatmap Logic
    const streakData = await API.getStreakData();
    renderHeatmap(streakData);

    // Relapse logs
    const relapses = await API.getRelapses();
    renderRelapses(relapses);

  } catch (e) {
    console.error(e);
    Toast.show("Failed to load streak data.", "error");
  }

  // Relapse Modal Logic
  const logModal = new Modal('relapse-modal');
  const logBtn = document.getElementById('log-relapse-btn');
  
  if (logBtn) {
    logBtn.addEventListener('click', () => logModal.open());
  }

  // Trigger selector behavior
  let selectedTrigger = null;
  const triggerBtns = document.querySelectorAll('.trigger-btn');
  
  triggerBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      triggerBtns.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedTrigger = btn.dataset.trigger;
    });
  });

  // Submit log
  const submitBtn = document.getElementById('submit-log-btn');
  submitBtn?.addEventListener('click', async () => {
    if (!selectedTrigger) {
      Toast.show("Please select a cause.", "warning");
      return;
    }
    
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    
    const note = document.getElementById('relapse-note').value;
    
    await API.logRelapse({ trigger: selectedTrigger, note });
    
    Toast.show("Logged. We're proud of your honesty. Start again.");
    logModal.close();
    
    setTimeout(() => {
      window.location.reload();
    }, 1500);
  });
});

function renderHeatmap(data) {
  const grid = document.getElementById('heatmap-grid');
  if (!grid) return;
  
  grid.innerHTML = '';
  // Data comes as 90 days array from oldest to newest or newest to oldest. API sends newest to oldest (i=89 to 0).
  // Actually, api.js:
  // for(let i=89; i>=0; i--) -> i=89 is 89 days ago, i=0 is today.
  // So data[0] is 89 days ago.
  
  // Format for CSS grid (column flow, 7 rows)
  data.forEach((day, index) => {
    const cell = document.createElement('div');
    cell.className = 'heatmap-cell';
    
    if (day.status === 'clean') cell.classList.add('clean');
    if (day.status === 'relapse') cell.classList.add('relapse');
    
    let labelText = "No data";
    if (day.status === 'clean') labelText = "Clean day";
    if (day.status === 'relapse') labelText = "Relapse";
    
    const formattedDate = new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    cell.setAttribute('data-tooltip', `${formattedDate}: ${labelText}`);
    
    grid.appendChild(cell);
  });
}

function renderRelapses(relapses) {
  const container = document.getElementById('relapses-list');
  if (!container) return;
  
  container.innerHTML = '';
  
  relapses.forEach(r => {
    const triggerClasses = {
      'stress': 'trigger-stress',
      'boredom': 'trigger-boredom',
      'loneliness': 'trigger-loneliness',
      'latenight': 'trigger-latenight'
    };
    
    const displayNames = {
      'stress': 'Stress',
      'boredom': 'Boredom',
      'loneliness': 'Loneliness',
      'latenight': 'Late Night'
    };

    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="flex justify-between items-center mb-2">
        <div class="font-bold">${new Date(r.date).toLocaleDateString('en-US', {month: 'long', day: 'numeric', year: 'numeric'})}</div>
        <div class="trigger-badge ${triggerClasses[r.trigger]}">${displayNames[r.trigger]}</div>
      </div>
      <p class="text-secondary text-sm">${r.note}</p>
    `;
    
    container.appendChild(card);
  });
}
