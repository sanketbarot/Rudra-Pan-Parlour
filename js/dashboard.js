/* ============================================
   DASHBOARD PAGE LOGIC - Real-time Updates
   ============================================ */
document.addEventListener('DOMContentLoaded', () => {
  if (!Storage.isLoggedIn()) { window.location.href = 'index.html'; return; }

  Helper.applyStoredTheme();
  Time.initHeaderClock();
  Time.initDashboardClock();
  initSidebarCommon();
  initLogoutCommon();

  // Welcome
  const user = Storage.getCurrentUser();
  setEl('welcomeMsg', `${Helper.getGreeting()}, ${Helper.capitalize(user)}! 👋`);
  setEl('profileName', Helper.capitalize(user));

  // Initial load
  loadDashboard();

  // Real-time updates
  RealTime.initStorageSync();
  RealTime.onUpdate(() => {
    loadDashboard();
    flashAllCards();
  });
  RealTime.startAutoRefresh(10000);

  // Mini sparkline charts
  setTimeout(initSparklines, 300);
});

function loadDashboard() {
  const txs      = Storage.getTransactions();
  const today    = Storage.getTodayTransactions();
  const month    = Storage.getMonthTransactions();
  const todayTot = Storage.calcTotals(today);
  const allTot   = Storage.calcTotals(txs);
  const monthTot = Storage.calcTotals(month);

  // Animate card values
  RealTime.updateCardAnimated('todayIncome',  todayTot.income);
  RealTime.updateCardAnimated('todayExpense', todayTot.expense);
  RealTime.updateCardAnimated('todayProfit',  todayTot.profit);
  RealTime.updateCardAnimated('cashBalance',  allTot.income - allTot.expense);
  RealTime.updateCardAnimated('monthIncome',  monthTot.income);

  // Sub labels
  const todayInc = today.filter(t=>t.type==='income').length;
  const todayExp = today.filter(t=>t.type==='expense').length;
  setEl('incomeCount',   `${todayInc} transaction${todayInc!==1?'s':''}`);
  setEl('expenseCount',  `${todayExp} transaction${todayExp!==1?'s':''}`);
  setEl('profitStatus',  todayTot.profit >= 0 ? '📈 Profitable' : '📉 In Loss');
  setEl('totalTxCount',  `${txs.length} total records`);
  setEl('monthIncCount', `This month`);

  // Profit color
  const profEl = document.getElementById('todayProfit');
  if (profEl) {
    profEl.closest('.stat-card')?.setAttribute('data-status', todayTot.profit >= 0 ? 'positive' : 'negative');
  }

  // Summary section
  setEl('summaryIncome',  Helper.formatCurrency(todayTot.income));
  setEl('summaryExpense', Helper.formatCurrency(todayTot.expense));
  setEl('summaryProfit',  Helper.formatCurrency(todayTot.profit));

  const sumProfEl = document.getElementById('summaryProfit');
  if (sumProfEl) sumProfEl.className = `summary-val ${todayTot.profit >= 0 ? 'clr-income' : 'clr-expense'}`;

  // Recent transactions
  loadRecentTransactions(txs.slice(0, 10));

  // Update mini stat bar
  updateProgressBars(todayTot);
}

function updateProgressBars(tot) {
  const total = tot.income + tot.expense;
  if (total === 0) return;
  const incPct = Math.round((tot.income  / total) * 100);
  const expPct = Math.round((tot.expense / total) * 100);

  const incBar = document.getElementById('incomeBar');
  const expBar = document.getElementById('expenseBar');
  if (incBar) incBar.style.width = incPct + '%';
  if (expBar) expBar.style.width = expPct + '%';
  setEl('incomeBarPct',  incPct + '%');
  setEl('expenseBarPct', expPct + '%');
}

function loadRecentTransactions(txs) {
  const tbody  = document.getElementById('recentTbody');
  const noData = document.getElementById('noRecentData');
  const table  = document.getElementById('recentTable');
  if (!tbody) return;

  if (!txs.length) {
    table?.classList.add('hidden');
    noData?.classList.remove('hidden');
    return;
  }
  table?.classList.remove('hidden');
  noData?.classList.add('hidden');

  tbody.innerHTML = '';
  txs.forEach(tx => {
    const tr = document.createElement('tr');
    tr.className = 'fade-in-row';
    const isInc = tx.type === 'income';
    tr.innerHTML = `
      <td>
        <div class="tx-type-dot ${isInc ? 'dot-income' : 'dot-expense'}"></div>
      </td>
      <td>
        <div class="tx-cat">${getCategoryIcon(tx.category, tx.type)} ${tx.category || '—'}</div>
      </td>
      <td>${Helper.formatDate(tx.date)}</td>
      <td>${Helper.formatTime(tx.time)}</td>
      <td class="${isInc ? 'clr-income' : 'clr-expense'} fw-bold">
        ${isInc ? '+' : '-'}${Helper.formatCurrency(tx.amount)}
      </td>
      <td><span class="pay-badge">${tx.payment || '—'}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

function getCategoryIcon(cat, type) {
  const list = type === 'income' ? CONFIG.INCOME_CATEGORIES : CONFIG.EXPENSE_CATEGORIES;
  const found = list.find(c => c.name === cat);
  return found ? found.icon : '📦';
}

function flashAllCards() {
  ['card-income','card-expense','card-profit','card-balance','card-month'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('card-flash');
    setTimeout(() => el.classList.remove('card-flash'), 600);
  });
}

function initSparklines() {
  const txs  = Storage.getTransactions();
  const days  = Helper.getLastNDays(7);
  const ctx   = document.getElementById('sparklineChart');
  if (!ctx || typeof Chart === 'undefined') return;

  const incData = days.map(d =>
    txs.filter(t => t.date===d && t.type==='income').reduce((s,t)=>s+t.amount,0)
  );
  const expData = days.map(d =>
    txs.filter(t => t.date===d && t.type==='expense').reduce((s,t)=>s+t.amount,0)
  );

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: days.map(d => Helper.getDayName(d)),
      datasets: [
        {
          label: 'Income',
          data: incData,
          borderColor: '#00E676',
          backgroundColor: 'rgba(0,230,118,0.1)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 3,
          pointBackgroundColor: '#00E676'
        },
        {
          label: 'Expense',
          data: expData,
          borderColor: '#FF1744',
          backgroundColor: 'rgba(255,23,68,0.1)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 3,
          pointBackgroundColor: '#FF1744'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: 'var(--text-secondary)',
            font: { family: 'Poppins', size: 11 }
          }
        }
      },
      scales: {
        x: {
          ticks: { color: 'var(--text-muted)', font: { family: 'Poppins', size: 10 } },
          grid:  { color: 'var(--border-subtle)' }
        },
        y: {
          beginAtZero: true,
          ticks: { color: 'var(--text-muted)', callback: v => '₹'+v, font: { family: 'Poppins', size: 10 } },
          grid:  { color: 'var(--border-subtle)' }
        }
      }
    }
  });
}

function setEl(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}