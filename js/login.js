/* ============================================
   LOGIN PAGE LOGIC
   ============================================ */
document.addEventListener('DOMContentLoaded', () => {
  Helper.applyStoredTheme();
  Time.initLoginClock();
  initParticles();

  if (Storage.isLoggedIn()) {
    window.location.href = 'dashboard.html';
    return;
  }

  const remembered = Storage.getRememberMe();
  if (remembered) {
    document.getElementById('username').value = remembered;
    document.getElementById('rememberMe').checked = true;
  }

  // Toggle password
  document.getElementById('togglePassword').addEventListener('click', () => {
    const inp  = document.getElementById('password');
    const icon = document.querySelector('#togglePassword i');
    if (inp.type === 'password') { inp.type = 'text'; icon.className = 'fas fa-eye-slash'; }
    else                         { inp.type = 'password'; icon.className = 'fas fa-eye'; }
  });

  // Form submit
  document.getElementById('loginForm').addEventListener('submit', e => {
    e.preventDefault();
    handleLogin();
  });

  // Input animations
  document.querySelectorAll('.login-input').forEach(inp => {
    inp.addEventListener('focus', () => inp.closest('.input-box')?.classList.add('focused'));
    inp.addEventListener('blur',  () => inp.closest('.input-box')?.classList.remove('focused'));
  });
});

function handleLogin() {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  const remember = document.getElementById('rememberMe').checked;
  const btn      = document.getElementById('loginBtn');

  if (!username || !password) {
    showLoginError('Please enter username and password.');
    return;
  }

  // Loading state
  btn.classList.add('loading');
  btn.disabled = true;

  setTimeout(() => {
    const creds = Storage.getCredentials();
    if (username === creds.username && password === creds.password) {
      Storage.login(username);
      if (remember) Storage.setRememberMe(username);
      else Storage.clearRememberMe();

      btn.classList.remove('loading');
      btn.classList.add('success');
      btn.innerHTML = '<i class="fas fa-check"></i> Welcome!';

      setTimeout(() => { window.location.href = 'dashboard.html'; }, 700);
    } else {
      btn.classList.remove('loading');
      btn.disabled = false;
      btn.innerHTML = '<span>Login</span><i class="fas fa-arrow-right"></i>';
      showLoginError('Invalid username or password.');
      shakeCard();
    }
  }, 900);
}

function showLoginError(msg) {
  const el = document.getElementById('loginError');
  el.querySelector('.err-msg').textContent = msg;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 4000);
}

function shakeCard() {
  const card = document.querySelector('.login-card');
  card.style.animation = 'none';
  card.offsetHeight;
  card.style.animation = 'shake 0.5s ease';
}

function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  });

  const particles = Array.from({length: 60}, () => ({
    x:     Math.random() * canvas.width,
    y:     Math.random() * canvas.height,
    r:     Math.random() * 2 + 0.5,
    dx:    (Math.random() - 0.5) * 0.6,
    dy:    (Math.random() - 0.5) * 0.6,
    alpha: Math.random() * 0.5 + 0.1
  }));

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.dx; p.y += p.dy;
      if (p.x < 0 || p.x > canvas.width)  p.dx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      
      const theme = document.documentElement.getAttribute('data-theme') || 'unique';
      let pColor = '0, 200, 83'; // default green
      if (theme === 'unique') {
        pColor = '15, 60, 201'; // royal blue
      } else if (theme === 'light') {
        pColor = '46, 125, 50'; // dark green
      }
      ctx.fillStyle = `rgba(${pColor}, ${p.alpha})`;
      ctx.fill();
    });
    requestAnimationFrame(animate);
  }
  animate();
}