// ==========================================
// Практическая работа №15: переменные, типы, функции
// ==========================================
console.log('Файл main.js подключён');
console.log(product);
console.table(product);

// Форматирование цены: возвращает строку (return, а не console.log)
function formatPrice(price) {
  return `${price} руб.`;
}

// Размер скидки в рублях
function calculateDiscount(price, discountPercent) {
  return price * discountPercent / 100;
}

// Итоговая цена: сначала считаем число, форматируем строку позже
function calculateFinalPrice(price, discountPercent) {
  const discountValue = calculateDiscount(price, discountPercent);
  return price - discountValue;
}

// Статус товара по полю isAvailable
function getProductStatus(product) {
  if (product.isAvailable) {
    return 'В наличии';
  }
  return 'Нет в наличии';
}

// Краткое описание товара для проверки
function createProductSummary(product) {
  const finalPrice = calculateFinalPrice(product.price, product.discountPercent);
  const status = getProductStatus(product);
  return `${product.title}: ${formatPrice(finalPrice)} | Статус: ${status}`;
}

const discountValue = calculateDiscount(product.price, product.discountPercent);
const finalPrice = calculateFinalPrice(product.price, product.discountPercent);
const productSummary = createProductSummary(product);

console.log(formatPrice(product.price));
console.log(discountValue);
console.log(finalPrice);
console.log(getProductStatus(product));
console.log(productSummary);

// Безопасный вывод: textContent, а не innerHTML.
// Проверки if нужны, потому что main.js подключён на нескольких страницах.
const messageElement = document.querySelector('.js-message');
const productOutputElement = document.querySelector('.product-output');

if (messageElement) {
  messageElement.textContent = 'JavaScript подключён корректно.';
}
if (productOutputElement) {
  productOutputElement.textContent = productSummary;
}

// Демонстрация небезопасного подхода (закомментировано, в проекте не используется):
// const unsafeExample = '<img src=x onerror=alert(1)>';
// productOutputElement.innerHTML = unsafeExample;   // HTML будет выполнен — опасно
// productOutputElement.textContent = unsafeExample; // выведется как обычный текст

// ==========================================
// Поведение интерфейса из КР №3 (модальное окно, меню, «Наверх»)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {

  const orderDialog = document.getElementById('order-dialog');
  const orderButtons = document.querySelectorAll('.product-card__button');
  const feedbackBtn = document.getElementById('open-feedback-btn');
  const closeIconBtn = document.getElementById('close-order-dialog-icon');
  const selectedProductInput = document.getElementById('selected-product');
  const orderForm = document.getElementById('order-form');
  const successMessage = document.getElementById('success-message');
  const backToTopBtn = document.getElementById('back-to-top');

  // Единая функция для открытия окна (с блокировкой фона страницы)
  function openModal(productName = '') {
    if (selectedProductInput) {
      selectedProductInput.value = productName;
    }
    if (orderDialog) {
      if (typeof orderDialog.showModal === 'function') {
        orderDialog.showModal();
      } else {
        orderDialog.setAttribute('open', '');
      }
      
      // Блокируем скролл на странице и прячем кнопку "Наверх"
      document.body.style.overflow = 'hidden'; 
      if (backToTopBtn) {
        backToTopBtn.setAttribute('hidden', 'true');
      }
    }
  }

  // Единая функция для закрытия окна (возвращаем скролл)
  function closeModal() {
    if (orderDialog) {
      if (typeof orderDialog.close === 'function') {
        orderDialog.close();
      } else {
        orderDialog.removeAttribute('open');
      }
      
      // Разблокируем фон и возвращаем кнопку, если проскроллили
      document.body.style.overflow = ''; 
      if (backToTopBtn && window.scrollY > 300) {
        backToTopBtn.removeAttribute('hidden');
      }
    }
  }

  // Привязываем открытие из карточек
  if (orderButtons.length > 0) {
    orderButtons.forEach((button) => {
      button.addEventListener('click', (event) => {
        event.preventDefault();
        openModal(button.dataset.product || '');
      });
    });
  }

  // Привязываем открытие по кнопке "Обратная связь"
  if (feedbackBtn) {
    feedbackBtn.addEventListener('click', () => {
      openModal('Обратная связь / Консультация');
    });
  }

  // Привязываем закрытие по крестику
  if (closeIconBtn) {
    closeIconBtn.addEventListener('click', closeModal);
  }

  // Закрытие при клике вне модального окна (на темный фон)
  if (orderDialog) {
    orderDialog.addEventListener('click', (event) => {
      if (event.target === orderDialog) {
        closeModal();
      }
    });
  }

  // Валидация и отправка формы
  if (orderForm) {
    orderForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const formElements = Array.from(orderForm.elements);
      formElements.forEach((element) => {
        if (element.willValidate) {
          element.removeAttribute('aria-invalid');
        }
      });

      if (!orderForm.checkValidity()) {
        formElements.forEach((element) => {
          if (element.willValidate && !element.checkValidity()) {
            element.setAttribute('aria-invalid', 'true');
          }
        });
        orderForm.reportValidity();
        return;
      }

      if (successMessage) {
        successMessage.hidden = false;
      }

      orderForm.reset();
      closeModal(); // Закрываем по правильной новой функции
    });
  }

  // ==========================================
  // Мобильное меню (Бургер)
  // ==========================================
  const menuToggle = document.querySelector('.mobile-menu-toggle');
  const siteNav = document.querySelector('.site-nav');

  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', () => {
      siteNav.classList.toggle('site-nav--open');
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', !isExpanded);
    });
  }

  // ==========================================
  // Кнопка "Наверх"
  // ==========================================
  if (backToTopBtn) {
    window.addEventListener('scroll', () => {
      // Игнорируем логику, если открыто модальное окно (фон заблокирован)
      if (document.body.style.overflow === 'hidden') return; 

      if (window.scrollY > 300) {
        backToTopBtn.removeAttribute('hidden');
      } else {
        backToTopBtn.setAttribute('hidden', '');
      }
    });

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
});