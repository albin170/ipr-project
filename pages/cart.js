// ═══════════════════════════════════════════════════════
//  CART PAGE
// ═══════════════════════════════════════════════════════

function renderCart() {
  const el = document.getElementById('page-cart');
  if (!el) return;

  const cart = AppState.cart;
  const totalNut = calcCartNutrition(cart);
  const subtotal = cart.reduce((s, i) => s + (i.price || 0) * (i.quantity || 1), 0);
  const delivery = 49;
  const total = subtotal + delivery;

  // Update badge
  const badge = document.getElementById('cart-badge');
  const count = cart.reduce((s, i) => s + (i.quantity || 1), 0);
  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'grid' : 'none';
  }

  el.innerHTML = `
    <div class="container">
      <div style="padding:40px 0 20px">
        <div class="section-tag" style="display:inline-flex;margin-bottom:12px">🛒 Cart</div>
        <h1 style="font-size:clamp(1.8rem,4vw,2.5rem);font-weight:900;margin-bottom:8px">Your Order</h1>
        <p style="color:var(--text-secondary)">${count} item${count !== 1 ? 's' : ''} ready to order</p>
      </div>

      ${cart.length === 0 ? `
        <div class="empty-state" style="padding:100px 20px">
          <div class="empty-state-icon">🛒</div>
          <div class="empty-state-title">Your cart is empty</div>
          <div class="empty-state-sub">Build a custom meal or browse our recommendations</div>
          <div style="display:flex;gap:12px;justify-content:center;margin-top:24px">
            <button class="btn-primary" onclick="navigate('builder')">🍳 Build a Meal</button>
            <button class="btn-secondary" onclick="navigate('recommendations')">🤖 Discover Meals</button>
          </div>
        </div>
      ` : `
        <div class="cart-layout">
          <!-- Cart Items -->
          <div>
            <div id="cart-items-list">
              ${cart.map(item => renderCartItem(item)).join('')}
            </div>

            <!-- Nutrition Summary for cart -->
            <div class="builder-panel" style="margin-top:20px">
              <div class="builder-panel-title">📊 Order Nutrition</div>
              <div class="nut-summary-grid">
                <div class="nut-box cal"><div class="nut-box-value">${totalNut.calories}</div><div class="nut-box-label">Calories</div></div>
                <div class="nut-box prot"><div class="nut-box-value">${totalNut.protein}g</div><div class="nut-box-label">Protein</div></div>
                <div class="nut-box carb"><div class="nut-box-value">${totalNut.carbs}g</div><div class="nut-box-label">Carbs</div></div>
                <div class="nut-box fat"><div class="nut-box-value">${totalNut.fat}g</div><div class="nut-box-label">Fat</div></div>
              </div>
            </div>
          </div>

          <!-- Order Summary -->
          <div>
            <div class="order-summary-card">
              <div class="order-summary-title">Order Summary</div>
              <div class="order-row"><span>Subtotal</span><span>₹${subtotal}</span></div>
              <div class="order-row"><span>Delivery</span><span>₹${delivery}</span></div>
              <div class="order-row"><span>Promo</span><span style="color:var(--green)">-₹0</span></div>
              <div class="order-row" style="padding-top:14px">
                <span style="font-weight:700;font-size:1rem">Total</span>
                <span class="order-total">₹${total}</span>
              </div>
              <button class="place-order-btn" onclick="placeOrderFlow()">
                🚀 Place Order
              </button>
              <div style="text-align:center;margin-top:14px;font-size:0.78rem;color:var(--text-muted)">
                🔒 Secure checkout · 25-40 min delivery
              </div>
            </div>
          </div>
        </div>
      `}
    </div>
  `;
}

function renderCartItem(item) {
  const qty = item.quantity || 1;
  const nut = item.nutrition || { calories: 0, protein: 0 };
  return `
    <div class="cart-item">
      <div class="cart-item-emoji">${item.emoji || item.image || '🥣'}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-sub">${nut.calories} kcal · ${nut.protein}g protein${item.isCustom ? ' · Custom Build' : ''}</div>
      </div>
      <div class="cart-qty">
        <button class="qty-btn" onclick="changeQty(${item.cartId},-1)">−</button>
        <span class="qty-num" id="qty-${item.cartId}">${qty}</span>
        <button class="qty-btn" onclick="changeQty(${item.cartId},1)">+</button>
      </div>
      <div class="cart-price">₹${(item.price || 0) * qty}</div>
      <button class="cart-rm-btn" onclick="removeCartItem(${item.cartId})">×</button>
    </div>
  `;
}

function changeQty(cartId, delta) {
  const item = AppState.cart.find(i => i.cartId === cartId);
  if (!item) return;
  item.quantity = Math.max(1, (item.quantity || 1) + delta);
  AppState.save();
  renderCart();
}

function removeCartItem(cartId) {
  AppState.removeFromCart(cartId);
  renderCart();
  showToast('Item removed from cart');
}

function placeOrderFlow() {
  const order = AppState.placeOrder();
  if (!order) return;
  openModal(`
    <div class="order-success">
      <div class="order-success-icon">🎉</div>
      <h2>Order Placed!</h2>
      <p>Your meal is being prepared with love.</p>
      <div class="eta-badge">🏍️ Estimated delivery: ${order.eta} minutes</div>
      <div style="margin-top:16px;font-size:0.85rem;color:var(--text-muted)">Order ID: ${order.id}</div>
      <div style="display:flex;gap:12px;justify-content:center;margin-top:28px">
        <button class="btn-secondary" onclick="closeModal();navigate('tracking')">Track Order</button>
        <button class="btn-primary" onclick="closeModal();navigate('home')">Continue Shopping</button>
      </div>
    </div>
  `);
  renderCart();
  renderTracking();
}
