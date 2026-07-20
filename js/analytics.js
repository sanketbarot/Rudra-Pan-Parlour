/* ============================================
   ANALYTICS PAGE LOGIC
   ============================================ */
document.addEventListener('DOMContentLoaded', () => {
  if (!Storage.isLoggedIn()) { window.location.href = 'index.html'; return; }

  Helper.applyStoredTheme();
  Time.initHeaderClock();
  initSidebarCommon();
  initLogoutCommon();
  loadAnalytics();

  RealTime.initStorageSync();
  RealTime.onUpdate(() => {
    loadAnalytics();
    Helper.showToast('Analytics updated!', 'info', 2000);
  });
});

function loadAnalytics() {
  const txs      = Storage.getTransactions();
  const today    = Storage.getTodayTransactions();
  const month    = Storage.getMonthTransactions();
  const todayTot = Storage.calcTotals(today);
  const monthTot = Storage.calcTotals(month);
  const allTot   = Storage.calcTotals(txs);

  // Cards
  setA('aToday_I',  todayTot.income);
  setA('aToday_E',  todayTot.expense);
  setA('aToday_P',  todayTot.profit,  true);
  setA('aMonth_I',  monthTot.income);
  setA('aMonth_E',  monthTot.expense);
  setA('aMonth_P',  monthTot.profit,  true);
  setA('aTotal_I',  allTot.income);
  setA('aTotal_E',  allTot.expense);
  setA('aTotal_P',  allTot.profit,    true);

  // Extra stats
  setEl2('statTxCount',    txs.length);
  setEl2('statAvgIncome',  Helper.formatCurrency(txs.length ? allTot.income / (txs.filter(t=>t.type==='income').length||1) : 0));
  setEl2('statAvgExpense', Helper.formatCurrency(txs.length ? allTot.expense/ (txs.filter(t=>t.type==='expense').length||1) : 0));

  // Best day
  const dayMap = {};
  txs.filter(t=>t.type==='income').forEach(t => { dayMap[t.date]=(dayMap[t.date]||0)+t.amount; });
  const bestDay = Object.entries(dayMap).sort((a,b)=>b[1]-a[1])[0];
  setEl2('statBestDay', bestDay ? `${Helper.formatDate(bestDay[0])} (${Helper.formatCurrency(bestDay[1])})` : '—');

  // Charts
  setTimeout(() => {
    Charts.renderIncomeExpense(txs);
    Charts.renderWeekly(txs);
    Charts.renderMonthly(txs);
    Charts.renderCategoryExpense(txs);
    Charts.renderCategoryIncome(txs);
    Charts.renderPaymentMode(txs);
    Charts.renderProfitTrend(txs);
  }, 100);
}

function setA(id, val, isProfit=false) {
  const el = document.getElementById(id);
  if (!el) return;
  Helper.animateValue(el, 0, val, 700);
  if (isProfit) el.style.color = val >= 0 ? 'var(--income)' : 'var(--expense)';
}

function setEl2(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}