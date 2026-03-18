// Dashboard Page Logic
document.addEventListener('DOMContentLoaded', async () => {
  // Check auth
  Auth.requireUser();

  // Load Dashboard Data
  try {
    const user = await API.getUser();
    
    // Update Greeting text
    document.getElementById('greeting-name').textContent = user.name;
    document.getElementById('streak-days-subtitle').textContent = user.streak;
    document.getElementById('current-date').textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    
    // Update Streak Hero Ring
    document.getElementById('main-streak').textContent = user.streak;
    
    const maxGoal = 90;
    const progress = Math.min((user.streak / maxGoal) * 100, 100);
    document.getElementById('goal-progress').textContent = `${Math.round(progress)}% there`;
    
    // Set circle dasharray and offset
    const circle = document.querySelector('.progress-ring-circle');
    const radius = circle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    
    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    const offset = circumference - (progress / 100) * circumference;
    
    // Animate stroke dashoffset after a small delay
    setTimeout(() => {
      circle.style.strokeDashoffset = offset;
    }, 100);

    // Update Stats
    document.getElementById('stat-current-streak').textContent = `${user.streak} days`;
    document.getElementById('stat-longest-streak').textContent = `${user.longestStreak} days`;
    document.getElementById('stat-relapses').textContent = user.relapses;
    document.getElementById('stat-clean-days').textContent = user.cleanDays;

    // Remove skeletons and show content
    document.querySelectorAll('.skeleton').forEach(el => el.classList.remove('skeleton'));

    // Render Chart
    const moods = await API.getMoods();
    renderMoodChart(moods);
    
  } catch (error) {
    console.error("Error loading dashboard data:", error);
    Toast.show("Failed to load dashboard data.", "error");
  }

  // SOS Modal Logic
  const sosBtn = document.getElementById('sos-btn');
  const sosModal = new Modal('sos-modal');

  if (sosBtn) {
    sosBtn.addEventListener('click', () => {
      sosModal.open();
    });
  }
});

function renderMoodChart(moods) {
  const ctx = document.getElementById('moodChart');
  if (!ctx) return;
  
  if (typeof Chart === 'undefined') {
    console.warn("Chart.js is not loaded.");
    return;
  }

  // Reverse to chronological order
  const labels = moods.map(m => m.date).reverse();
  const data = moods.map(m => m.score).reverse();

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Mood Score',
        data: data,
        borderColor: '#1D9E75',
        backgroundColor: 'rgba(29, 158, 117, 0.1)',
        borderWidth: 2,
        pointBackgroundColor: '#1E2130',
        pointBorderColor: '#1D9E75',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        fill: true,
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#1E2130',
          titleColor: '#F0F0F0',
          bodyColor: '#1D9E75',
          borderColor: '#2A2D3E',
          borderWidth: 1,
          padding: 10,
          displayColors: false,
          callbacks: {
            label: function(context) {
              return `Score: ${context.parsed.y}/5`;
            }
          }
        }
      },
      scales: {
        y: {
          min: 1,
          max: 5,
          ticks: {
            stepSize: 1,
            color: '#9CA3AF'
          },
          grid: {
            color: '#2A2D3E',
            drawBorder: false
          }
        },
        x: {
          ticks: {
            color: '#9CA3AF',
            maxTicksLimit: 7
          },
          grid: {
            display: false,
            drawBorder: false
          }
        }
      }
    }
  });
}
