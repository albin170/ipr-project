// ═══════════════════════════════════════════════════════
//  MEAL BUILDER PAGE
// ═══════════════════════════════════════════════════════

let builderCategory = 'all';

function renderBuilder() {
  const el = document.getElementById('page-builder');
  
  // Step 1: Select Base
  if (!AppState.builderBase) {
    el.innerHTML = `
      <div class="container">
        <div style="padding:40px 0 20px">
          <div class="section-tag" style="display:inline-flex;margin-bottom:12px">STEP 1</div>
          <h1 style="font-size:clamp(1.8rem,4vw,2.5rem);font-weight:900;margin-bottom:8px">Choose Your Base</h1>
          <p style="color:var(--text-secondary)">Select the foundation of your meal before adding ingredients.</p>
        </div>
        
        <div class="card-grid card-grid-3" style="margin-bottom:60px">
          ${BASE_MEALS.map(base => `
            <div class="meal-card" style="cursor:pointer" onclick="selectBuilderBase('${base.id}')">
              <div class="meal-card-header" style="background:linear-gradient(135deg, ${base.color}20, var(--bg-card))">
                <span style="font-size:5rem">${base.emoji}</span>
              </div>
              <div class="meal-card-body">
                <div class="meal-card-name">${base.name}</div>
                <div class="meal-card-desc">${base.description}</div>
                <div class="meal-nutrition" style="margin-bottom:0">
                  <div class="nutri-chip cal">🔥 ${base.calories} kcal</div>
                  <div class="nutri-chip prot">💪 ${base.protein}g P</div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    return;
  }

  // Step 2: Customize Ingredients
  const base = BASE_MEALS.find(b => b.id === AppState.builderBase);
  
  el.innerHTML = `
    <div class="container">
      <div style="padding:40px 0 20px; display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:16px">
        <div>
          <div class="section-tag" style="display:inline-flex;margin-bottom:12px">STEP 2</div>
          <h1 style="font-size:clamp(1.8rem,4vw,2.5rem);font-weight:900;margin-bottom:8px">Customize Your ${base.name}</h1>
          <p style="color:var(--text-secondary)">Drag ingredients into your bowl & adjust portions in real-time</p>
        </div>
        <button class="btn-secondary" onclick="clearBuilderBase()">← Change Base</button>
      </div>

      <div class="builder-layout">
        <!-- LEFT: Ingredient picker -->
        <div>
          <div class="builder-panel">
            <div class="builder-panel-title">🥗 Add Ingredients</div>

            <!-- Category filter -->
            <div class="filter-tabs" id="builder-categories">
              <button class="filter-tab active" data-cat="all" onclick="setBuilderCategory('all')">All</button>
              ${CATEGORIES.map(c => `
                <button class="filter-tab" data-cat="${c.id}" onclick="setBuilderCategory('${c.id}')">
                  ${c.icon} ${c.label}
                </button>
              `).join('')}
            </div>

            <!-- Diet filter -->
            <div class="filter-tabs" id="builder-diet-filter">
              ${DIET_TYPES.map(d => `
                <button class="filter-tab ${AppState.user.dietType === d.id ? 'active' : ''}"
                  onclick="setBuilderDiet('${d.id}')">
                  ${d.icon} ${d.label}
                </button>
              `).join('')}
            </div>

            <!-- Ingredient Grid -->
            <div class="ing-grid" id="builder-ing-grid">
              ${renderIngredientCards()}
            </div>
          </div>
        </div>

        <!-- RIGHT: Bowl + Nutrition -->
        <div>
          <!-- Bowl -->
          <div class="builder-panel" style="margin-bottom:20px">
            <div class="builder-panel-title">🍜 Your Bowl</div>

            <div class="bowl-container has-items" id="bowl-drop">
              <div class="bowl-items" id="bowl-items-list">
                <!-- Base Item -->
                <div class="bowl-item" style="border-color: ${base.color}; background: ${base.color}10">
                  <span style="font-size:1.6rem">${base.emoji}</span>
                  <div class="bowl-item-info">
                    <div class="bowl-item-name">${base.name} (Base)</div>
                    <div class="bowl-item-cal">${base.calories} kcal · P:${base.protein}g</div>
                  </div>
                  <div class="bowl-item-controls" style="opacity:0.5; font-size:0.8rem; font-weight:600">
                    Fixed Base
                  </div>
                </div>
                ${renderBowlItems()}
              </div>
            </div>

            <!-- Portion Size Hint -->
            <div style="font-size:0.78rem;color:var(--text-muted);text-align:center;margin-bottom:16px">
              🎚️ Use the sliders to adjust portion sizes
            </div>

            <!-- Action buttons -->
            <div style="display:flex;gap:10px">
              <button class="btn-secondary" style="flex:1;padding:12px;justify-content:center" onclick="clearBowlIngredients()">🗑️ Clear</button>
              <button class="btn-primary" style="flex:2;padding:12px;justify-content:center" onclick="addBowlToCart()">🛒 Add to Cart</button>
            </div>
          </div>

          <!-- Nutrition Panel -->
          <div class="builder-panel">
            <div class="builder-panel-title">📊 Total Nutrition</div>
            <div class="nut-summary-grid" id="nut-summary">
              ${renderNutSummary()}
            </div>
            <div id="nut-bars">
              ${renderNutBars()}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  setupDragDrop();
}

function selectBuilderBase(baseId) {
  AppState.builderBase = baseId;
  AppState.builderIngredients = []; // Reset ingredients when changing base
  AppState.save();
  renderBuilder();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function clearBuilderBase() {
  AppState.builderBase = null;
  AppState.builderIngredients = [];
  AppState.save();
  renderBuilder();
}

function renderIngredientCards() {
  let filtered = INGREDIENTS;
  if (builderCategory !== 'all') {
    filtered = filtered.filter(i => i.category === builderCategory);
  }
  const diet = AppState.user.dietType;
  if (diet !== 'all') {
    filtered = filtered.filter(i => i.tags.includes(diet));
  }
  if (filtered.length === 0) {
    return `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text-muted)">
      <div style="font-size:2.5rem;margin-bottom:12px">🔍</div>
      <p>No ingredients match this filter</p>
    </div>`;
  }
  return filtered.map(ing => {
    const selected = AppState.builderIngredients.some(i => i.id === ing.id);
    return `
      <div class="ing-card ${selected ? 'selected' : ''}"
        style="--card-color:${ing.color}"
        draggable="true"
        id="ing-${ing.id}"
        ondragstart="dragIngredient(event,'${ing.id}')"
        onclick="toggleIngredient('${ing.id}')">
        <div class="ing-card-top">
          <span class="ing-emoji">${ing.emoji}</span>
          <div class="ing-check">✓</div>
        </div>
        <div class="ing-name">${ing.name}</div>
        <div class="ing-cal">${ing.per100g.calories} kcal/100g</div>
        <div class="ing-category" style="color:${ing.color}">${ing.category}</div>
      </div>
    `;
  }).join('');
}

function renderBowlItems() {
  return AppState.builderIngredients.map(item => {
    const ing = INGREDIENTS.find(i => i.id === item.id);
    if (!ing) return '';
    const nut = calcNutrition(item.id, item.grams);
    const max = Math.max(...(ing.unitOptions || [200]));
    return `
      <div class="bowl-item" id="bowl-item-${ing.id}">
        <span style="font-size:1.6rem">${ing.emoji}</span>
        <div class="bowl-item-info">
          <div class="bowl-item-name">${ing.name}</div>
          <div class="bowl-item-cal">${nut.calories} kcal · P:${nut.protein}g</div>
        </div>
        <div class="bowl-item-controls">
          <input type="range" class="bowl-slider"
            min="10" max="${max}" step="5" value="${item.grams}"
            oninput="updateBowlGrams('${ing.id}',this.value)"
          />
          <span class="bowl-item-grams" id="grams-${ing.id}">${item.grams}g</span>
          <button class="bowl-remove" onclick="removeFromBowl('${ing.id}')">×</button>
        </div>
      </div>
    `;
  }).join('');
}

function getBuilderTotalNutrition() {
  let n = calcMealNutrition(AppState.builderIngredients);
  if (AppState.builderBase) {
    const base = BASE_MEALS.find(b => b.id === AppState.builderBase);
    if (base) {
      n.calories += base.calories;
      n.protein += base.protein;
      n.carbs += base.carbs;
      n.fat += base.fat;
    }
  }
  n.protein = Math.round(n.protein * 10) / 10;
  n.carbs = Math.round(n.carbs * 10) / 10;
  n.fat = Math.round(n.fat * 10) / 10;
  return n;
}

function renderNutSummary() {
  const n = getBuilderTotalNutrition();
  return `
    <div class="nut-box cal"><div class="nut-box-value">${n.calories}</div><div class="nut-box-label">Calories</div></div>
    <div class="nut-box prot"><div class="nut-box-value">${n.protein}g</div><div class="nut-box-label">Protein</div></div>
    <div class="nut-box carb"><div class="nut-box-value">${n.carbs}g</div><div class="nut-box-label">Carbs</div></div>
    <div class="nut-box fat"><div class="nut-box-value">${n.fat}g</div><div class="nut-box-label">Fat</div></div>
  `;
}

function renderNutBars() {
  const n = getBuilderTotalNutrition();
  const g = AppState.user.goals;
  const bars = [
    { label: 'Calories', val: n.calories, max: g.calories, unit: 'kcal', color: 'linear-gradient(90deg,#ff6b35,#ff9a6c)', cls: 'cal' },
    { label: 'Protein',  val: n.protein,  max: g.protein,  unit: 'g',    color: 'linear-gradient(90deg,#f59e0b,#fbbf24)', cls: 'prot' },
    { label: 'Carbs',    val: n.carbs,    max: g.carbs,    unit: 'g',    color: 'linear-gradient(90deg,#8b5cf6,#a78bfa)', cls: 'carb' },
    { label: 'Fat',      val: n.fat,      max: g.fat,      unit: 'g',    color: 'linear-gradient(90deg,#22d3ee,#67e8f9)', cls: 'fat' },
  ];
  return bars.map(b => {
    const pct = Math.min(100, Math.round((b.val / b.max) * 100));
    return `
      <div class="nutrition-bar-wrap">
        <div class="nutrition-bar-label">
          <span style="font-weight:600">${b.label}</span>
          <span style="color:var(--text-secondary)">${b.val}${b.unit} / ${b.max}${b.unit}</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${pct}%;background:${b.color}"></div>
        </div>
      </div>
    `;
  }).join('');
}

function setBuilderCategory(cat) {
  builderCategory = cat;
  document.querySelectorAll('#builder-categories .filter-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.cat === cat);
  });
  document.getElementById('builder-ing-grid').innerHTML = renderIngredientCards();
}

function setBuilderDiet(diet) {
  AppState.user.dietType = diet;
  AppState.save();
  document.querySelectorAll('#builder-diet-filter .filter-tab').forEach(btn => {
    btn.classList.toggle('active', btn.textContent.trim().includes(DIET_TYPES.find(d=>d.id===diet)?.label || ''));
  });
  document.getElementById('builder-ing-grid').innerHTML = renderIngredientCards();
}

function toggleIngredient(id) {
  const idx = AppState.builderIngredients.findIndex(i => i.id === id);
  if (idx === -1) {
    const ing = INGREDIENTS.find(i => i.id === id);
    AppState.builderIngredients.push({ id, grams: ing.defaultUnit });
  } else {
    AppState.builderIngredients.splice(idx, 1);
  }
  refreshBowl();
}

function removeFromBowl(id) {
  AppState.builderIngredients = AppState.builderIngredients.filter(i => i.id !== id);
  refreshBowl();
  document.getElementById('builder-ing-grid').innerHTML = renderIngredientCards();
}

function updateBowlGrams(id, val) {
  const item = AppState.builderIngredients.find(i => i.id === id);
  if (item) {
    item.grams = parseInt(val);
    const nut = calcNutrition(id, item.grams);
    const calEl = document.querySelector(`#bowl-item-${id} .bowl-item-cal`);
    const gramEl = document.getElementById(`grams-${id}`);
    if (calEl) calEl.textContent = `${nut.calories} kcal · P:${nut.protein}g`;
    if (gramEl) gramEl.textContent = `${item.grams}g`;
    updateNutritionDisplay();
  }
}

