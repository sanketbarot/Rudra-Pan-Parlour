/* ============================================
   TRANSACTION PAGE LOGIC
   ============================================ */
let deleteTargetId = null;
let allTx = [];

document.addEventListener('DOMContentLoaded', () => {
  if (!Storage.isLoggedIn()) { window.location.href = 'index.html'; return; }

  Helper.applyStoredTheme();
  Time.initHeaderClock();
  initSidebarCommon();
  initLogoutCommon();
  setAutoDateTime();
  initTypeToggle();
  initForms();
  initFilters();
  initDeleteModal();
  loadTransactions();

  // Real-time sync
  RealTime.initStorageSync();
  RealTime.onUpdate(() => loadTransactions());

  // URL param
  const type = new URLSearchParams(window.location.search).get('type');
  if (type === 'expense') switchType('expense');
});

function setAutoDateTime() {
  ['income','expense'].forEach(t => {
    document.getElementById(`${t}Date`).value = Time.getTodayIST();
    document.getElementById(`${t}Time`).value = Time.getCurrentTimeIST();
  });
}

function initTypeToggle() {
  document.getElementById('incomeToggle') ?.addEventListener('click', () => switchType('income'));
  document.getElementById('expenseToggle')?.addEventListener('click', () => switchType('expense'));
}

function switchType(type) {
  const isInc = type === 'income';
  document.getElementById('incomeForm')   ?.classList.toggle('active', isInc);
  document.getElementById('expenseForm')  ?.classList.toggle('active', !isInc);
  document.getElementById('incomeToggle') ?.classList.toggle('active', isInc);
  document.getElementById('expenseToggle')?.classList.toggle('active', !isInc);

  if (!isInc) {
    document.getElementById('expenseDate').value = Time.getTodayIST();
    document.getElementById('expenseTime').value = Time.getCurrentTimeIST();
  }
}

function initForms() {
  document.getElementById('incomeFormData') ?.addEventListener('submit', e => { e.preventDefault(); saveTransaction('income');  });
  document.getElementById('expenseFormData')?.addEventListener('submit', e => { e.preventDefault(); saveTransaction('expense'); });
  document.getElementById('clearIncomeForm') ?.addEventListener('click', () => resetForm('income'));
  document.getElementById('clearExpenseForm')?.addEventListener('click', () => resetForm('expense'));
}

function saveTransaction(type) {
  const p       = type;
  const date    = document.getElementById(`${p}Date`).value;
  const time    = document.getElementById(`${p}Time`).value;
  const cat     = document.getElementById(`${p}Category`).value;
  const amount  = parseFloat(document.getElementById(`${p}Amount`).value);
  const payment = document.getElementById(`${p}Payment`).value;
  const desc    = document.getElementById(`${p}Desc`).value.trim();
  const editId  = document.getElementById(`${p}EditId`).value;

  if (!date)            { Helper.showToast('Select a date',           'error'); return; }
  if (!time)            { Helper.showToast('Select a time',           'error'); return; }
  if (!cat)             { Helper.showToast('Select a category',       'error'); return; }
  if (!amount || amount <= 0) { Helper.showToast('Enter valid amount','error'); return; }
  if (!payment)         { Helper.showToast('Select payment mode',     'error'); return; }

  const data = { type, date, time, category: cat, amount, payment, description: desc };

  if (editId) {
    Storage.updateTransaction(editId, data);
    Helper.showToast(`${Helper.capitalize(type)} updated!`, 'success');
    document.getElementById(`${p}EditId`).value = '';
    document.getElementById(`${p}SaveTxt`).textContent = `Save ${Helper.capitalize(type)}`;
  } else {
    Storage.addTransaction(data);
    Helper.showToast(`${Helper.capitalize(type)} saved! 🎉`, 'success');
    addTableRowAnimation();
  }

  resetForm(type);
  loadTransactions();
}

function resetForm(type) {
  document.getElementById(`${type}FormData`).reset();
  document.getElementById(`${type}Date`).value  = Time.getTodayIST();
  document.getElementById(`${type}Time`).value  = Time.getCurrentTimeIST();
  document.getElementById(`${type}EditId`).value = '';
  document.getElementById(`${type}SaveTxt`).textContent = `Save ${Helper.capitalize(type)}`;
}

function loadTransactions() {
  allTx = Storage.getTransactions();
  renderTransactions(allTx);
}

