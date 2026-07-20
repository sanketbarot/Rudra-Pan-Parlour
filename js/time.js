/* ============================================
   TIME - Real-time IST Clock
   ============================================ */
const Time = {
  intervals: [],

  getIST() {
    const now = new Date();
    const offset = 5.5 * 60 * 60 * 1000;
    return new Date(now.getTime() + (now.getTimezoneOffset()*60000) + offset);
  },

  formatFull(ist) {
    let h = ist.getHours();
    const m    = String(ist.getMinutes()).padStart(2,'0');
    const s    = String(ist.getSeconds()).padStart(2,'0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h%12||12;
    return `${String(h).padStart(2,'0')}:${m}:${s} ${ampm}`;
  },

  formatShort(ist) {
    let h = ist.getHours();
    const m    = String(ist.getMinutes()).padStart(2,'0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h%12||12;
    return `${String(h).padStart(2,'0')}:${m} ${ampm}`;
  },

  formatDateLong(ist) {
    const days   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    return `${days[ist.getDay()]}, ${ist.getDate()} ${months[ist.getMonth()]} ${ist.getFullYear()}`;
  },

  getTodayIST() {
    const ist = this.getIST();
    const y = ist.getFullYear();
    const m = String(ist.getMonth()+1).padStart(2,'0');
    const d = String(ist.getDate()).padStart(2,'0');
    return `${y}-${m}-${d}`;
  },

  getCurrentTimeIST() {
    const ist = this.getIST();
    return `${String(ist.getHours()).padStart(2,'0')}:${String(ist.getMinutes()).padStart(2,'0')}`;
  },

  initLoginClock() {
    const timeEl = document.getElementById('loginTime');
    const dateEl = document.getElementById('loginDate');
    if (!timeEl) return;
    const tick = () => {
      const ist = this.getIST();
      if (timeEl) timeEl.textContent = this.formatFull(ist);
      if (dateEl) dateEl.textContent = this.formatDateLong(ist);
    };
    tick();
    const id = setInterval(tick, 1000);
    this.intervals.push(id);
  },

  initHeaderClock() {
    const el   = document.getElementById('headerTime');
    const date = document.getElementById('headerDate');
    const tick = () => {
      const ist = this.getIST();
      if (el)   el.textContent   = this.formatFull(ist);
      if (date) date.textContent = this.formatDateLong(ist);
    };
    tick();
    const id = setInterval(tick, 1000);
    this.intervals.push(id);
  },

  initDashboardClock() {
    const main = document.getElementById('istTimeMain');
    const date = document.getElementById('welcomeDate');
    const tick = () => {
      const ist = this.getIST();
      if (main) main.textContent = this.formatFull(ist);
      if (date) date.textContent = this.formatDateLong(ist);
    };
    tick();
    const id = setInterval(tick, 1000);
    this.intervals.push(id);
  },

  clearAll() {
    this.intervals.forEach(clearInterval);
    this.intervals = [];
  }
};