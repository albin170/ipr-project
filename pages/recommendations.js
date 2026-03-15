// ═══════════════════════════════════════════════════════
//  RECOMMENDATIONS PAGE
// ═══════════════════════════════════════════════════════

let recDietFilter = 'all';

function renderRecommendations() {
  const el = document.getElementById('page-recommendations');
  el.innerHTML = `
    <div class="container">
      <div style="padding:40px 0 28px">
        <div class="section-tag" style="display:inline-flex;margin-bottom:12px">🤖 AI Powered</div>
        <h1 style="font-size:clamp(1.8rem,4vw,2.5rem);font-weight:900;margin-bottom:8px">Discover Meals</h1>
        <p style="color:var(--text-secondary)">Curated for your <strong style="color:var(--accent)">${AppState.user.fitnessGoal.replace(/-/g,' ')}</strong> goal</p>
      </div>

      <!-- AI Tags -->
      <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:32px">
        ${AI_TAGS.map(t => `
          <button style="padding:9px 18px;border-radius:9999px;font-size:0.82rem;font-weight:700;
            background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);
            color:${t.color};cursor:pointer;transition:0.25s;display:flex;align-items:center;gap:6px"
            onclick="filterRecsByTag('${t.filter}')"
            class="ai-tag-btn" data-tag="${t.filter}">
            ${t.icon} ${t.label}
          </button>
        `).join('')}
        <button style="padding:9px 18px;border-radius:9999px;font-size:0.82rem;font-weight:700;
          background:rgba(255,107,53,0.15);border:1px solid rgba(255,107,53,0.3);
          color:var(--accent);cursor:pointer" onclick="filterRecsByTag('all')">✕ Clear</button>
      </div>

      <!-- Diet Filter -->
      <div class="diet-selector" id="rec-diet">
        ${DIET_TYPES.map(d => `
          <button class="diet-pill ${recDietFilter === d.id ? 'active' : ''}"
            onclick="setRecDiet('${d.id}')">
            ${d.icon} ${d.label}
          </button>
        `).join('')}
      </div>

      <!-- Meal Grid -->
      <div class="card-grid card-grid-3" id="rec-grid">
        ${renderMealCards()}
      </div>
    </div>
  `;
}

function renderMealCards() {
  let meals = PRESET_MEALS;
  if (recDietFilter !== 'all') {
    meals = meals.filter(m => m.tags.includes(recDietFilter));
  }
  if (meals.length === 0) {
    return `<div style="grid-column:1/-1"><div class="empty-state">
      <div class="empty-state-icon">🍽️</div>
      <div class="empty-state-title">No meals found</div>
      <div class="empty-state-sub">Try a different diet filter</div>
    </div></div>`;
  }
  return meals.map(meal => renderMealCard(meal)).join('');
}

function renderMealCard(meal) {
  const nutrition = getMealNutrition(meal);
  const price = getMealPrice(meal);
  const isFav = AppState.isFavorite(meal.id);
  return `
    <div class="meal-card">
      <div class="meal-card-header">
        <span style="font-size:5rem">${meal.image}</span>
        ${meal.aiTag ? `<div class="meal-card-ai-tag">${meal.aiTag}</div>` : ''}
        <button class="meal-fav-btn ${isFav ? 'active' : ''}" onclick="toggleFav('${meal.id}',this)" title="Favourite">
          ${isFav ? '❤️' : '🤍'}
        </button>
      </div>
      <div class="meal-card-body">
        <div class="meal-card-name">${meal.name}</div>
        <div class="meal-card-desc">${meal.description}</div>
        <div class="meal-nutrition">
          <div class="nutri-chip cal">🔥 ${nutrition.calories} kcal</div>
          <div class="nutri-chip prot">💪 ${nutrition.protein}g P</div>
          <div class="nutri-chip carb">⚡ ${nutrition.carbs}g C</div>
          <div class="nutri-chip fat">🫧 ${nutrition.fat}g F</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:14px">
          <span style="font-size:0.8rem;color:var(--text-secondary)">⏱️ ${meal.prepTime}</span>
          <span style="color:var(--border)">·</span>
          <div class="meal-rating">⭐ ${meal.rating}</div>
        </div>
        <div class="meal-card-footer">
          <div class="meal-price">₹${price}</div>
          <button class="add-btn" onclick="addPresetToCart('${meal.id}')">
            <span>+</span> Add to Cart
          </button>
        </div>
      </div>
    </div>
  `;
}

function setRecDiet(diet) {
  recDietFilter = diet;
  document.querySelectorAll('#rec-diet .diet-pill').forEach(btn => {
    btn.classList.toggle('active', btn.textContent.trim().includes(DIET_TYPES.find(d=>d.id===diet)?.label || ''));
  });
  document.getElementById('rec-grid').innerHTML = renderMealCards();
}

function filterRecsByTag(tag) {
  recDietFilter = tag === 'all' ? 'all' : tag;
  let meals = PRESET_MEALS;
  if (tag !== 'all') {
    meals = meals.filter(m => m.tags.includes(tag) || m.category === tag);
  }
  const grid = document.getElementById('rec-grid');
  if (grid) {
    if (meals.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1"><div class="empty-state">
        <div class="empty-state-icon">🍽️</div>
        <div class="empty-state-title">No meals found</div>
        <div class="empty-state-sub">Try a different filter</div>
      </div></div>`;
    } else {
      grid.innerHTML = meals.map(m => renderMealCard(m)).join('');
    }
  }
}

function addPresetToCart(mealId) {
  const meal = PRESET_MEALS.find(m => m.id === mealId);
  if (!meal) return;
  const nutrition = getMealNutrition(meal);
  AppState.addToCart({
    ...meal,
    nutrition,
    price: getMealPrice(meal),
  });
}

function toggleFav(mealId, btn) {
  AppState.toggleFavorite(mealId);
  const isFav = AppState.isFavorite(mealId);
  btn.textContent = isFav ? '❤️' : '🤍';
  btn.classList.toggle('active', isFav);
}