function renderTransactions(txs) {
  const filtered  = applyFilters(txs);
  const tbody     = document.getElementById('txTableBody');
  const noData    = document.getElementById('noTxData');
  const table     = document.getElementById('txTable');
  const badge     = document.getElementById('txCountBadge');

  if (badge) badge.textContent = `${filtered.length} Record${filtered.length!==1?'s':''}`;

  if (!filtered.length) {
    table?.classList.add('hidden');
    noData?.classList.remove('hidden');
    updateTableSummary([]);
    return;
  }

  table?.classList.remove('hidden');
  noData?.classList.add('hidden');

  tbody.innerHTML = '';
  filtered.forEach((tx, i) => {
    const isInc = tx.type === 'income';
    const tr = document.createElement('tr');
    tr.className = 'tx-row';
    tr.style.animationDelay = `${i * 0.03}s`;
    tr.innerHTML = `
      <td class="td-num">${i+1}</td>
      <td>${Helper.formatDate(tx.date)}</td>
      <td>${Helper.formatTime(tx.time)}</td>
      <td>
        <span class="type-pill ${isInc ? 'pill-income' : 'pill-expense'}">
          ${isInc ? '↑ Income' : '↓ Expense'}
        </span>
      </td>
      <td>
        <span class="cat-tag">
          ${getCatIcon(tx.category, tx.type)} ${tx.category || '—'}
        </span>
      </td>
      <td class="${isInc ? 'clr-income' : 'clr-expense'} fw-bold fs-amount">
        ${isInc ? '+' : '-'}${Helper.formatCurrency(tx.amount)}
      </td>
      <td><span class="pay-pill">${getPayIcon(tx.payment)} ${tx.payment || '—'}</span></td>
      <td class="td-desc" title="${tx.description || ''}">${Helper.truncate(tx.description||'', 20)}</td>
      <td>
        <div class="action-cell">
          <button class="act-btn edit-btn"   onclick="editTx('${tx.id}')" title="Edit">
            <i class="fas fa-pen"></i>
          </button>
          <button class="act-btn del-btn"    onclick="openDelete('${tx.id}')" title="Delete">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  updateTableSummary(filtered);
}

function getCatIcon(cat, type) {
  const list = type === 'income' ? CONFIG.INCOME_CATEGORIES : CONFIG.EXPENSE_CATEGORIES;
  return (list.find(c => c.name === cat) || {icon:'📦'}).icon;
}

function getPayIcon(pay) {
  return (CONFIG.PAYMENT_MODES.find(p => p.name === pay) || {icon:'💵'}).icon;
}

function updateTableSummary(txs) {
  const t = Storage.calcTotals(txs);
  setElTx('tblIncome',  Helper.formatCurrency(t.income));
  setElTx('tblExpense', Helper.formatCurrency(t.expense));
  setElTx('tblProfit',  Helper.formatCurrency(t.profit));
  const profEl = document.getElementById('tblProfit');
  if (profEl) profEl.className = t.profit >= 0 ? 'clr-income fw-bold' : 'clr-expense fw-bold';
}

function setElTx(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function initFilters() {
  ['searchInput','filterDate','filterType','filterCategory','filterPayment','sortBy'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => renderTransactions(allTx));
  });
  document.getElementById('resetFilter')?.addEventListener('click', resetFilters);
}

function resetFilters() {
  ['searchInput','filterDate','filterType','filterCategory','filterPayment'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const sortEl = document.getElementById('sortBy');
  if (sortEl) sortEl.value = 'newest';
  renderTransactions(allTx);
}

function applyFilters(txs) {
  const search  = (document.getElementById('searchInput')?.value    || '').toLowerCase();
  const date    =  document.getElementById('filterDate')?.value     || '';
  const type    =  document.getElementById('filterType')?.value     || '';
  const cat     =  document.getElementById('filterCategory')?.value || '';
  const pay     =  document.getElementById('filterPayment')?.value  || '';
  const sort    =  document.getElementById('sortBy')?.value         || 'newest';

  let r = [...txs];

  if (search) r = r.filter(t =>
    (t.category||'').toLowerCase().includes(search) ||
    (t.description||'').toLowerCase().includes(search) ||
    (t.payment||'').toLowerCase().includes(search) ||
    String(t.amount).includes(search)
  );
  if (date)  r = r.filter(t => t.date     === date);
  if (type)  r = r.filter(t => t.type     === type);
  if (cat)   r = r.filter(t => t.category === cat);
  if (pay)   r = r.filter(t => t.payment  === pay);

  const sortFns = {
    newest:  (a,b) => (b.createdAt||'') > (a.createdAt||'') ? 1 : -1,
    oldest:  (a,b) => (a.createdAt||'') > (b.createdAt||'') ? 1 : -1,
    highest: (a,b) => b.amount - a.amount,
    lowest:  (a,b) => a.amount - b.amount
  };
  r.sort(sortFns[sort] || sortFns.newest);
  return r;
}

function editTx(id) {
  const tx = Storage.getTransactionById(id);
  if (!tx) return;
  const p = tx.type;
  switchType(p);

  document.getElementById(`${p}Date`).value     = tx.date     || '';
  document.getElementById(`${p}Time`).value     = tx.time     || '';
  document.getElementById(`${p}Category`).value = tx.category || '';
  document.getElementById(`${p}Amount`).value   = tx.amount   || '';
  document.getElementById(`${p}Payment`).value  = tx.payment  || '';
  document.getElementById(`${p}Desc`).value     = tx.description || '';
  document.getElementById(`${p}EditId`).value   = tx.id;
  document.getElementById(`${p}SaveTxt`).textContent = `Update ${Helper.capitalize(p)}`;

  document.querySelector('.forms-container')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  Helper.showToast('Edit mode — make your changes', 'info');
}

function openDelete(id) {
  deleteTargetId = id;
  document.getElementById('deleteModal')?.classList.remove('hidden');
}

function initDeleteModal() {
  document.getElementById('cancelDelete')?.addEventListener('click', () => {
    deleteTargetId = null;
    document.getElementById('deleteModal')?.classList.add('hidden');
  });
  document.getElementById('confirmDelete')?.addEventListener('click', () => {
    if (deleteTargetId) {
      Storage.deleteTransaction(deleteTargetId);
      Helper.showToast('Transaction deleted', 'success');
      deleteTargetId = null;
      document.getElementById('deleteModal')?.classList.add('hidden');
      loadTransactions();
    }
  });
}

function addTableRowAnimation() {
  const firstRow = document.querySelector('#txTableBody tr:first-child');
  if (firstRow) {
    firstRow.classList.add('new-row-flash');
    setTimeout(() => firstRow.classList.remove('new-row-flash'), 1500);
  }
}