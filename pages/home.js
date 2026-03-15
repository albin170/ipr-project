// ═══════════════════════════════════════════════════════
//  HOME PAGE
// ═══════════════════════════════════════════════════════

function renderHome() {
  const el = document.getElementById('page-home');
  el.innerHTML = `
    <!-- HERO -->
    <section class="hero">
      <div class="hero-bg"></div>
      <div class="hero-overlay"></div>
      <div class="container hero-content">
        <div class="hero-badge">✨ Personalized Nutrition Delivered</div>
        <h1 class="hero-title display-font">
          Build Your<br>
          <span class="text-gradient">Perfect Meal</span><br>
          Every Day
        </h1>
        <p class="hero-sub">
          Customize every ingredient, track your macros in real-time, 
          and receive AI-powered meal recommendations tailored to your fitness goals.
        </p>
        <div class="hero-actions">
          <button class="btn-primary" onclick="navigate('builder')">
            🍳 Start Building <span>→</span>
          </button>
          <button class="btn-secondary" onclick="navigate('recommendations')">
            🤖 Get AI Picks
          </button>
        </div>
      </div>

      <div class="hero-stats">
        <div class="stat-pill">
          <div class="stat-icon">🔥</div>
          <div>
            <div class="stat-value">50+</div>
            <div class="stat-label">Fresh Ingredients</div>
          </div>
        </div>
        <div class="stat-pill">
          <div class="stat-icon">💪</div>
          <div>
            <div class="stat-value">Real-time</div>
            <div class="stat-label">Nutrition Tracking</div>
          </div>
        </div>
        <div class="stat-pill">
          <div class="stat-icon">🤖</div>
          <div>
            <div class="stat-value">AI</div>
            <div class="stat-label">Smart Recommendations</div>
          </div>
        </div>
      </div>
    </section>

    <!-- FEATURES -->
    <section class="section">
      <div class="container">
        <div class="section-header reveal">
          <div class="section-tag">✦ Why Henosis</div>
          <h2 class="section-title">Eat Smart. Feel Great.</h2>
          <p class="section-sub">Everything you need to hit your nutrition goals — beautifully simple.</p>
        </div>
        <div class="features-grid">
          ${[
            { icon: '🥗', bg: 'rgba(34,197,94,0.15)', title: 'Meal Builder', desc: 'Drag-and-drop ingredients, adjust portions, and see nutrition update in real-time.' },
            { icon: '🤖', bg: 'rgba(139,92,246,0.15)', title: 'AI Recommendations', desc: 'Get smart meal suggestions based on your fitness goals, diet and daily calorie budget.' },
            { icon: '📊', bg: 'rgba(59,130,246,0.15)', title: 'Nutrition Tracking', desc: 'Track calories, protein, carbs and fat daily with beautiful visual progress bars.' },
            { icon: '🚀', bg: 'rgba(255,107,53,0.15)', title: 'Fast Delivery', desc: 'Your custom-built meals delivered fresh to your door in 25–40 minutes.' },
            { icon: '❤️', bg: 'rgba(239,68,68,0.15)', title: 'Save Favorites', desc: 'Bookmark your go-to meals and reorder with a single tap from your dashboard.' },
            { icon: '🎯', bg: 'rgba(245,158,11,0.15)', title: 'Goal Setting', desc: 'Set daily protein, calorie, carb and fat targets and watch yourself hit them.' },
          ].map(f => `
            <div class="feature-card reveal">
              <div class="feature-icon" style="background:${f.bg}">${f.icon}</div>
              <div class="feature-title">${f.title}</div>
              <div class="feature-desc">${f.desc}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- POPULAR MEALS PREVIEW -->
    <section class="section" style="padding-top:0">
      <div class="container">
        <div class="section-header reveal">
          <div class="section-tag">⚡ Most Loved</div>
          <h2 class="section-title">Fan Favourites</h2>
          <p class="section-sub">Trending meals loved by our community — fully customizable to your taste.</p>
        </div>
        <div class="card-grid card-grid-3">
          ${PRESET_MEALS.slice(0,3).map(meal => renderMealCard(meal)).join('')}
        </div>
        <div style="text-align:center;margin-top:36px">
          <button class="btn-secondary" onclick="navigate('recommendations')">View All Meals →</button>
        </div>
      </div>
    </section>

    <!-- HOW IT WORKS -->
    <section class="section" style="background: linear-gradient(180deg, var(--bg-primary) 0%, var(--bg-secondary) 50%, var(--bg-primary) 100%);">
      <div class="container">
        <div class="section-header reveal">
          <div class="section-tag">📖 How It Works</div>
          <h2 class="section-title">Three Steps to Your Perfect Meal</h2>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fill,minmax(260px,1fr)); gap:24px">
          ${[
            { step:'01', icon:'🎯', title:'Set Your Goals', desc:'Tell us your diet type, calorie target and fitness goal. We personalise everything around you.' },
            { step:'02', icon:'🍳', title:'Build Your Meal', desc:'Pick ingredients, adjust portions with real-time sliders, and watch macros calculate instantly.' },
            { step:'03', icon:'🚴', title:'Order & Track', desc:'Add to cart, place your order, and track your fresh meal live from kitchen to door.' },
          ].map(s => `
            <div class="glass-card reveal" style="padding:32px;text-align:center">
              <div style="font-size:0.75rem;font-weight:800;color:var(--accent);letter-spacing:2px;margin-bottom:12px">${s.step}</div>
              <div style="font-size:3rem;margin-bottom:16px">${s.icon}</div>
              <h3 style="font-size:1.1rem;margin-bottom:10px">${s.title}</h3>
              <p style="font-size:0.85rem;color:var(--text-secondary);line-height:1.6">${s.desc}</p>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- CTA BANNER -->
    <section class="section" style="padding-bottom:100px">
      <div class="container">
        <div class="reveal" style="background:linear-gradient(135deg,rgba(255,107,53,0.15),rgba(139,92,246,0.15));border:1px solid var(--border-accent);border-radius:28px;padding:60px;text-align:center">
          <div style="font-size:3rem;margin-bottom:16px">🌟</div>
          <h2 style="font-size:2rem;font-weight:900;margin-bottom:12px">Ready to Eat Smarter?</h2>
          <p style="color:var(--text-secondary);margin-bottom:32px;max-width:500px;margin-left:auto;margin-right:auto">Join thousands who've transformed their health with personalised nutrition. Start building your first meal today.</p>
          <button class="btn-primary" style="font-size:1.05rem" onclick="navigate('builder')">🍳 Build My First Meal</button>
        </div>
      </div>
    </section>
  `;

  // Scroll reveal
  initReveal();
}
