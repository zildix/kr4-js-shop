// ==========================================
// ПР №15: переменные, типы, функции расчёта
// ==========================================
function formatPrice(price) {
  return `${price} руб.`;
}

function calculateDiscount(price, discountPercent) {
  return price * discountPercent / 100;
}

function calculateFinalPrice(price, discountPercent) {
  const discountValue = calculateDiscount(price, discountPercent);
  return price - discountValue;
}

function getProductStatus(product) {
  if (product.isAvailable) {
    return 'В наличии';
  }
  return 'Нет в наличии';
}

function createProductSummary(product) {
  const finalPrice = calculateFinalPrice(product.price, product.discountPercent);
  const status = getProductStatus(product);
  return `${product.title}: ${formatPrice(finalPrice)} | Статус: ${status}`;
}

// ==========================================
// ПР №16: массив товаров, поиск, фильтрация, сортировка, расчёты
// ==========================================

// Названия всех товаров (map -> новый массив)
function getProductTitles(products) {
  return products.map((product) => product.title);
}

// Только товары в наличии (filter)
function getAvailableProducts(products) {
  return products.filter((product) => product.isAvailable);
}

// Поиск по названию: регистр и лишние пробелы не важны
function searchProducts(products, query) {
  const normalizedQuery = query.trim().toLowerCase();
  if (normalizedQuery === '') {
    return products;
  }
  return products.filter((product) => {
    return product.title.toLowerCase().includes(normalizedQuery);
  });
}

// Фильтр по категории: 'all' возвращает все товары
function filterProductsByCategory(products, category) {
  if (category === 'all') {
    return products;
  }
  return products.filter((product) => product.category === category);
}

// Сортировка по цене. Работает с КОПИЕЙ массива, исходный порядок не ломается
function sortProductsByPrice(products, direction = 'asc') {
  const productsCopy = [...products];
  if (direction === 'desc') {
    return productsCopy.sort((a, b) => b.price - a.price);
  }
  return productsCopy.sort((a, b) => a.price - b.price);
}

// Поиск товара по id (find возвращает товар или undefined)
function findProductById(products, id) {
  return products.find((product) => product.id === id);
}

// Общая стоимость (reduce с начальным значением 0)
function calculateTotalPrice(products) {
  return products.reduce((sum, product) => sum + product.price, 0);
}

function countAvailableProducts(products) {
  return products.filter((product) => product.isAvailable).length;
}

function calculateAveragePrice(products) {
  if (products.length === 0) {
    return 0;
  }
  return Math.round(calculateTotalPrice(products) / products.length);
}

// Комбинация: поиск -> категория -> сортировка
function getPreparedProducts(products, query, category, sortDirection) {
  let result = [...products];
  result = searchProducts(result, query);
  result = filterProductsByCategory(result, category);
  result = sortProductsByPrice(result, sortDirection);
  return result;
}

// ------------------------------------------
// Проверка через консоль
// ------------------------------------------
console.log('Файл main.js подключён');
console.table(products);
console.log(getProductTitles(products));
console.table(getAvailableProducts(products));
console.table(searchProducts(products, 'ко'));
console.table(filterProductsByCategory(products, 'consoles'));
console.table(sortProductsByPrice(products, 'asc'));
console.log(findProductById(products, 3));
console.log('Общая стоимость:', calculateTotalPrice(products));
console.log('В наличии:', countAvailableProducts(products));
console.log('Средняя цена:', calculateAveragePrice(products));
console.table(getPreparedProducts(products, 'ко', 'consoles', 'asc'));
console.log(createProductSummary(products[0]));

// ------------------------------------------
// Вывод на страницу только через textContent
// ------------------------------------------
const messageElement = document.querySelector('.js-message');
const productOutputElement = document.querySelector('.product-output');

if (messageElement) {
  messageElement.textContent = 'Массив товаров и функции обработки данных подключены.';
}
if (productOutputElement) {
  productOutputElement.textContent = [
    createProductSummary(products[0]),
    `Всего товаров: ${products.length}`,
    `Товаров в наличии: ${countAvailableProducts(products)}`,
    `Средняя цена: ${calculateAveragePrice(products)} руб.`,
    `Результатов поиска "ко": ${searchProducts(products, 'ко').length}`
  ].join('\n');
}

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