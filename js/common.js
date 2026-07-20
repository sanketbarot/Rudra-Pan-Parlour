/* ============================================
   COMMON - Shared across all app pages
   ============================================ */

function initSidebarCommon() {
  const sidebar  = document.getElementById('sidebar');
  const overlay  = document.getElementById('sidebarOverlay');
  const toggle   = document.getElementById('menuToggle');
  const closeBtn = document.getElementById('sidebarClose');

  const open  = () => { sidebar?.classList.add('open');    overlay?.classList.add('visible');    document.body.classList.add('sidebar-open'); };
  const close = () => { sidebar?.classList.remove('open'); overlay?.classList.remove('visible'); document.body.classList.remove('sidebar-open'); };

  toggle?.addEventListener('click',  open);
  closeBtn?.addEventListener('click', close);
  overlay?.addEventListener('click',  close);

  // Close on nav link click (mobile)
  document.querySelectorAll('.sidebar-nav a').forEach(a => {
    a.addEventListener('click', () => { if (window.innerWidth < 900) close(); });
  });
}

function initLogoutCommon() {
  const modal      = document.getElementById('logoutModal');
  const cancelBtn  = document.getElementById('cancelLogout');
  const confirmBtn = document.getElementById('confirmLogout');

  document.querySelectorAll('.trigger-logout').forEach(btn => {
    btn.addEventListener('click', () => modal?.classList.remove('hidden'));
  });

  cancelBtn?.addEventListener('click',  () => modal?.classList.add('hidden'));
  confirmBtn?.addEventListener('click', () => { Storage.logout(); window.location.href = 'index.html'; });
}