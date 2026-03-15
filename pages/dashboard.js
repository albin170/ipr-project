// ═══════════════════════════════════════════════════════
//  DASHBOARD PAGE
// ═══════════════════════════════════════════════════════

function renderDashboard() {
  const el = document.getElementById('page-dashboard');
  if (!el) return;

  const user = AppState.user;
  const log = user.dailyLog;
  const goals = user.goals;

  const favMeals = PRESET_MEALS.filter(m => user.favoriteMeals.includes(m.id));
  const recentOrders = AppState.orders.slice(0, 3);

  el.innerHTML = `
    <div class="container">
      <div style="padding:40px 0 28px;display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:16px">
        <div>
          <div class="section-tag" style="display:inline-flex;margin-bottom:12px">👤 Dashboard</div>
          <h1 style="font-size:clamp(1.8rem,4vw,2.5rem);font-weight:900;margin-bottom:4px">Welcome back, ${user.name.split(' ')[0]}!</h1>
          <p style="color:var(--text-secondary)">Here's your nutrition overview for today</p>
        </div>
        <button class="btn-primary" onclick="openGoalsModal()">⚙️ Edit Goals</button>
      </div>

      <div class="dashboard-grid">

        <!-- Daily Calories -->
        <div class="dashboard-card" style="grid-column:span 1">
          <div class="dashboard-card-title">🔥 Today's Calories</div>
          <div class="big-stat" style="color:var(--accent)">${log.calories}</div>
          <div class="big-stat-sub">of ${goals.calories} kcal goal</div>
          <div style="margin-top:16px">
            <div class="bar-track">
              <div class="bar-fill" style="width:${Math.min(100,Math.round((log.calories/goals.calories)*100))}%;background:linear-gradient(90deg,#ff6b35,#ff9a6c)"></div>
            </div>
            <div style="font-size:0.78rem;color:var(--text-muted);margin-top:6px">${Math.max(0,goals.calories - log.calories)} kcal remaining</div>
          </div>
        </div>

        <!-- Macros Overview -->
        <div class="dashboard-card">
          <div class="dashboard-card-title">📊 Macros Today</div>
          ${[
            { label:'Protein', val: log.protein, goal: goals.protein, unit:'g', color:'linear-gradient(90deg,#f59e0b,#fbbf24)' },
            { label:'Carbs',   val: log.carbs,   goal: goals.carbs,   unit:'g', color:'linear-gradient(90deg,#8b5cf6,#a78bfa)' },
            { label:'Fat',     val: log.fat,     goal: goals.fat,     unit:'g', color:'linear-gradient(90deg,#22d3ee,#67e8f9)' },
          ].map(m => {
            const pct = Math.min(100, Math.round((m.val / m.goal) * 100));
            return `
              <div class="nutrition-bar-wrap">
                <div class="nutrition-bar-label">
                  <span style="font-weight:600">${m.label}</span>
                  <span style="color:var(--text-secondary)">${m.val}${m.unit} / ${m.goal}${m.unit}</span>
                </div>
                <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${m.color}"></div></div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Fitness Goal & Diet -->
        <div class="dashboard-card">
          <div class="dashboard-card-title">🎯 Your Fitness Goal</div>
          <div class="fitness-goals" style="margin-bottom:20px">
            ${[
              { id:'muscle-building', label:'Muscle Gain', color:'#f59e0b' },
              { id:'weight-loss',     label:'Weight Loss', color:'#22c55e' },
              { id:'maintenance',     label:'Maintenance', color:'#3b82f6' },
              { id:'endurance',       label:'Endurance',   color:'#8b5cf6' },
            ].map(g => `
              <button class="fitness-pill ${user.fitnessGoal === g.id ? 'active' : ''}"
                style="${user.fitnessGoal === g.id ? `background:${g.color}20;border-color:${g.color};color:${g.color}` : ''}"
                onclick="setFitnessGoal('${g.id}')">
                ${g.label}
              </button>
            `).join('')}
          </div>
          <div class="dashboard-card-title" style="margin-top:8px">🥗 Diet Preference</div>
          <div class="fitness-goals">
            ${DIET_TYPES.filter(d => d.id !== 'all').map(d => `
              <button class="fitness-pill ${user.dietType === d.id ? 'active' : ''}"
                style="${user.dietType === d.id ? 'background:rgba(255,107,53,0.2);border-color:var(--accent);color:var(--accent)' : ''}"
                onclick="setDietPref('${d.id}')">
                ${d.icon} ${d.label}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Goals Form -->
        <div class="dashboard-card" id="goals-card">
          <div class="dashboard-card-title">⚙️ Nutrition Goals</div>
          <div class="dash-goals-form" id="goals-form">
            ${[
              { key:'calories', label:'Daily Calories', icon:'🔥', unit:'kcal', min:800,  max:5000 },
              { key:'protein',  label:'Protein Target', icon:'💪', unit:'g',    min:30,   max:400  },
              { key:'carbs',    label:'Carb Target',    icon:'⚡', unit:'g',    min:20,   max:600  },
              { key:'fat',      label:'Fat Target',     icon:'🫧', unit:'g',    min:20,   max:300  },
            ].map(g => `
              <div>
                <div class="goal-input-row">
                  <div class="goal-input-label">${g.icon} ${g.label}</div>
                  <input type="number" class="goal-input" id="goal-${g.key}"
                    value="${goals[g.key]}" min="${g.min}" max="${g.max}" />
                  <span class="goal-unit">${g.unit}</span>
                </div>
                <input type="range" class="goal-range-input" min="${g.min}" max="${g.max}"
                  value="${goals[g.key]}"
                  oninput="document.getElementById('goal-${g.key}').value=this.value"
                  style="margin-top:8px"
                />
              </div>
            `).join('')}
            <button class="save-goals-btn" onclick="saveGoals()">💾 Save Goals</button>
          </div>
        </div>

        <!-- Recent Orders -->
        <div class="dashboard-card">
          <div class="dashboard-card-title">📦 Recent Orders</div>
          ${recentOrders.length === 0 ? `
            <div class="empty-state" style="padding:30px 0">
              <div class="empty-state-icon" style="font-size:2rem">📦</div>
              <div class="empty-state-title" style="font-size:0.95rem">No orders yet</div>
            </div>
          ` : recentOrders.map(order => `
            <div style="padding:12px 0;border-bottom:1px solid var(--border)">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                <span style="font-size:0.9rem;font-weight:700">${order.id}</span>
                <span class="order-status-badge status-${order.status.replace(' ','-')}" style="font-size:0.7rem;padding:4px 10px">
                  ${STATUS_LABELS ? (STATUS_LABELS[order.status] || order.status) : order.status}
                </span>
              </div>
              <div style="font-size:0.78rem;color:var(--text-secondary)">${order.items?.length || 0} item(s) · $${((order.total || 0)+2.99).toFixed(2)}</div>
            </div>
          `).join('')}
          ${recentOrders.length > 0 ? `
            <button class="btn-secondary" style="width:100%;margin-top:14px;padding:10px;justify-content:center" onclick="navigate('tracking')">View All →</button>
          ` : ''}
        </div>

        <!-- Favourite Meals -->
        <div class="dashboard-card">
          <div class="dashboard-card-title">❤️ Favourite Meals</div>
          ${favMeals.length === 0 ? `
            <div class="empty-state" style="padding:30px 0">
              <div class="empty-state-icon" style="font-size:2rem">❤️</div>
              <div class="empty-state-title" style="font-size:0.95rem">No favourites yet</div>
              <div class="empty-state-sub">Heart a meal in Discover</div>
            </div>
          ` : favMeals.map(meal => {
            const n = getMealNutrition(meal);
            return `
              <div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border)">
                <span style="font-size:1.8rem">${meal.image}</span>
                <div style="flex:1">
                  <div style="font-size:0.9rem;font-weight:700">${meal.name}</div>
                  <div style="font-size:0.75rem;color:var(--text-secondary)">${n.calories} kcal · ${n.protein}g P</div>
                </div>
                <button class="add-btn" style="padding:6px 14px;font-size:0.78rem" onclick="addPresetToCart('${meal.id}')">Order</button>
              </div>
            `;
          }).join('')}
        </div>

      </div>
    </div>
  `;
}

function setFitnessGoal(goal) {
  AppState.user.fitnessGoal = goal;
  AppState.save();
  renderDashboard();
  showToast(`Fitness goal updated to ${goal.replace(/-/g,' ')}! 🎯`);
}

function setDietPref(diet) {
  AppState.user.dietType = diet;
  AppState.save();
  renderDashboard();
  showToast(`Diet set to ${DIET_TYPES.find(d=>d.id===diet)?.label}! 🥗`);
}

function saveGoals() {
  const keys = ['calories','protein','carbs','fat'];
  const updated = {};
  keys.forEach(k => {
    const val = parseInt(document.getElementById(`goal-${k}`)?.value || '0');
    if (!isNaN(val) && val > 0) updated[k] = val;
  });
  AppState.updateGoals(updated);
  renderDashboard();
  showToast('Nutrition goals saved! 💾');
}

function openGoalsModal() {
  document.getElementById('goals-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function resetDailyLog() {
  AppState.user.dailyLog = { calories: 0, protein: 0, carbs: 0, fat: 0 };
  AppState.save();
  renderDashboard();
  showToast('Daily log reset! 🔄');
}
