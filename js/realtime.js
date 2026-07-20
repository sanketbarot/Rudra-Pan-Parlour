/* ============================================
   REALTIME - Live Data Updates Engine
   ============================================ */
const RealTime = {
  updateCallbacks: [],
  autoRefreshInterval: null,

  // Register a callback for data updates
  onUpdate(callback) {
    this.updateCallbacks.push(callback);
  },

  // Trigger all registered callbacks
  triggerUpdate(data) {
    this.updateCallbacks.forEach(cb => {
      try { cb(data); } catch(e) { console.warn('RealTime callback error:', e); }
    });
  },

  // Start auto-refresh for dashboard stats
  startAutoRefresh(intervalMs = 5000) {
    this.stopAutoRefresh();
    this.autoRefreshInterval = setInterval(() => {
      const txs = Storage.getTransactions();
      this.triggerUpdate(txs);
    }, intervalMs);
  },

  stopAutoRefresh() {
    if (this.autoRefreshInterval) {
      clearInterval(this.autoRefreshInterval);
      this.autoRefreshInterval = null;
    }
  },

  // Listen to storage events (cross-tab sync)
  initStorageSync() {
    window.addEventListener('storage', (e) => {
      if (e.key === CONFIG.KEYS.TRANSACTIONS) {
        const txs = e.newValue ? JSON.parse(e.newValue) : [];
        this.triggerUpdate(txs);
        Helper.showToast('Data synced from another tab', 'info', 2000);
      }
    });

    // Listen to custom event from same tab
    window.addEventListener('transactionsUpdated', (e) => {
      this.triggerUpdate(e.detail);
    });
  },

  // Animated counter update
  updateCardAnimated(elementId, newValue) {
    const el = document.getElementById(elementId);
    if (!el) return;
    const currentText = el.textContent.replace(/[₹,]/g, '');
    const currentVal  = parseFloat(currentText) || 0;
    Helper.animateValue(el, currentVal, newValue, 600);
  },

  // Flash element to show update
  flashElement(elementId, color = '#00C853') {
    const el = document.getElementById(elementId);
    if (!el) return;
    const original = el.style.backgroundColor;
    el.style.transition = 'background-color 0.3s ease';
    el.style.backgroundColor = color + '22';
    setTimeout(() => {
      el.style.backgroundColor = original;
    }, 800);
  }
};