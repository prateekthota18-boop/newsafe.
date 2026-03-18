// Progress/Analytics Logic
document.addEventListener('DOMContentLoaded', async () => {
  Auth.requireUser();

  try {
    const user = await API.getUser();
    
    // Remove skeletons
    document.querySelectorAll('.skeleton').forEach(el => el.classList.remove('skeleton'));

    // Render Weekly Mood Chart
    renderWeeklyMoodChart();

    // Render Trigger Analysis Chart
    renderTriggerChart();

    // Render Time of Day Heatmap (Mock Data)
    renderTODHeatmap();

    // Render Timeline
    renderBrainTimeline(user.streak);

  } catch (error) {
    console.error("Failed to load progress data", error);
    Toast.show("Failed to load analytics data", "error");
  }
});

function renderWeeklyMoodChart() {
  const ctx = document.getElementById('weeklyMoodChart');
  if (!ctx || typeof Chart === 'undefined') return;

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [{
        label: 'Average Mood',
        data: [3, 4, 3.5, 4.2, 4.5, 4.8, 4.2],
        backgroundColor: '#1D9E75',
        borderRadius: 4,
        barPercentage: 0.6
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
          callbacks: {
            label: (ctx) => `Score: ${ctx.raw}/5`
          }
        }
      },
      scales: {
        y: {
          min: 0,
          max: 5,
          ticks: { stepSize: 1, color: '#9CA3AF' },
          grid: { color: '#2A2D3E' }
        },
        x: {
          ticks: { color: '#9CA3AF' },
          grid: { display: false }
        }
      }
    }
  });
}

function renderTriggerChart() {
  const ctx = document.getElementById('triggerChart');
  if (!ctx || typeof Chart === 'undefined') return;

  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Stress', 'Boredom', 'Loneliness', 'Late Night'],
      datasets: [{
        data: [40, 30, 20, 10],
        backgroundColor: [
          '#F59E0B', // Amber
          '#9CA3AF', // Gray
          '#818CF8', // Indigo
          '#1E2130'  // Dark
        ],
        borderWidth: 2,
        borderColor: '#1E2130',
        hoverOffset: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#1E2130',
          callbacks: {
            label: (ctx) => ` ${ctx.label}: ${ctx.raw}%`
          }
        }
      }
    }
  });
}

function renderTODHeatmap() {
  const container = document.getElementById('tod-heatmap-container');
  if (!container) return;
  
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  let html = '';
  
  days.forEach((day, index) => {
    html += `<div class="tod-row">
      <div class="tod-label">${day}</div>
      <div class="flex gap-1">`;
      
    for (let h = 0; h < 24; h++) {
      let intensity = 0;
      // Mock data logic reflecting "Late night" triggers
      if (h >= 22 || h <= 2) {
        intensity = Math.random() > 0.5 ? Math.floor(Math.random() * 4) + 1 : 0;
      }
      
      // Some random afternoon stress
      if (h >= 14 && h <= 16 && Math.random() > 0.8) {
        intensity = Math.floor(Math.random() * 3) + 1;
      }

      html += `<div class="tod-cell" data-intensity="${intensity}" title="${day} at ${h}:00 - ${intensity} relapses"></div>`;
    }
    
    html += `</div></div>`;
  });
  
  // Hours labels
  html += `<div class="tod-hours">`;
  for (let h = 0; h < 24; h += 3) {
    html += `<div class="tod-hour-label" style="width: 84px">${h}h</div>`;
  }
  html += `</div>`;
  
  container.innerHTML = html;
}

function renderBrainTimeline(streak) {
  const markers = document.querySelectorAll('.timeline-marker');
  const progressLine = document.getElementById('timeline-progress');
  if (!progressLine) return;
  
  const daysArr = [7, 14, 30, 90];
  let currentTargetIndex = 0;
  
  // Update markers
  markers.forEach((marker, index) => {
    const day = daysArr[index];
    const dot = marker.querySelector('.timeline-dot');
    
    if (streak >= day) {
      marker.classList.add('past');
      dot.innerHTML = '<i class="fas fa-check"></i>';
      currentTargetIndex = index + 1;
    } else if (index === currentTargetIndex) {
      marker.classList.add('current');
    }
  });
  
  // Animate progress line
  setTimeout(() => {
    let progressPercent = 0;
    if (streak >= 90) {
      progressPercent = 100;
    } else {
      // Approximate interpolation based on the 4 segments
      let segment = currentTargetIndex;
      let prevDay = segment > 0 ? daysArr[segment - 1] : 0;
      let nextDay = daysArr[segment];
      let basePercent = (segment / 3) * 100;
      
      let segmentProgress = (streak - prevDay) / (nextDay - prevDay);
      progressPercent = basePercent + (segmentProgress * 33.33); // 33.33% per segment roughly
    }
    
    // Check orientation for CSS height vs width mapping
    if (window.innerWidth <= 768) {
      progressLine.style.height = `${Math.min(100, Math.max(0, progressPercent))}%`;
      progressLine.style.width = '4px';
    } else {
      progressLine.style.width = `${Math.min(100, Math.max(0, progressPercent))}%`;
      progressLine.style.height = '4px';
    }
  }, 100);
}
