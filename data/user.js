// Henosis User Data & State Management
const DEFAULT_USER = {
  name: 'Alex Johnson',
  avatar: '👤',
  dietType: 'all',
  goals: {
    calories: 2000,
    protein: 150,
    carbs: 200,
    fat: 65,
  },
  fitnessGoal: 'muscle-building', // weight-loss | muscle-building | maintenance | endurance
  orderHistory: [],
  favoriteMeals: [],
  dailyLog: {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  },
};

// App State
const AppState = {
  user: JSON.parse(localStorage.getItem('henosis_user')) || { ...DEFAULT_USER },
  cart: JSON.parse(localStorage.getItem('henosis_cart')) || [],
  builderBase: null,
  builderIngredients: [], // { ingredient, grams }
  currentPage: 'home',
  orders: JSON.parse(localStorage.getItem('henosis_orders')) || [],
  
  save() {
    localStorage.setItem('henosis_user', JSON.stringify(this.user));
    localStorage.setItem('henosis_cart', JSON.stringify(this.cart));
    localStorage.setItem('henosis_orders', JSON.stringify(this.orders));
  },

  updateGoals(goals) {
    this.user.goals = { ...this.user.goals, ...goals };
    this.save();
  },

  addToCart(meal) {
    const existing = this.cart.find(i => i.id === meal.id);
    if (existing) {
      existing.quantity = (existing.quantity || 1) + 1;
    } else {
      this.cart.push({ ...meal, quantity: 1, cartId: Date.now() });
    }
    this.save();
    renderCart();
    showToast(`${meal.name} added to cart! 🛒`);
  },

  removeFromCart(cartId) {
    this.cart = this.cart.filter(i => i.cartId !== cartId);
    this.save();
    renderCart();
  },

  placeOrder() {
    if (this.cart.length === 0) return;
    const order = {
      id: 'ORD' + Date.now(),
      items: [...this.cart],
      status: 'preparing',
      time: new Date().toISOString(),
      total: this.cart.reduce((s, i) => s + (i.price || 0) * (i.quantity || 1), 0),
      eta: Math.floor(Math.random() * 15) + 25, // 25-40 min
    };
    this.orders.unshift(order);

    // Update daily log
    const totalNutrition = calcCartNutrition(this.cart);
    this.user.dailyLog.calories += totalNutrition.calories;
    this.user.dailyLog.protein += totalNutrition.protein;
    this.user.dailyLog.carbs += totalNutrition.carbs;
    this.user.dailyLog.fat += totalNutrition.fat;

    this.cart = [];
    this.save();
    return order;
  },

  toggleFavorite(mealId) {
    const idx = this.user.favoriteMeals.indexOf(mealId);
    if (idx === -1) {
      this.user.favoriteMeals.push(mealId);
      showToast('Added to favorites! ❤️');
    } else {
      this.user.favoriteMeals.splice(idx, 1);
      showToast('Removed from favorites');
    }
    this.save();
  },

  isFavorite(mealId) {
    return this.user.favoriteMeals.includes(mealId);
  }
};

// Nutrition Calculation Utilities
function calcNutrition(ingredientId, grams) {
  const ing = INGREDIENTS.find(i => i.id === ingredientId);
  if (!ing) return { calories: 0, protein: 0, carbs: 0, fat: 0 };
  const ratio = grams / 100;
  return {
    calories: Math.round(ing.per100g.calories * ratio),
    protein: Math.round(ing.per100g.protein * ratio * 10) / 10,
    carbs: Math.round(ing.per100g.carbs * ratio * 10) / 10,
    fat: Math.round(ing.per100g.fat * ratio * 10) / 10,
  };
}

function calcMealNutrition(ingredients) {
  const totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };
  ingredients.forEach(({ id, grams }) => {
    const n = calcNutrition(id, grams);
    totals.calories += n.calories;
    totals.protein += Math.round(n.protein * 10) / 10;
    totals.carbs += Math.round(n.carbs * 10) / 10;
    totals.fat += Math.round(n.fat * 10) / 10;
  });
  totals.protein = Math.round(totals.protein * 10) / 10;
  totals.carbs = Math.round(totals.carbs * 10) / 10;
  totals.fat = Math.round(totals.fat * 10) / 10;
  return totals;
}

function calcCartNutrition(cart) {
  const totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };
  cart.forEach(meal => {
    const n = meal.nutrition || { calories: 0, protein: 0, carbs: 0, fat: 0 };
    const qty = meal.quantity || 1;
    totals.calories += n.calories * qty;
    totals.protein += n.protein * qty;
    totals.carbs += n.carbs * qty;
    totals.fat += n.fat * qty;
  });
  return totals;
}

function getMealNutrition(meal) {
  return calcMealNutrition(meal.ingredients);
}

function getMealPrice(meal) {
  const nutrition = getMealNutrition(meal);
  return Math.round(499 + nutrition.calories * 0.25);
}
