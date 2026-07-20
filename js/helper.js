/* ============================================
   HELPER - Utility Functions
   ============================================ */
const Helper = {

  formatCurrency(amount) {
    const n = parseFloat(amount) || 0;
    return '₹' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  },

  formatCurrencyShort(amount) {
    const n = parseFloat(amount) || 0;
    if (n >= 100000) return '₹' + (n/100000).toFixed(1) + 'L';
    if (n >= 1000)   return '₹' + (n/1000).toFixed(1) + 'K';
    return '₹' + n.toFixed(0);
  },

  getTodayDate() {
    return new Date().toISOString().split('T')[0];
  },

  formatDate(d) {
    if (!d) return '—';
    const [y,m,day] = d.split('-');
    return `${day}/${m}/${y}`;
  },

  formatTime(t) {
    if (!t) return '—';
    const [h, m] = t.split(':');
    const hr = parseInt(h);
    const ampm = hr >= 12 ? 'PM' : 'AM';
    return `${hr%12||12}:${m} ${ampm}`;
  },

  getDayName(d) {
    if (!d) return '';
    const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    return days[new Date(d + 'T00:00:00').getDay()];
  },

  getMonthName(n) {
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return months[n-1] || '';
  },

  getLastNDays(n) {
    return Array.from({length: n}, (_,i) => {
      const d = new Date();
      d.setDate(d.getDate() - (n-1-i));
      return d.toISOString().split('T')[0];
    });
  },

  showToast(msg, type='info', duration=3500) {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const icons = { success:'fa-check-circle', error:'fa-times-circle', info:'fa-info-circle', warning:'fa-exclamation-triangle' };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <div class="toast-icon"><i class="fas ${icons[type]||icons.info}"></i></div>
      <div class="toast-body">
        <span class="toast-title">${type.charAt(0).toUpperCase()+type.slice(1)}</span>
        <span class="toast-msg">${msg}</span>
      </div>
      <button class="toast-close" onclick="this.parentElement.remove()">
        <i class="fas fa-times"></i>
      </button>
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'toastSlideOut 0.4s ease forwards';
      setTimeout(() => toast.remove(), 400);
    }, duration);
  },

  capitalize(s) {
    if (!s) return '';
    return s.charAt(0).toUpperCase() + s.slice(1);
  },

  truncate(s, max=25) {
    if (!s) return '—';
    return s.length > max ? s.substring(0, max) + '...' : s;
  },

  getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    if (h < 21) return 'Good Evening';
    return 'Good Night';
  },

  applyStoredTheme() {
    const settings = Storage.getSettings();
    document.documentElement.setAttribute('data-theme', settings.theme || 'dark');
  },

  animateValue(el, start, end, duration=800) {
    if (!el) return;
    const startTime = performance.now();
    const update = (currentTime) => {
      const elapsed  = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3);
      const current  = start + (end - start) * eased;
      el.textContent = this.formatCurrency(current);
      if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  },

  getFullDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    const days   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }
};