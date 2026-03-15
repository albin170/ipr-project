// ═══════════════════════════════════════════════════════
//  ORDER TRACKING PAGE
// ═══════════════════════════════════════════════════════

// Advance order statuses over time (demo simulation)
const STATUS_STEPS = ['preparing', 'picking', 'on-the-way', 'delivered'];
const STATUS_LABELS = {
  preparing: '🔥 Preparing',
  picking: '🚴 Picking Up',
  'on-the-way': '🛵 On the Way',
  delivered: '✅ Delivered',
};

function renderTracking() {
  const el = document.getElementById('page-tracking');
  if (!el) return;

  const orders = AppState.orders;

  el.innerHTML = `
    <div class="container tracking-container">
      <div style="padding:10px 0 28px">
        <div class="section-tag" style="display:inline-flex;margin-bottom:12px">📦 My Orders</div>
        <h1 style="font-size:clamp(1.8rem,4vw,2.5rem);font-weight:900;margin-bottom:8px">Order Tracking</h1>
        <p style="color:var(--text-secondary)">Real-time updates on your deliveries</p>
      </div>

      ${orders.length === 0 ? `
        <div class="empty-state">
          <div class="empty-state-icon">📦</div>
          <div class="empty-state-title">No orders yet</div>
          <div class="empty-state-sub">Your order history will appear here</div>
          <div style="margin-top:20px">
            <button class="btn-primary" onclick="navigate('builder')">🍳 Order Now</button>
          </div>
        </div>
      ` : orders.map(order => renderOrderCard(order)).join('')}
    </div>
  `;

  // Start simulation for active orders
  orders.filter(o => o.status !== 'delivered').forEach(o => simulateOrderProgress(o.id));
}

function renderOrderCard(order) {
  const stepIdx = STATUS_STEPS.indexOf(order.status);
  const items = order.items || [];
  const orderTime = new Date(order.time);
  const timeStr = orderTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr = orderTime.toLocaleDateString([], { month: 'short', day: 'numeric' });

  return `
    <div class="order-card" id="order-card-${order.id}">
      <div class="order-card-header">
        <div>
          <div class="order-id">Order ${order.id}</div>
          <div class="order-time">${dateStr} at ${timeStr}</div>
        </div>
        <div class="order-status-badge status-${order.status.replace(' ','-')}" id="status-badge-${order.id}">
          ${STATUS_LABELS[order.status] || order.status}
        </div>
      </div>

      <!-- Items -->
      <div style="margin-bottom:24px">
        ${items.map(item => `
          <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border)">
            <span style="font-size:1.5rem">${item.emoji || item.image || '🥣'}</span>
            <div style="flex:1">
              <div style="font-size:0.9rem;font-weight:600">${item.name}</div>
              <div style="font-size:0.75rem;color:var(--text-secondary)">x${item.quantity || 1}</div>
            </div>
            <div style="font-size:0.9rem;font-weight:700;color:var(--green)">₹${(item.price || 0) * (item.quantity || 1)}</div>
          </div>
        `).join('')}
        <div style="display:flex;justify-content:flex-end;margin-top:12px;font-size:1rem;font-weight:800;color:var(--text-primary)">
          Total: <span style="color:var(--green);margin-left:8px">₹${order.total + 49}</span>
        </div>
      </div>

      <!-- Tracking Steps -->
      <div class="tracking-steps" id="tracking-steps-${order.id}">
        ${STATUS_STEPS.map((step, i) => `
          <div class="track-step ${i <= stepIdx ? 'done' : ''}">
            <div class="track-icon">
              ${i === 0 ? '👨‍🍳' : i === 1 ? '📦' : i === 2 ? '🛵' : '✅'}
            </div>
            <div class="track-label">${step === 'on-the-way' ? 'On Way' : step.charAt(0).toUpperCase() + step.slice(1)}</div>
          </div>
        `).join('')}
      </div>

      ${order.status !== 'delivered' ? `
        <div style="margin-top:16px;padding:12px 16px;background:var(--accent-glow);border-radius:12px;font-size:0.85rem;color:var(--accent-2);font-weight:600;display:flex;align-items:center;gap:8px">
          ⏱️ Estimated arrival: <span id="eta-${order.id}">${order.eta} min</span>
        </div>
      ` : `
        <div style="margin-top:16px;padding:12px 16px;background:rgba(34,197,94,0.1);border-radius:12px;font-size:0.85rem;color:var(--green);font-weight:700;display:flex;align-items:center;gap:8px">
          ✅ Delivered! Enjoy your meal
        </div>
      `}
    </div>
  `;
}

function simulateOrderProgress(orderId) {
  const order = AppState.orders.find(o => o.id === orderId);
  if (!order || order.status === 'delivered') return;

  let elapsed = 0;
  const interval = setInterval(() => {
    elapsed += 10;
    const stepIdx = STATUS_STEPS.indexOf(order.status);
    if (stepIdx < STATUS_STEPS.length - 1 && elapsed >= (stepIdx + 1) * 8000) {
      order.status = STATUS_STEPS[stepIdx + 1];
      AppState.save();
      updateOrderUI(order);
    }
    if (order.status === 'delivered') clearInterval(interval);
  }, 10000); // update every 10 seconds
}

function updateOrderUI(order) {
  const stepIdx = STATUS_STEPS.indexOf(order.status);
  const badge = document.getElementById(`status-badge-${order.id}`);
  const steps = document.getElementById(`tracking-steps-${order.id}`);
  if (badge) {
    badge.textContent = STATUS_LABELS[order.status] || order.status;
    badge.className = `order-status-badge status-${order.status.replace(' ','-')}`;
  }
  if (steps) {
    steps.querySelectorAll('.track-step').forEach((el, i) => {
      el.classList.toggle('done', i <= stepIdx);
    });
  }
}
