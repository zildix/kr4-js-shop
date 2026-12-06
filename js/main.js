// main.js — общая инициализация проекта: уведомления, мобильное меню,
// кнопка «Наверх», блок диагностики на главной.
// Подключается на всех страницах, поэтому каждый элемент проверяется перед использованием.

// ==========================================
// Уведомления на странице (вместо alert)
// ==========================================
const MAX_TOASTS = 3;

function showToast(message, type = 'info') {
  let region = document.querySelector('.toast-region');
  if (!region) {
    region = document.createElement('div');
    region.classList.add('toast-region');
    region.setAttribute('aria-live', 'polite');
    document.body.append(region);
  }
  const toast = document.createElement('p');
  toast.classList.add('toast', `toast--${type}`);
  toast.textContent = message;
  region.append(toast);

  while (region.children.length > MAX_TOASTS) {
    region.firstElementChild.remove();
  }
  window.setTimeout(() => toast.remove(), 3200);
}

// ==========================================
// Мобильное меню
// ==========================================
const menuToggle = document.querySelector('.mobile-menu-toggle');
const siteNav = document.querySelector('.site-nav');

if (menuToggle && siteNav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = siteNav.classList.toggle('site-nav--open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });
}

// ==========================================
// Кнопка «Наверх»
// ==========================================
const backToTopButton = document.getElementById('back-to-top');

if (backToTopButton) {
  window.addEventListener('scroll', () => {
    if (document.body.classList.contains('no-scroll')) {
      return;
    }
    backToTopButton.hidden = window.scrollY <= 300;
  });
  backToTopButton.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ==========================================
// Блок диагностики на главной (.js-check): статистика каталога через textContent
// ==========================================
const messageElement = document.querySelector('.js-message');
const productOutputElement = document.querySelector('.product-output');

if (messageElement) {
  messageElement.textContent = 'JavaScript подключён корректно: данные каталога загружены.';
}
if (productOutputElement) {
  productOutputElement.textContent = [
    createProductSummary(products[0]),
    `Всего товаров: ${products.length}`,
    `Товаров в наличии: ${countAvailableProducts(products)}`,
    `Средняя цена: ${formatPrice(calculateAveragePrice(products))}`,
    `Товаров в корзине: ${getCartCount()}`
  ].join('\n');
}