function refreshBowl() {
  const bowl = document.getElementById('bowl-drop');
  if (!bowl) return;
  
  const base = BASE_MEALS.find(b => b.id === AppState.builderBase);
  let html = '';
  
  if (base) {
    html += `
      <div class="bowl-item" style="border-color: ${base.color}; background: ${base.color}10">
        <span style="font-size:1.6rem">${base.emoji}</span>
        <div class="bowl-item-info">
          <div class="bowl-item-name">${base.name} (Base)</div>
          <div class="bowl-item-cal">${base.calories} kcal · P:${base.protein}g</div>
        </div>
        <div class="bowl-item-controls" style="opacity:0.5; font-size:0.8rem; font-weight:600">
          Fixed Base
        </div>
      </div>
    `;
  }
  
  html += renderBowlItems();
  bowl.innerHTML = `<div class="bowl-items" id="bowl-items-list">${html}</div>`;
  
  updateNutritionDisplay();
}

function updateNutritionDisplay() {
  const ns = document.getElementById('nut-summary');
  const nb = document.getElementById('nut-bars');
  if (ns) ns.innerHTML = renderNutSummary();
  if (nb) nb.innerHTML = renderNutBars();
}

function clearBowlIngredients() {
  AppState.builderIngredients = [];
  renderBuilder();
}

