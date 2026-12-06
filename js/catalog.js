// catalog.js — данные каталога: поиск, фильтрация, сортировка, расчёты,
// а также вывод карточек товаров в DOM (ПР №16 и №17).

// ==========================================
// Функции обработки данных (ПР №16)
// ==========================================
function getProductTitles(products) {
  return products.map((product) => product.title);
}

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

function filterProductsByCategory(products, category) {
  if (category === 'all') {
    return products;
  }
  return products.filter((product) => product.category === category);
}

// Сортировка всегда работает с копией массива — исходный порядок не нарушается
function sortProducts(products, sortType) {
  const productsCopy = [...products];
  if (sortType === 'price-asc') {
    return productsCopy.sort((a, b) => getProductFinalPrice(a) - getProductFinalPrice(b));
  }
  if (sortType === 'price-desc') {
    return productsCopy.sort((a, b) => getProductFinalPrice(b) - getProductFinalPrice(a));
  }
  if (sortType === 'title-asc') {
    return productsCopy.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
  }
  return productsCopy;
}

function sortProductsByPrice(products, direction = 'asc') {
  return sortProducts(products, direction === 'desc' ? 'price-desc' : 'price-asc');
}

function findProductById(products, id) {
  return products.find((product) => product.id === id);
}

function calculateTotalPrice(products) {
  return products.reduce((sum, product) => sum + getProductFinalPrice(product), 0);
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

// Поиск -> категория -> сортировка (по состоянию каталога)
function getPreparedProducts(products, state) {
  let result = [...products];
  result = searchProducts(result, state.query);
  result = filterProductsByCategory(result, state.category);
  result = sortProducts(result, state.sort);
  return result;
}

// ==========================================
// Состояние каталога
// ==========================================
const catalogState = {
  query: '',
  category: 'all',
  sort: 'default'
};

// ==========================================
// Элементы страницы (на других страницах их нет — везде есть проверки)
// ==========================================
const productsContainer = document.querySelector('[data-products-container]');
const searchInput = document.querySelector('#catalog-search');
const categoryFilter = document.querySelector('#category-filter');
const sortSelect = document.querySelector('#sort-select');
const catalogCount = document.querySelector('.catalog-count');
const catalogEmpty = document.querySelector('.catalog-empty');

// ==========================================
// Создание карточки товара — только createElement и textContent
// ==========================================
function createProductCard(product) {
  const card = document.createElement('article');
  card.classList.add('product-card');
  card.dataset.productId = String(product.id);

  const image = document.createElement('img');
  image.classList.add('product-card__image');
  image.src = product.image;
  image.alt = product.title;
  image.loading = 'lazy';

  const title = document.createElement('h3');
  title.classList.add('product-card__title');
  title.textContent = product.title;

  const description = document.createElement('p');
  description.classList.add('product-card__description');
  description.textContent = product.description;

  const price = document.createElement('p');
  price.classList.add('product-card__price');
  price.textContent = formatPrice(getProductFinalPrice(product));

  const status = document.createElement('p');
  status.classList.add('product-card__status');
  status.textContent = getProductStatus(product);

  const button = document.createElement('button');
  button.classList.add('button', 'button--primary', 'product-card__button');
  button.type = 'button';
  button.textContent = 'В корзину';
  button.dataset.action = 'add-to-cart';
  button.dataset.productId = String(product.id);
  if (!product.isAvailable) {
    button.disabled = true;
    button.textContent = 'Недоступно';
  }

  card.append(image, title, description, price, status, button);
  return card;
}

// ==========================================
// Рендер каталога
// ==========================================
function renderProducts(productsToRender) {
  productsContainer.textContent = '';

  if (catalogCount) {
    catalogCount.textContent = `Найдено товаров: ${productsToRender.length}`;
  }
  if (catalogEmpty) {
    catalogEmpty.hidden = productsToRender.length > 0;
  }

  productsToRender.forEach((product) => {
    productsContainer.append(createProductCard(product));
  });
}

function updateCatalog() {
  const preparedProducts = getPreparedProducts(products, catalogState);
  renderProducts(preparedProducts);
}

// ==========================================
// События
// ==========================================
if (searchInput) {
  searchInput.addEventListener('input', (event) => {
    catalogState.query = event.target.value;
    updateCatalog();
  });
}

if (categoryFilter) {
  categoryFilter.addEventListener('change', (event) => {
    catalogState.category = event.target.value;
    updateCatalog();
  });
}

if (sortSelect) {
  sortSelect.addEventListener('change', (event) => {
    catalogState.sort = event.target.value;
    updateCatalog();
  });
}

// Делегирование: один обработчик на контейнер обслуживает все (в т.ч. новые) карточки
if (productsContainer) {
  productsContainer.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action="add-to-cart"]');
    if (!button) {
      return;
    }
    const productId = Number(button.dataset.productId);
    const selectedProduct = findProductById(products, productId);
    if (!selectedProduct) {
      console.warn('Товар не найден:', productId);
      return;
    }
    console.log(`Товар добавлен в корзину: ${selectedProduct.title}`);
  });

  updateCatalog();
}
