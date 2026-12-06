// cart.js — корзина: состояние, расчёт суммы (reduce), промокод, localStorage,
// счётчик в шапке и отрисовка страницы cart.html.

const CART_KEY = 'cart';
const PROMO_KEY = 'promo';
const MAX_QUANTITY = 10;

// Допустимые промокоды: код -> процент скидки на сумму корзины
const PROMO_CODES = {
  SALE10: 10,
  STUDENT15: 15,
  GAME5: 5
};

// ==========================================
// Состояние
// ==========================================

// Корзина — массив { productId, quantity }. Цены берутся из products, а не из хранилища,
// поэтому в localStorage нельзя «подделать» цену.
function loadCart() {
  const saved = loadFromStorage(CART_KEY, []);
  if (!Array.isArray(saved)) {
    return [];
  }
  return saved
    .filter((item) => {
      return item
        && Number.isInteger(item.productId)
        && Number.isInteger(item.quantity)
        && item.quantity > 0
        && findProductById(products, item.productId);
    })
    .map((item) => ({
      productId: item.productId,
      quantity: Math.min(item.quantity, MAX_QUANTITY)
    }));
}

function loadPromo() {
  const saved = loadFromStorage(PROMO_KEY, '');
  return typeof saved === 'string' && Object.hasOwn(PROMO_CODES, saved) ? saved : '';
}

let cartItems = loadCart();
let appliedPromo = loadPromo();

function saveCart() {
  saveToStorage(CART_KEY, cartItems);
  if (appliedPromo) {
    saveToStorage(PROMO_KEY, appliedPromo);
  } else {
    removeFromStorage(PROMO_KEY);
  }
}

// ==========================================
// Операции с корзиной
// ==========================================

// Возвращает { ok, message } — вызывающий код сам решает, как показать сообщение
function addToCart(productId) {
  const product = findProductById(products, productId);
  if (!product) {
    return { ok: false, message: 'Товар не найден.' };
  }
  if (!product.isAvailable) {
    return { ok: false, message: `«${product.title}» сейчас нет в наличии.` };
  }
  const item = cartItems.find((cartItem) => cartItem.productId === productId);
  if (item) {
    if (item.quantity >= MAX_QUANTITY) {
      return { ok: false, message: `Нельзя добавить больше ${MAX_QUANTITY} шт. одного товара.` };
    }
    item.quantity += 1;
  } else {
    cartItems.push({ productId, quantity: 1 });
  }
  saveCart();
  updateCartCounter();
  return { ok: true, message: `«${product.title}» добавлен в корзину.` };
}

function removeFromCart(productId) {
  cartItems = cartItems.filter((item) => item.productId !== productId);
  saveCart();
  updateCartCounter();
}

// delta = +1 или -1; при количестве 0 позиция удаляется
function changeCartQuantity(productId, delta) {
  const item = cartItems.find((cartItem) => cartItem.productId === productId);
  if (!item) {
    return;
  }
  const nextQuantity = item.quantity + delta;
  if (nextQuantity <= 0) {
    removeFromCart(productId);
    return;
  }
  item.quantity = Math.min(nextQuantity, MAX_QUANTITY);
  saveCart();
  updateCartCounter();
}

function clearCart() {
  cartItems = [];
  appliedPromo = '';
  saveCart();
  updateCartCounter();
}

// ==========================================
// Расчёты
// ==========================================

// Позиции корзины вместе с данными товара
function getCartDetails() {
  return cartItems.map((item) => {
    const product = findProductById(products, item.productId);
    const unitPrice = getProductFinalPrice(product);
    return { product, quantity: item.quantity, unitPrice, lineTotal: unitPrice * item.quantity };
  });
}

function getCartCount() {
  return cartItems.reduce((sum, item) => sum + item.quantity, 0);
}

