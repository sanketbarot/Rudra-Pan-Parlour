/* ============================================
   STORAGE - LocalStorage Operations
   ============================================ */
const Storage = {

  getCredentials() {
    const s = localStorage.getItem(CONFIG.KEYS.CREDENTIALS);
    if (s) return JSON.parse(s);
    this.setCredentials(CONFIG.DEFAULT_CREDENTIALS);
    return CONFIG.DEFAULT_CREDENTIALS;
  },

  setCredentials(c) {
    localStorage.setItem(CONFIG.KEYS.CREDENTIALS, JSON.stringify(c));
  },

  updatePassword(np) {
    const c = this.getCredentials();
    c.password = np;
    this.setCredentials(c);
  },

  login(u) {
    localStorage.setItem(CONFIG.KEYS.LOGGED_IN, 'true');
    localStorage.setItem(CONFIG.KEYS.CURRENT_USER, u);
  },

  logout() {
    localStorage.removeItem(CONFIG.KEYS.LOGGED_IN);
    localStorage.removeItem(CONFIG.KEYS.CURRENT_USER);
  },

  isLoggedIn() {
    return localStorage.getItem(CONFIG.KEYS.LOGGED_IN) === 'true';
  },

  getCurrentUser() {
    return localStorage.getItem(CONFIG.KEYS.CURRENT_USER) || 'Admin';
  },

  setRememberMe(u) { localStorage.setItem(CONFIG.KEYS.REMEMBER_ME, u); },
  getRememberMe()  { return localStorage.getItem(CONFIG.KEYS.REMEMBER_ME) || ''; },
  clearRememberMe(){ localStorage.removeItem(CONFIG.KEYS.REMEMBER_ME); },

  getTransactions() {
    const d = localStorage.getItem(CONFIG.KEYS.TRANSACTIONS);
    const initialized = localStorage.getItem('rudra_initialized');
    if (!initialized) {
      localStorage.setItem('rudra_initialized', 'true');
      return this.generateMockTransactions();
    }
    return d ? JSON.parse(d) : [];
  },

  generateMockTransactions() {
    const txs = [];
    const now = new Date();
    
    // Generate data for the last 30 days
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayOfWeek = d.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      
      // Income transactions (higher volume on weekends)
      const numSales = isWeekend ? Math.floor(Math.random() * 5) + 6 : Math.floor(Math.random() * 4) + 3;
      for (let s = 0; s < numSales; s++) {
        const hr = String(Math.floor(Math.random() * 14) + 8).padStart(2, '0');
        const min = String(Math.floor(Math.random() * 60)).padStart(2, '0');
        const timeStr = `${hr}:${min}`;
        
        const prand = Math.random();
        const payment = prand < 0.45 ? 'UPI' : prand < 0.9 ? 'Cash' : prand < 0.96 ? 'Card' : 'Credit';
        
        let cat = 'Others';
        if (payment === 'Cash') cat = 'Cash';
        else if (payment === 'UPI' || payment === 'Card') cat = 'Online';
        
        let amount = (Math.floor(Math.random() * 8) + 1) * 15;
        const note = payment === 'Credit' ? 'Udhar record' : '';
        
        txs.push({
          id: 'tx_mock_' + dateStr + '_' + s + '_' + Math.random().toString(36).substr(2, 5),
          type: 'income',
          category: cat,
          date: dateStr,
          time: timeStr,
          amount: amount,
          payment: payment,
          note: note,
          createdAt: new Date(dateStr + 'T' + timeStr + ':00').toISOString()
        });
      }
      
      // Expense transactions
      const numExpenses = Math.random() < 0.3 ? 0 : Math.random() < 0.7 ? 1 : 2;
      for (let e = 0; e < numExpenses; e++) {
        const hr = String(Math.floor(Math.random() * 12) + 9).padStart(2, '0');
        const min = String(Math.floor(Math.random() * 60)).padStart(2, '0');
        const timeStr = `${hr}:${min}`;
        
        let cat = 'Others';
        const rand = Math.random();
        if (rand < 0.45) cat = 'Stock (Maal)';
        else if (rand < 0.8) cat = 'Cold Drink';
        
        let amount = 50;
        if (cat === 'Stock (Maal)') amount = (Math.floor(Math.random() * 6) + 2) * 100;
        else if (cat === 'Cold Drink') amount = (Math.floor(Math.random() * 4) + 1) * 60;
        else amount = (Math.floor(Math.random() * 5) + 1) * 20;
        
        const payment = Math.random() < 0.7 ? 'Cash' : 'UPI';
        
        txs.push({
          id: 'tx_mock_exp_' + dateStr + '_' + e + '_' + Math.random().toString(36).substr(2, 5),
          type: 'expense',
          category: cat,
          date: dateStr,
          time: timeStr,
          amount: amount,
          payment: payment,
          note: cat === 'Stock (Maal)' ? 'Weekly inventory stock' : '',
          createdAt: new Date(dateStr + 'T' + timeStr + ':00').toISOString()
        });
      }
    }
    
    txs.sort((a, b) => new Date(b.date + 'T' + b.time) - new Date(a.date + 'T' + a.time));
    localStorage.setItem(CONFIG.KEYS.TRANSACTIONS, JSON.stringify(txs));
    return txs;
  },

  setTransactions(txs) {
    localStorage.setItem(CONFIG.KEYS.TRANSACTIONS, JSON.stringify(txs));
    // Dispatch event for real-time updates
    window.dispatchEvent(new CustomEvent('transactionsUpdated', { detail: txs }));
  },

  addTransaction(tx) {
    const txs = this.getTransactions();
    tx.id = this.generateId();
    tx.createdAt = new Date().toISOString();
    txs.unshift(tx);
    this.setTransactions(txs);
    return tx;
  },

  updateTransaction(id, data) {
    const txs = this.getTransactions();
    const i = txs.findIndex(t => t.id === id);
    if (i !== -1) {
      txs[i] = { ...txs[i], ...data, updatedAt: new Date().toISOString() };
      this.setTransactions(txs);
      return txs[i];
    }
    return null;
  },

  deleteTransaction(id) {
    const txs = this.getTransactions().filter(t => t.id !== id);
    this.setTransactions(txs);
  },

  getTransactionById(id) {
    return this.getTransactions().find(t => t.id === id) || null;
  },

  clearTransactions() {
    this.setTransactions([]);
  },

  getTodayTransactions() {
    const today = Helper.getTodayDate();
    return this.getTransactions().filter(t => t.date === today);
  },

  getMonthTransactions() {
    const now = new Date();
    const prefix = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
    return this.getTransactions().filter(t => t.date && t.date.startsWith(prefix));
  },

  getWeekTransactions() {
    const txs = this.getTransactions();
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(today.getDate() - 6);
    return txs.filter(t => {
      if (!t.date) return false;
      const d = new Date(t.date);
      return d >= weekAgo && d <= today;
    });
  },

  calcTotals(txs) {
    const income  = txs.filter(t => t.type==='income') .reduce((s,t)=>s+t.amount, 0);
    const expense = txs.filter(t => t.type==='expense').reduce((s,t)=>s+t.amount, 0);
    return { income, expense, profit: income - expense };
  },

  getSettings() {
    const s = localStorage.getItem(CONFIG.KEYS.SETTINGS);
    return s ? JSON.parse(s) : { theme: 'unique', currency: '₹', notifications: true };
  },

  saveSettings(s) {
    localStorage.setItem(CONFIG.KEYS.SETTINGS, JSON.stringify(s));
  },

  generateId() {
    return 'tx_' + Date.now() + '_' + Math.random().toString(36).substr(2,9);
  }
};