function addBowlToCart() {
  if (!AppState.builderBase) return;
  
  const base = BASE_MEALS.find(b => b.id === AppState.builderBase);
  const nutrition = getBuilderTotalNutrition();
  const price = Math.round(499 + nutrition.calories * 0.25);
  
  const meal = {
    id: 'custom_' + Date.now(),
    name: 'Custom ' + base.name,
    emoji: base.emoji,
    baseId: base.id,
    ingredients: [...AppState.builderIngredients],
    nutrition,
    price: price,
    isCustom: true,
  };
  
  AppState.addToCart(meal);
  
  // Optionally reset builder after adding to cart
  showToast(`${meal.name} added to cart! 🛒`);
  navigate('cart');
}

function setupDragDrop() {
  const bowl = document.getElementById('bowl-drop');
  if (!bowl) return;
  bowl.addEventListener('dragover', e => { e.preventDefault(); bowl.style.borderColor = 'var(--accent)'; });
  bowl.addEventListener('dragleave', () => { bowl.style.borderColor = ''; });
  bowl.addEventListener('drop', e => {
    e.preventDefault();
    bowl.style.borderColor = '';
    const id = e.dataTransfer.getData('text/plain');
    if (id && !AppState.builderIngredients.some(i => i.id === id)) {
      toggleIngredient(id);
    }
  });
}

function dragIngredient(e, id) {
  e.dataTransfer.setData('text/plain', id);
}
