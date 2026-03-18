// Mock Data API
const apiDelay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));

const API = {
  // TODO: Replace with real API call to process.env.API_URL
  getUser: async () => {
    await apiDelay();
    return {
      id: 'usr_123',
      name: 'Arjun',
      phone: '+919876543210',
      streak: 23,
      longestStreak: 31,
      relapses: 1,
      cleanDays: 47,
      plan: 'pro'
    };
  },

  getMoods: async () => {
    await apiDelay();
    const moods = [];
    const now = new Date();
    for(let i=13; i>=0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      // Generate somewhat realistic mood scores (1-5)
      let score = 3 + Math.random() * 2;
      if (i === 10) score = 2; // a dip
      if (i === 5) score = 4.5; // a high
      moods.push({
        date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        score: Math.min(5, Math.max(1, score))
      });
    }
    return moods;
  },

  getStreakData: async () => {
    await apiDelay();
    const data = [];
    const now = new Date();
    for(let i=89; i>=0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      let status = 'clean';
      if (i > 47) status = 'none'; // before tracking began
      if (i === 10 || i === 25) status = 'relapse'; // some relapses
      data.push({
        date: d.toISOString().split('T')[0],
        status
      });
    }
    return data;
  },

  getRelapses: async () => {
    await apiDelay();
    return [
      { date: '2023-10-15', trigger: 'boredom', note: 'Late night scrolling led to it.' },
      { date: '2023-09-30', trigger: 'stress', note: 'Exam pressure was too much.' }
    ];
  },

  getPsychologists: async () => {
    await apiDelay();
    return [
      { id: 'p1', name: 'Dr. Priya Sharma', initials: 'PS', specialization: 'Behavioral Therapy, Addiction Counseling', languages: ['Hindi', 'English'], rating: 4.8, price: 750 },
      { id: 'p2', name: 'Dr. Rahul Verma', initials: 'RV', specialization: 'CBT, Adolescent Psychology', languages: ['English', 'Marathi'], rating: 4.9, price: 900 },
      { id: 'p3', name: 'Dr. Ananya Desai', initials: 'AD', specialization: 'Trauma Counseling, Habit Reversal', languages: ['Hindi', 'Gujarati'], rating: 4.7, price: 600 }
    ];
  },

  getBookedSessions: async () => {
    await apiDelay();
    return [
      { id: 's1', psychName: 'Dr. Priya Sharma', date: 'Tomorrow, 4:00 PM', status: 'upcoming' }
    ];
  },

  logRelapse: async (data) => {
    await apiDelay();
    console.log("Logged relapse:", data);
    return { success: true };
  },

  bookSession: async (data) => {
    await apiDelay();
    console.log("Booked session:", data);
    return { success: true };
  },

  // Admin APIs
  getAdminStats: async () => {
    await apiDelay();
    return {
      totalUsers: 1247,
      activeThisWeek: 389,
      proSubscribers: 156,
      sessionsBooked: 43
    };
  },

  getAdminUsers: async () => {
    await apiDelay();
    const users = [];
    const plans = ['free', 'pro', 'pro_psych'];
    for(let i=0; i<20; i++) {
      users.push({
        id: `USR-${1000 + i}`,
        streak: Math.floor(Math.random() * 60),
        plan: plans[Math.floor(Math.random() * plans.length)],
        lastActive: `${Math.floor(Math.random() * 24)}h ago`,
        relapses: Math.floor(Math.random() * 5),
        psychologist: Math.random() > 0.8 ? 'Dr. Sharma' : 'None'
      });
    }
    return users;
  },
  
  getConversations: async () => {
    await apiDelay();
    const convos = [];
    for(let i=0; i<15; i++) {
      const isFlagged = Math.random() > 0.8;
      convos.push({
        id: `USR-${2000 + i}`,
        lastMessage: isFlagged ? "I can't take this anymore, feeling terrible." : "Checking in for day 12.",
        time: `${Math.floor(Math.random() * 60)}m ago`,
        status: isFlagged ? 'flagged' : (Math.random() > 0.5 ? 'active' : 'inactive')
      });
    }
    return convos;
  }
};
