// ═══════════════════════════════════════════════════════
//  APP.JS — Main bootstrap, router, utilities
// ═══════════════════════════════════════════════════════

// ─── Navigation ──────────────────────────────────────────
function navigate(page) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  // Show target page
  const pageEl = document.getElementById(`page-${page}`);
  if (pageEl) pageEl.classList.add('active');

  // Highlight nav btn
  const navBtn = document.getElementById(`nav-${page}`);
  if (navBtn) navBtn.classList.add('active');

  // Render page content
  AppState.currentPage = page;
  switch (page) {
    case 'home':            renderHome();            break;
    case 'builder':         renderBuilder();         break;
    case 'recommendations': renderRecommendations(); break;
    case 'cart':            renderCart();            break;
    case 'tracking':        renderTracking();        break;
    case 'dashboard':       renderDashboard();       break;
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ─── Toast ────────────────────────────────────────────────
function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span>✨</span> ${message}`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

// ─── Modal ────────────────────────────────────────────────
function openModal(html) {
  const overlay = document.getElementById('modal-overlay');
  const content = document.getElementById('modal-content');
  if (!overlay || !content) return;
  content.innerHTML = html;
  overlay.classList.add('open');
}

function closeModal() {
  const overlay = document.getElementById('modal-overlay');
  if (overlay) overlay.classList.remove('open');
}

// Close modal on overlay click
document.getElementById('modal-overlay')?.addEventListener('click', e => {
  if (e.target === document.getElementById('modal-overlay')) closeModal();
});

// ─── Scroll Reveal ────────────────────────────────────────
function initReveal() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// ─── Navbar scroll effect ─────────────────────────────────
window.addEventListener('scroll', () => {
  const navbar = document.getElementById('navbar');
  if (navbar) {
    if (window.scrollY > 20) {
      navbar.style.background = 'rgba(10, 11, 15, 0.97)';
      navbar.style.boxShadow = '0 4px 32px rgba(0,0,0,0.5)';
    } else {
      navbar.style.background = 'rgba(10, 11, 15, 0.85)';
      navbar.style.boxShadow = 'none';
    }
  }
});

// ─── Initial Render ───────────────────────────────────────
(function init() {
  // Render cart badge on load
  const count = AppState.cart.reduce((s, i) => s + (i.quantity || 1), 0);
  const badge = document.getElementById('cart-badge');
  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'grid' : 'none';
  }

  // Boot on home
  navigate('home');

  // First-time welcome
  if (!localStorage.getItem('henosis_welcomed')) {
    setTimeout(() => {
      showToast('Welcome to Henosis! 🎉 Build your first meal →');
      localStorage.setItem('henosis_welcomed', '1');
    }, 800);
  }
})();
