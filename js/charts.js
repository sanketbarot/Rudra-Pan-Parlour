/* ============================================
   CHARTS - Chart.js Wrappers
   ============================================ */
const Charts = {
  instances: {},

  destroy(id) {
    if (this.instances[id]) {
      this.instances[id].destroy();
      delete this.instances[id];
    }
  },

  getTextColor() {
    return getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim() || '#aaa';
  },

  getGridColor() {
    return getComputedStyle(document.documentElement).getPropertyValue('--border-subtle').trim() || '#333';
  },

  getThemeColor(varName, fallback) {
    return getComputedStyle(document.documentElement).getPropertyValue(varName).trim() || fallback;
  },

  getThemeRGBA(varName, alpha, fallbackRgb) {
    const val = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
    if (!val) return `rgba(${fallbackRgb}, ${alpha})`;
    if (val.startsWith('#')) {
      const r = parseInt(val.slice(1, 3), 16);
      const g = parseInt(val.slice(3, 5), 16);
      const b = parseInt(val.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
    if (val.startsWith('rgb')) {
      const parts = val.match(/\d+/g);
      if (parts && parts.length >= 3) {
        return `rgba(${parts[0]}, ${parts[1]}, ${parts[2]}, ${alpha})`;
      }
    }
    return `rgba(${fallbackRgb}, ${alpha})`;
  },

  baseOpts(extraPlugins = {}) {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark' || 
                   !document.documentElement.getAttribute('data-theme');
    
    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 800, easing: 'easeInOutQuart' },
      plugins: {
        legend: {
          labels: {
            color: this.getTextColor(),
            font: { family: 'Poppins', size: 11 },
            padding: 16,
            usePointStyle: true
          }
        },
        tooltip: {
          backgroundColor: isDark ? 'rgba(15, 26, 15, 0.95)' : 'rgba(30, 41, 59, 0.95)',
          titleColor: '#fff',
          bodyColor: '#ddd',
          borderColor: this.getThemeColor('--primary-dark', '#0F3CC9'),
          borderWidth: 1,
          padding: 12,
          titleFont: { family: 'Poppins', weight: '600' },
          bodyFont:  { family: 'Poppins' },
          callbacks: {
            label: ctx => ` ₹${parseFloat(ctx.raw||0).toLocaleString('en-IN', {minimumFractionDigits:2})}`
          }
        },
        ...extraPlugins
      }
    };
  },

  scaleOpts() {
    return {
      x: {
        ticks: { color: this.getTextColor(), font: { family: 'Poppins', size: 10 } },
        grid:  { color: this.getGridColor() }
      },
      y: {
        beginAtZero: true,
        ticks: { color: this.getTextColor(), font: { family: 'Poppins', size: 10 }, callback: v => '₹'+v },
        grid:  { color: this.getGridColor() }
      }
    };
  },

  renderIncomeExpense(txs) {
    const ctx = document.getElementById('incomeExpenseChart');
    if (!ctx) return;
    this.destroy('incomeExpense');
    const days = Helper.getLastNDays(7);
    const inc  = days.map(d => txs.filter(t=>t.date===d&&t.type==='income') .reduce((s,t)=>s+t.amount,0));
    const exp  = days.map(d => txs.filter(t=>t.date===d&&t.type==='expense').reduce((s,t)=>s+t.amount,0));

    const incColor = this.getThemeColor('--income', '#10B981');
    const expColor = this.getThemeColor('--expense', '#EF4444');

    this.instances.incomeExpense = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: days.map(d => Helper.getDayName(d) + ' ' + Helper.formatDate(d).substring(0,5)),
        datasets: [
          {
            label: 'Income',
            data: inc,
            backgroundColor: ctx => {
              const g = ctx.chart.ctx.createLinearGradient(0,0,0,300);
              g.addColorStop(0, this.getThemeRGBA('--income', 0.9, '16, 185, 129'));
              g.addColorStop(1, this.getThemeRGBA('--income', 0.15, '16, 185, 129'));
              return g;
            },
            borderColor: incColor,
            borderWidth: 2,
            borderRadius: 8,
            borderSkipped: false
          },
          {
            label: 'Expense',
            data: exp,
            backgroundColor: ctx => {
              const g = ctx.chart.ctx.createLinearGradient(0,0,0,300);
              g.addColorStop(0, this.getThemeRGBA('--expense', 0.9, '239, 68, 68'));
              g.addColorStop(1, this.getThemeRGBA('--expense', 0.15, '239, 68, 68'));
              return g;
            },
            borderColor: expColor,
            borderWidth: 2,
            borderRadius: 8,
            borderSkipped: false
          }
        ]
      },
      options: { ...this.baseOpts(), scales: this.scaleOpts() }
    });
  },

  renderWeekly(txs) {
    const ctx = document.getElementById('weeklyChart');
    if (!ctx) return;
    this.destroy('weekly');
    const days   = Helper.getLastNDays(7);
    const profit = days.map(d => {
      const i = txs.filter(t=>t.date===d&&t.type==='income') .reduce((s,t)=>s+t.amount,0);
      const e = txs.filter(t=>t.date===d&&t.type==='expense').reduce((s,t)=>s+t.amount,0);
      return i - e;
    });

    const primaryColor = this.getThemeColor('--primary', '#0F3CC9');
    const incColor = this.getThemeColor('--income', '#10B981');
    const expColor = this.getThemeColor('--expense', '#EF4444');

    this.instances.weekly = new Chart(ctx, {
      type: 'line',
      data: {
        labels: days.map(d => Helper.getDayName(d)),
        datasets: [{
          label: 'Daily Profit/Loss',
          data: profit,
          borderColor: primaryColor,
          backgroundColor: ctx => {
            const g = ctx.chart.ctx.createLinearGradient(0,0,0,250);
            g.addColorStop(0, this.getThemeRGBA('--primary', 0.35, '15, 60, 201'));
            g.addColorStop(1, this.getThemeRGBA('--primary', 0.01, '15, 60, 201'));
            return g;
          },
          borderWidth: 2.5,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: profit.map(v => v >= 0 ? incColor : expColor),
          pointBorderColor: '#fff',
          pointRadius: 6,
          pointHoverRadius: 8
        }]
      },
      options: { ...this.baseOpts(), scales: this.scaleOpts() }
    });
  },

  renderMonthly(txs) {
    const ctx = document.getElementById('monthlyChart');
    if (!ctx) return;
    this.destroy('monthly');

    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth()-i, 1);
      months.push({
        prefix: `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`,
        label:  `${Helper.getMonthName(d.getMonth()+1)} ${d.getFullYear()}`
      });
    }

    const incColor = this.getThemeColor('--income', '#10B981');
    const expColor = this.getThemeColor('--expense', '#EF4444');

    this.instances.monthly = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: months.map(m => m.label),
        datasets: [
          {
            label: 'Income',
            data: months.map(m => txs.filter(t=>t.type==='income' &&t.date?.startsWith(m.prefix)).reduce((s,t)=>s+t.amount,0)),
            backgroundColor: this.getThemeRGBA('--income', 0.75, '16, 185, 129'),
            borderColor: incColor,
            borderWidth: 2,
            borderRadius: 6
          },
          {
            label: 'Expense',
            data: months.map(m => txs.filter(t=>t.type==='expense'&&t.date?.startsWith(m.prefix)).reduce((s,t)=>s+t.amount,0)),
            backgroundColor: this.getThemeRGBA('--expense', 0.75, '239, 68, 68'),
            borderColor: expColor,
            borderWidth: 2,
            borderRadius: 6
          }
        ]
      },
      options: { ...this.baseOpts(), scales: this.scaleOpts() }
    });
  },

  renderCategoryExpense(txs) {
    const ctx = document.getElementById('categoryExpenseChart');
    if (!ctx) return;
    this.destroy('catExp');
    const map = {};
    txs.filter(t=>t.type==='expense').forEach(t => { map[t.category]=(map[t.category]||0)+t.amount; });
    const colors = CONFIG.EXPENSE_CATEGORIES.map(c => c.color);
    const cardBg = this.getThemeColor('--bg-card', '#FFFFFF');

    this.instances.catExp = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: Object.keys(map),
        datasets: [{ data: Object.values(map), backgroundColor: colors, borderWidth: 3, borderColor: cardBg, hoverOffset: 10 }]
      },
      options: {
        ...this.baseOpts({ tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ₹${parseFloat(ctx.raw).toFixed(2)}` } } }),
        cutout: '65%'
      }
    });
  },

  renderCategoryIncome(txs) {
    const ctx = document.getElementById('categoryIncomeChart');
    if (!ctx) return;
    this.destroy('catInc');
    const map = {};
    txs.filter(t=>t.type==='income').forEach(t => { map[t.category]=(map[t.category]||0)+t.amount; });
    const colors = CONFIG.INCOME_CATEGORIES.map(c => c.color);
    const cardBg = this.getThemeColor('--bg-card', '#FFFFFF');

    this.instances.catInc = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: Object.keys(map),
        datasets: [{ data: Object.values(map), backgroundColor: colors, borderWidth: 3, borderColor: cardBg, hoverOffset: 10 }]
      },
      options: {
        ...this.baseOpts({ tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ₹${parseFloat(ctx.raw).toFixed(2)}` } } }),
        cutout: '65%'
      }
    });
  },

  renderPaymentMode(txs) {
    const ctx = document.getElementById('paymentModeChart');
    if (!ctx) return;
    this.destroy('payMode');
    const map = {};
    txs.forEach(t => { map[t.payment]=(map[t.payment]||0)+t.amount; });
    
    const primary = this.getThemeColor('--primary', '#0F3CC9');
    const income = this.getThemeColor('--income', '#10B981');
    const expense = this.getThemeColor('--expense', '#EF4444');
    const warning = this.getThemeColor('--warning', '#F59E0B');
    const clrs = [income, primary, warning, expense];

    this.instances.payMode = new Chart(ctx, {
      type: 'polarArea',
      data: {
        labels: Object.keys(map),
        datasets: [{ data: Object.values(map), backgroundColor: clrs.map(c=>c+'BB'), borderColor: clrs, borderWidth: 2 }]
      },
      options: {
        ...this.baseOpts(),
        scales: {
          r: {
            ticks: { color: this.getTextColor(), font: { family: 'Poppins', size: 10 }, backdropColor: 'transparent' },
            grid:  { color: this.getGridColor() }
          }
        }
      }
    });
  },

  renderProfitTrend(txs) {
    const ctx = document.getElementById('profitTrendChart');
    if (!ctx) return;
    this.destroy('profitTrend');
    const days = Helper.getLastNDays(14);
    let cumulative = 0;
    const data = days.map(d => {
      const i = txs.filter(t=>t.date===d&&t.type==='income') .reduce((s,t)=>s+t.amount,0);
      const e = txs.filter(t=>t.date===d&&t.type==='expense').reduce((s,t)=>s+t.amount,0);
      cumulative += (i - e);
      return cumulative;
    });

    const purpleColor = this.getThemeColor('--purple', '#8B5CF6');

    this.instances.profitTrend = new Chart(ctx, {
      type: 'line',
      data: {
        labels: days.map(d => Helper.getDayName(d)),
        datasets: [{
          label: 'Cumulative Profit',
          data,
          borderColor: purpleColor,
          backgroundColor: ctx => {
            const g = ctx.chart.ctx.createLinearGradient(0,0,0,250);
            g.addColorStop(0, this.getThemeRGBA('--purple', 0.3, '139, 92, 246'));
            g.addColorStop(1, this.getThemeRGBA('--purple', 0.02, '139, 92, 246'));
            return g;
          },
          borderWidth: 2.5,
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: purpleColor
        }]
      },
      options: { ...this.baseOpts(), scales: this.scaleOpts() }
    });
  }
};