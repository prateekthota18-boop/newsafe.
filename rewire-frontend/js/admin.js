// Admin logic
document.addEventListener('DOMContentLoaded', async () => {
  // Common Admin Init
  Auth.requireAdmin();
  
  const logoutBtn = document.getElementById('admin-logout-btn');
  logoutBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    Auth.logout();
  });

  const mobileBtn = document.getElementById('admin-mobile-btn');
  const sidebar = document.getElementById('admin-sidebar');
  mobileBtn?.addEventListener('click', () => {
    sidebar.classList.toggle('active');
  });

  // Identify Page
  if(document.getElementById('admin-dashboard-stats')) {
    initAdminDashboard();
  }
  if(document.getElementById('admin-users-table')) {
    initAdminUsers();
  }
  if(document.getElementById('admin-conversations')) {
    initAdminConversations();
  }
  if(document.getElementById('admin-psychs')) {
    initAdminPsychologists();
  }
});

async function initAdminDashboard() {
  try {
    const stats = await API.getAdminStats();
    
    document.getElementById('stat-total-users').textContent = stats.totalUsers.toLocaleString();
    document.getElementById('stat-active-users').textContent = stats.activeThisWeek.toLocaleString();
    document.getElementById('stat-pro').textContent = stats.proSubscribers.toLocaleString();
    document.getElementById('stat-sessions').textContent = stats.sessionsBooked.toLocaleString();
    
    document.querySelectorAll('.skeleton').forEach(el => el.classList.remove('skeleton'));

    // Daily Signups Chart
    const lineCtx = document.getElementById('signupChart');
    if (lineCtx && typeof Chart !== 'undefined') {
      new Chart(lineCtx, {
        type: 'line',
        data: {
          labels: Array.from({length: 30}, (_, i) => i+1),
          datasets: [{
            label: 'Signups',
            data: Array.from({length: 30}, () => Math.floor(Math.random() * 20) + 5),
            borderColor: '#1D9E75',
            backgroundColor: 'rgba(29, 158, 117, 0.1)',
            fill: true,
            tension: 0.4
          }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { x: { display: false }, y: { display: false } }
        }
      });
    }

    // Plan Distribution Chart
    const pieCtx = document.getElementById('planChart');
    if (pieCtx && typeof Chart !== 'undefined') {
      new Chart(pieCtx, {
        type: 'doughnut',
        data: {
          labels: ['Free', 'Pro', 'Pro+Psych'],
          datasets: [{
            data: [74, 21, 5],
            backgroundColor: ['#1A1D27', '#1D9E75', '#818CF8'],
            borderColor: '#1E2130',
            borderWidth: 2
          }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          cutout: '70%',
          plugins: {
            legend: { position: 'bottom', labels: { color: '#9CA3AF' } }
          }
        }
      });
    }

  } catch(e) {
    console.error(e);
  }
}

async function initAdminUsers() {
  try {
    const users = await API.getAdminUsers();
    renderUsersTable(users);
    
    // User drawer logic
    const drawer = document.getElementById('user-drawer');
    const drawerOverlay = document.getElementById('drawer-overlay');
    const closeBtn = document.querySelector('.drawer-close');
    
    const openDrawer = (user) => {
      document.getElementById('drawer-user-id').textContent = user.id;
      document.getElementById('drawer-plan').innerHTML = getPlanBadge(user.plan);
      document.getElementById('drawer-streak').textContent = `${user.streak} days`;
      document.getElementById('drawer-relapses').textContent = user.relapses;
      
      drawer.classList.add('active');
      drawerOverlay.classList.add('active');
    };
    
    closeBtn?.addEventListener('click', closeDrawer);
    drawerOverlay?.addEventListener('click', closeDrawer);
    
    function closeDrawer() {
      drawer.classList.remove('active');
      drawerOverlay.classList.remove('active');
    }

    // Delegate row clicks
    document.getElementById('admin-users-table').addEventListener('click', (e) => {
      const row = e.target.closest('tr');
      if(row && row.dataset.id) {
        const u = users.find(x => x.id === row.dataset.id);
        if(u) openDrawer(u);
      }
    });

  } catch(e) {
    console.error(e);
  }
}

function renderUsersTable(users) {
  const tbody = document.getElementById('admin-users-tbody');
  if(!tbody) return;
  
  tbody.innerHTML = '';
  users.forEach(u => {
    const tr = document.createElement('tr');
    tr.dataset.id = u.id;
    tr.innerHTML = `
      <td><div class="font-bold">${u.id}</div></td>
      <td>${u.streak} days</td>
      <td>${getPlanBadge(u.plan)}</td>
      <td><span class="text-sm text-muted">${u.lastActive}</span></td>
      <td>${u.relapses}</td>
      <td>${u.psychologist}</td>
    `;
    tbody.appendChild(tr);
  });
}

function getPlanBadge(plan) {
  if (plan === 'pro') return `<span class="badge green">PRO</span>`;
  if (plan === 'pro_psych') return `<span class="badge" style="background-color: rgba(99, 102, 241, 0.15); color: #818CF8;">PRO+PSYCH</span>`;
  return `<span class="badge">FREE</span>`;
}

async function initAdminConversations() {
  try {
    const convos = await API.getConversations();
    const list = document.getElementById('conversations-list-container');
    if(!list) return;
    
    list.innerHTML = '';
    convos.forEach(c => {
      const isFlagged = c.status === 'flagged';
      const flagIcon = isFlagged ? '<i class="fas fa-exclamation-circle text-coral"></i> ' : '';
      
      const el = document.createElement('div');
      el.className = `convo-item ${isFlagged ? 'flagged' : ''}`;
      el.innerHTML = `
        <div class="user-avatar" style="flex-shrink: 0;"><i class="fas fa-user"></i></div>
        <div style="flex: 1; min-width: 0;">
          <div class="flex justify-between items-center mb-1">
            <span class="font-bold text-sm truncate">${flagIcon}${c.id}</span>
            <span class="text-xs text-muted">${c.time}</span>
          </div>
          <div class="text-sm text-muted line-clamp-1" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${c.lastMessage}</div>
        </div>
      `;
      list.appendChild(el);
    });
  } catch(e) { console.error(e); }
}

async function initAdminPsychologists() {
  try {
    const psychs = await API.getPsychologists();
    const tbody = document.getElementById('admin-psych-tbody');
    if(!tbody) return;
    
    tbody.innerHTML = '';
    psychs.forEach(p => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><div class="font-bold">${p.name}</div><div class="text-xs text-muted">${p.specialization}</div></td>
        <td>12</td>
        <td><span class="text-amber"><i class="fas fa-star"></i> ${p.rating}</span></td>
        <td>
          <label class="toggle-switch relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked class="sr-only peer">
            <div class="w-11 h-6 bg-gray-700 rounded-full peer peer-checked:bg-teal-500 after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
            <!-- Custom CSS toggle for vanilla without Tailwind -->
            <div style="width: 44px; height: 24px; background-color: var(--accent); border-radius: 99px; position: relative;">
               <div style="width: 20px; height: 20px; background-color: white; border-radius: 50%; position: absolute; top: 2px; right: 2px; transition: all 0.2s;"></div>
            </div>
          </label>
        </td>
      `;
      tbody.appendChild(tr);
    });
    
    // Quick Add Modal
    const addBtn = document.getElementById('add-psych-btn');
    const modal = new Modal('add-psych-modal');
    addBtn?.addEventListener('click', () => modal.open());

  } catch(e) { console.error(e); }
}