// Сумма, скидка по промокоду и итог. Все значения — числа, форматируем при выводе
function calculateCartTotals() {
  const subtotal = getCartDetails().reduce((sum, line) => sum + line.lineTotal, 0);
  const promoPercent = appliedPromo ? PROMO_CODES[appliedPromo] : 0;
  const promoDiscount = Math.round(calculateDiscount(subtotal, promoPercent));
  return {
    count: getCartCount(),
    subtotal,
    promoPercent,
    promoDiscount,
    total: subtotal - promoDiscount
  };
}

// Применение промокода: регистр и пробелы не важны
function applyPromoCode(rawCode) {
  const code = rawCode.trim().toUpperCase();
  if (code === '') {
    return { ok: false, message: 'Введите промокод.' };
  }
  if (!Object.hasOwn(PROMO_CODES, code)) {
    return { ok: false, message: 'Такого промокода нет.' };
  }
  appliedPromo = code;
  saveCart();
  return { ok: true, message: `Промокод применён: скидка ${PROMO_CODES[code]}%.` };
}

function removePromoCode() {
  appliedPromo = '';
  saveCart();
}

// ==========================================
// Счётчик в шапке (есть на всех страницах)
// ==========================================
function updateCartCounter() {
  const count = getCartCount();
  document.querySelectorAll('[data-cart-count]').forEach((element) => {
    element.textContent = String(count);
    element.hidden = count === 0;
  });
  document.querySelectorAll('[data-cart-link]').forEach((link) => {
    link.setAttribute('aria-label', `Корзина, товаров: ${count}`);
  });
}

// ==========================================
// Страница cart.html
// ==========================================
const cartListElement = document.querySelector('[data-cart-list]');
const cartEmptyElement = document.querySelector('[data-cart-empty]');
const cartContentElement = document.querySelector('[data-cart-content]');
const cartSummaryElement = document.querySelector('[data-cart-summary]');
const promoForm = document.querySelector('[data-promo-form]');
const promoMessage = document.querySelector('[data-promo-message]');

// Кнопка с data-action — один обработчик на весь список (делегирование)
function createCartButton(text, action, productId, label, extraClass) {
  const button = document.createElement('button');
  button.type = 'button';
  button.classList.add('cart-item__button');
  if (extraClass) {
    button.classList.add(extraClass);
  }
  button.textContent = text;
  button.dataset.action = action;
  button.dataset.productId = String(productId);
  button.setAttribute('aria-label', label);
  return button;
}

function createCartItemElement(line) {
  const { product, quantity, unitPrice, lineTotal } = line;

  const item = document.createElement('li');
  item.classList.add('cart-item');

  const image = document.createElement('img');
  image.classList.add('cart-item__image');
  image.src = product.image;
  image.alt = product.title;

  const info = document.createElement('div');
  info.classList.add('cart-item__info');

  const title = document.createElement('a');
  title.classList.add('cart-item__title');
  title.href = `product.html?id=${product.id}`;
  title.textContent = product.title;

  const price = document.createElement('p');
  price.classList.add('cart-item__price');
  price.textContent = `${formatPrice(unitPrice)} за шт.`;

  info.append(title, price);

  const quantityBox = document.createElement('div');
  quantityBox.classList.add('cart-item__quantity');
  quantityBox.setAttribute('role', 'group');
  quantityBox.setAttribute('aria-label', `Количество: ${product.title}`);

  const quantityValue = document.createElement('span');
  quantityValue.classList.add('cart-item__quantity-value');
  quantityValue.textContent = String(quantity);

  const minus = createCartButton('−', 'cart-decrease', product.id, `Уменьшить количество: ${product.title}`);
  const plus = createCartButton('+', 'cart-increase', product.id, `Увеличить количество: ${product.title}`);
  if (quantity >= MAX_QUANTITY) {
    plus.disabled = true;
  }
  quantityBox.append(minus, quantityValue, plus);

  const total = document.createElement('p');
  total.classList.add('cart-item__total');
  total.textContent = formatPrice(lineTotal);

  const remove = createCartButton('Удалить', 'cart-remove', product.id, `Удалить из корзины: ${product.title}`, 'cart-item__button--remove');

  item.append(image, info, quantityBox, total, remove);
  return item;
}

