/* ============================================
   SETTINGS PAGE LOGIC
   ============================================ */
document.addEventListener('DOMContentLoaded', () => {
  if (!Storage.isLoggedIn()) { window.location.href = 'index.html'; return; }

  Helper.applyStoredTheme();
  Time.initHeaderClock();
  initSidebarCommon();
  initLogoutCommon();
  loadStats();
  initSettings();

  // Profile name
  const el = document.getElementById('setUserName');
  if (el) el.textContent = Helper.capitalize(Storage.getCurrentUser());
});

function loadStats() {
  const txs     = Storage.getTransactions();
  const income  = txs.filter(t => t.type === 'income');
  const expense = txs.filter(t => t.type === 'expense');
  const totInc  = income.reduce((s,t)=>s+t.amount,0);
  const totExp  = expense.reduce((s,t)=>s+t.amount,0);

  setS('setTotalTx',    txs.length);
  setS('setIncomeTx',   income.length);
  setS('setExpenseTx',  expense.length);
  setS('setTotalProfit',Helper.formatCurrency(totInc - totExp));
}

function setS(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}



function showMsg(id, msg, isError=false) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.className = `set-msg ${isError ? 'msg-error' : 'msg-success'}`;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 4000);
}

function initSettings() {


  // Change Password
  document.getElementById('changePassBtn').addEventListener('click', () => {
    const curr  = document.getElementById('currPass').value;
    const newP  = document.getElementById('newPass').value;
    const conf  = document.getElementById('confPass').value;
    const creds = Storage.getCredentials();

    if (curr !== creds.password)  { showMsg('passMsg', '❌ Current password is incorrect.', true); return; }
    if (newP.length < 6)          { showMsg('passMsg', '❌ Password must be at least 6 characters.', true); return; }
    if (newP !== conf)             { showMsg('passMsg', '❌ Passwords do not match.', true); return; }

    Storage.updatePassword(newP);
    showMsg('passMsg', '✅ Password updated successfully!');
    Helper.showToast('Password updated!', 'success');
    ['currPass','newPass','confPass'].forEach(id => { document.getElementById(id).value = ''; });
  });

  // Export
  document.getElementById('exportBtn').addEventListener('click', () => {
    const data = {
      version: CONFIG.VERSION,
      exportDate: new Date().toISOString(),
      exportedBy: Storage.getCurrentUser(),
      transactions: Storage.getTransactions()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `rudra-pan-backup-${Helper.getTodayDate()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    Helper.showToast('Backup exported! 📁', 'success');
  });

  // Import
  document.getElementById('importBtn').addEventListener('click', () => {
    document.getElementById('importFile').click();
  });
  document.getElementById('importFile').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const data = JSON.parse(ev.target.result);
        if (data.transactions && Array.isArray(data.transactions)) {
          Storage.setTransactions(data.transactions);
          showMsg('backupMsg', `✅ Imported ${data.transactions.length} transactions!`);
          Helper.showToast('Backup imported successfully!', 'success');
          loadStats();
        } else throw new Error('Invalid format');
      } catch {
        showMsg('backupMsg', '❌ Invalid backup file.', true);
        Helper.showToast('Import failed — invalid file', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  // Clear Data
  document.getElementById('clearDataBtn').addEventListener('click', () => {
    document.getElementById('clearModal').classList.remove('hidden');
  });
  document.getElementById('cancelClear').addEventListener('click', () => {
    document.getElementById('clearModal').classList.add('hidden');
  });
  document.getElementById('confirmClear').addEventListener('click', () => {
    Storage.clearTransactions();
    document.getElementById('clearModal').classList.add('hidden');
    Helper.showToast('All data cleared!', 'warning');
    loadStats();
  });
}