// Authentication logic
const Auth = {
  login: (phoneOrEmail, password) => {
    if (phoneOrEmail === 'admin@rewire.in') {
      localStorage.setItem('rewire_auth', JSON.stringify({ role: 'admin', name: 'Admin', token: 'mock-admin-token' }));
      window.location.href = '/admin/index.html';
    } else {
      localStorage.setItem('rewire_auth', JSON.stringify({ role: 'user', name: 'Arjun', token: 'mock-user-token' }));
      window.location.href = 'dashboard.html';
    }
  },

  logout: () => {
    localStorage.removeItem('rewire_auth');
    window.location.href = 'login.html';
  },

  checkAuth: () => {
    const authData = localStorage.getItem('rewire_auth');
    if (!authData) {
      window.location.href = 'login.html';
      return null;
    }
    try {
      return JSON.parse(authData);
    } catch (e) {
      window.location.href = 'login.html';
      return null;
    }
  },

  requireAdmin: () => {
    const auth = Auth.checkAuth();
    if (auth && auth.role !== 'admin') {
      window.location.href = '../dashboard.html';
    }
    return auth;
  },
  
  requireUser: () => {
    const auth = Auth.checkAuth();
    if (auth && auth.role === 'admin') {
      window.location.href = '/admin/index.html';
    }
    return auth;
  }
};

// Login Page UI Logic
document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('login-form');
  if (!loginForm) return;

  const phoneSection = document.getElementById('phone-section');
  const otpSection = document.getElementById('otp-section');
  const adminSection = document.getElementById('admin-section');
  
  const sendOtpBtn = document.getElementById('send-otp-btn');
  const verifyBtn = document.getElementById('verify-btn');
  const adminLoginBtn = document.getElementById('admin-login-btn');
  const toggleAdminBtn = document.getElementById('toggle-admin');
  
  const phoneInput = document.getElementById('phone-input');
  const emailInput = document.getElementById('admin-email');
  const passInput = document.getElementById('admin-pass');
  
  let isAdminMode = false;

  toggleAdminBtn.addEventListener('click', (e) => {
    e.preventDefault();
    isAdminMode = !isAdminMode;
    if (isAdminMode) {
      phoneSection.classList.add('hidden');
      otpSection.classList.add('hidden');
      adminSection.classList.remove('hidden');
      toggleAdminBtn.textContent = 'Continue as User';
    } else {
      phoneSection.classList.remove('hidden');
      adminSection.classList.add('hidden');
      toggleAdminBtn.textContent = 'Continue as Admin';
    }
  });

  sendOtpBtn.addEventListener('click', () => {
    if (!phoneInput.value) return;
    sendOtpBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    setTimeout(() => {
      phoneSection.classList.add('hidden');
      otpSection.classList.remove('hidden');
    }, 800);
  });

  verifyBtn.addEventListener('click', () => {
    verifyBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verifying...';
    setTimeout(() => {
      Auth.login(phoneInput.value, 'mock-otp');
    }, 800);
  });

  adminLoginBtn.addEventListener('click', () => {
    if (!emailInput.value || !passInput.value) return;
    adminLoginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
    setTimeout(() => {
      Auth.login(emailInput.value, passInput.value);
    }, 800);
  });
});