function renderCartSummary(totals) {
  if (!cartSummaryElement) {
    return;
  }
  const set = (selector, text) => {
    const element = cartSummaryElement.querySelector(selector);
    if (element) {
      element.textContent = text;
    }
  };
  set('[data-summary-count]', String(totals.count));
  set('[data-summary-subtotal]', formatPrice(totals.subtotal));
  set('[data-summary-total]', formatPrice(totals.total));

  const discountRow = cartSummaryElement.querySelector('[data-summary-discount-row]');
  if (discountRow) {
    discountRow.hidden = totals.promoDiscount === 0;
    set('[data-summary-discount-label]', `Промокод ${appliedPromo} (−${totals.promoPercent}%)`);
    set('[data-summary-discount]', `−${formatPrice(totals.promoDiscount)}`);
  }

  const promoInput = document.querySelector('#promo-input');
  const promoReset = document.querySelector('[data-action="promo-remove"]');
  if (promoReset) {
    promoReset.hidden = appliedPromo === '';
  }
  if (promoInput && appliedPromo) {
    promoInput.value = appliedPromo;
  }
}

function renderCart() {
  if (!cartListElement) {
    return;
  }
  const lines = getCartDetails();
  const isEmpty = lines.length === 0;

  if (cartEmptyElement) {
    cartEmptyElement.hidden = !isEmpty;
  }
  if (cartContentElement) {
    cartContentElement.hidden = isEmpty;
  }

  cartListElement.textContent = '';
  lines.forEach((line) => cartListElement.append(createCartItemElement(line)));
  renderCartSummary(calculateCartTotals());
}

function setPromoMessage(text, type) {
  if (!promoMessage) {
    return;
  }
  promoMessage.textContent = text;
  promoMessage.classList.remove('form-message--error', 'form-message--success');
  if (type) {
    promoMessage.classList.add(`form-message--${type}`);
  }
}

if (cartListElement) {
  cartListElement.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) {
      return;
    }
    const productId = Number(button.dataset.productId);
    if (button.dataset.action === 'cart-increase') {
      changeCartQuantity(productId, 1);
    } else if (button.dataset.action === 'cart-decrease') {
      changeCartQuantity(productId, -1);
    } else if (button.dataset.action === 'cart-remove') {
      removeFromCart(productId);
    } else {
      return;
    }
    renderCart();
  });
}

const clearCartButton = document.querySelector('[data-action="cart-clear"]');
if (clearCartButton) {
  clearCartButton.addEventListener('click', () => {
    clearCart();
    setPromoMessage('', '');
    renderCart();
  });
}

if (promoForm) {
  promoForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = promoForm.querySelector('#promo-input');
    const result = applyPromoCode(input.value);
    setPromoMessage(result.message, result.ok ? 'success' : 'error');
    if (result.ok) {
      renderCart();
    } else {
      input.setAttribute('aria-invalid', 'true');
    }
  });

  promoForm.querySelector('#promo-input').addEventListener('input', (event) => {
    event.target.removeAttribute('aria-invalid');
  });

  const promoRemoveButton = promoForm.querySelector('[data-action="promo-remove"]');
  if (promoRemoveButton) {
    promoRemoveButton.addEventListener('click', () => {
      removePromoCode();
      promoForm.querySelector('#promo-input').value = '';
      setPromoMessage('Промокод удалён.', '');
      renderCart();
    });
  }
}

// Корзина изменилась в другой вкладке — перечитываем состояние
window.addEventListener('storage', (event) => {
  if (event.key && event.key.startsWith(STORAGE_PREFIX)) {
    cartItems = loadCart();
    appliedPromo = loadPromo();
    favoriteIds = loadFavorites();
    updateCartCounter();
    renderCart();
  }
});

updateCartCounter();
renderCart();
