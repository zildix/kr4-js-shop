// catalog.js — каталог: обработка данных (поиск, фильтрация, сортировка, расчёты),
// создание карточек через DOM, повторный рендер, пагинация, пустое состояние.
// Файл подключён на нескольких страницах, поэтому каждый элемент проверяется перед использованием.

const PAGE_SIZE = 8;

// ==========================================
// Обработка данных (чистые функции, без DOM)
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

// 'all' — все категории
function filterProductsByCategory(products, category) {
  if (category === 'all') {
    return products;
  }
  return products.filter((product) => product.category === category);
}

// Сортировка всегда работает с копией массива — исходный порядок данных не нарушается.
// Цена сравнивается с учётом скидки: именно её пользователь видит на карточке.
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
  if (sortType === 'rating-desc') {
    return productsCopy.sort((a, b) => b.rating - a.rating);
  }
  return productsCopy;
}

function sortProductsByPrice(products, direction = 'asc') {
  return sortProducts(products, direction === 'desc' ? 'price-desc' : 'price-asc');
}

function calculateTotalPrice(products) {
  return products.reduce((sum, product) => sum + getProductFinalPrice(product), 0);
}

function countAvailableProducts(products) {
  return getAvailableProducts(products).length;
}

function calculateAveragePrice(products) {
  if (products.length === 0) {
    return 0;
  }
  return Math.round(calculateTotalPrice(products) / products.length);
}

// Поиск -> категория -> наличие/избранное -> сортировка
function getPreparedProducts(products, state) {
  let result = [...products];
  result = searchProducts(result, state.query);
  result = filterProductsByCategory(result, state.category);
  if (state.onlyAvailable) {
    result = getAvailableProducts(result);
  }
  if (state.onlyFavorites) {
    result = result.filter((product) => isFavorite(product.id));
  }
  return sortProducts(result, state.sort);
}

// Подмножество массива для текущей страницы (пагинация)
function paginateProducts(products, page, pageSize = PAGE_SIZE) {
  const start = (page - 1) * pageSize;
  return products.slice(start, start + pageSize);
}

function getTotalPages(itemsCount, pageSize = PAGE_SIZE) {
  return Math.max(1, Math.ceil(itemsCount / pageSize));
}

// ==========================================
// Состояние каталога
// ==========================================
const catalogState = {
  query: '',
  category: 'all',
  sort: 'default',
  onlyAvailable: false,
  onlyFavorites: false,
  page: 1
};

// ==========================================
// Элементы страницы
// ==========================================
const productsContainer = document.querySelector('[data-products-container]');
const popularContainer = document.querySelector('[data-popular-container]');
const searchInput = document.querySelector('#catalog-search');
const categoryFilter = document.querySelector('#category-filter');
const sortSelect = document.querySelector('#sort-select');
const onlyAvailableCheckbox = document.querySelector('#only-available');
const onlyFavoritesCheckbox = document.querySelector('#only-favorites');
const favoritesCountElement = document.querySelector('[data-favorites-count]');
const catalogCount = document.querySelector('.catalog-count');
const catalogEmpty = document.querySelector('.catalog-empty');
const paginationElement = document.querySelector('[data-pagination]');
const catalogControls = document.querySelector('.catalog-controls');

// ==========================================
// Карточка товара: createElement + textContent + classList + append
// ==========================================
function createElementWithText(tagName, className, text) {
  const element = document.createElement(tagName);
  element.classList.add(className);
  element.textContent = text;
  return element;
}

function createBadges(product) {
  const badges = document.createElement('div');
  badges.classList.add('product-card__badges');
  if (product.rating >= 4.8) {
    badges.append(createElementWithText('span', 'product-card__badge', 'Хит'));
  }
  if (product.discountPercent > 0) {
    const sale = createElementWithText('span', 'product-card__badge', `−${product.discountPercent}%`);
    sale.classList.add('product-card__badge--sale');
    badges.append(sale);
  }
  return badges;
}

function createPriceBlock(product) {
  const block = document.createElement('p');
  block.classList.add('product-card__price');

  const current = document.createElement('span');
  current.classList.add('product-card__price-current');
  current.textContent = formatPrice(getProductFinalPrice(product));
  block.append(current);

  if (product.discountPercent > 0) {
    const old = document.createElement('s');
    old.classList.add('product-card__price-old');
    old.textContent = formatPrice(product.price);
    block.append(' ', old);
  }
  return block;
}

function createProductCard(product) {
  const card = document.createElement('article');
  card.classList.add('product-card');
  card.dataset.productId = String(product.id);
  if (!product.isAvailable) {
    card.classList.add('product-card--unavailable');
  }

  const favorite = document.createElement('button');
  favorite.type = 'button';
  favorite.classList.add('favorite-button');
  favorite.textContent = '♥';
  favorite.dataset.action = 'toggle-favorite';
  favorite.dataset.productId = String(product.id);
  syncFavoriteButton(favorite, product.id);

  const image = document.createElement('img');
  image.classList.add('product-card__image');
  image.src = product.image;
  image.alt = product.title;
  image.loading = 'lazy';

  const title = document.createElement('h3');
  title.classList.add('product-card__title');
  const titleLink = document.createElement('a');
  titleLink.classList.add('product-card__link');
  titleLink.href = `product.html?id=${product.id}`;
  titleLink.textContent = product.title;
  title.append(titleLink);

  const meta = document.createElement('p');
  meta.classList.add('product-card__meta');
  meta.textContent = `${categoryLabels[product.category]} · ★ ${product.rating.toFixed(1)}`;

  const description = createElementWithText('p', 'product-card__description', product.description);

  const status = createElementWithText('p', 'product-card__status', getProductStatus(product));
  if (!product.isAvailable) {
    status.classList.add('product-card__status--out');
  }

  const actions = document.createElement('div');
  actions.classList.add('product-card__actions');

  const addButton = document.createElement('button');
  addButton.type = 'button';
  addButton.classList.add('button', 'button--primary', 'product-card__button');
  addButton.dataset.action = 'add-to-cart';
  addButton.dataset.productId = String(product.id);
  if (product.isAvailable) {
    addButton.textContent = 'В корзину';
  } else {
    addButton.textContent = 'Недоступно';
    addButton.disabled = true;
  }

  const detailsButton = document.createElement('button');
  detailsButton.type = 'button';
  detailsButton.classList.add('button', 'button--secondary', 'product-card__button');
  detailsButton.textContent = 'Подробнее';
  detailsButton.dataset.action = 'open-details';
  detailsButton.dataset.productId = String(product.id);

  actions.append(addButton, detailsButton);
  card.append(createBadges(product), favorite, image, title, meta, description, createPriceBlock(product), status, actions);
  return card;
}

// ==========================================
// Рендер каталога
// ==========================================
function renderPagination(totalPages) {
  if (!paginationElement) {
    return;
  }
  paginationElement.textContent = '';
  paginationElement.hidden = totalPages <= 1;
  if (totalPages <= 1) {
    return;
  }

  const list = document.createElement('ul');
  list.classList.add('pagination__list');

  function addPageButton(label, page, options = {}) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.classList.add('pagination__button');
    button.textContent = label;
    button.dataset.page = String(page);
    if (options.ariaLabel) {
      button.setAttribute('aria-label', options.ariaLabel);
    }
    if (options.current) {
      button.setAttribute('aria-current', 'page');
      button.classList.add('pagination__button--current');
    }
    if (options.disabled) {
      button.disabled = true;
    }
    item.append(button);
    list.append(item);
  }

  addPageButton('‹', catalogState.page - 1, { ariaLabel: 'Предыдущая страница', disabled: catalogState.page === 1 });
  for (let page = 1; page <= totalPages; page += 1) {
    addPageButton(String(page), page, { ariaLabel: `Страница ${page}`, current: page === catalogState.page });
  }
  addPageButton('›', catalogState.page + 1, { ariaLabel: 'Следующая страница', disabled: catalogState.page === totalPages });
  paginationElement.append(list);
}

// Расширенное пустое состояние: текст с запросом, подсказка и действия
function renderEmptyState() {
  if (!catalogEmpty) {
    return;
  }
  catalogEmpty.textContent = '';

  const text = document.createElement('p');
  text.classList.add('catalog-empty__title');
  const query = catalogState.query.trim();
  // Запрос пользователя выводится только через textContent
  text.textContent = query
    ? `По запросу «${query}» ничего не найдено.`
    : 'По выбранным условиям товары не найдены.';

  const hint = createElementWithText('p', 'catalog-empty__hint', 'Попробуйте изменить запрос, снять часть фильтров или выбрать категорию:');

  const actions = document.createElement('div');
  actions.classList.add('catalog-empty__actions');

  const reset = document.createElement('button');
  reset.type = 'button';
  reset.classList.add('button', 'button--primary');
  reset.textContent = 'Сбросить фильтры';
  reset.dataset.action = 'reset-filters';
  actions.append(reset);

  Object.entries(categoryLabels).forEach(([value, label]) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.classList.add('button', 'button--secondary');
    chip.textContent = label;
    chip.dataset.action = 'show-category';
    chip.dataset.category = value;
    actions.append(chip);
  });

  catalogEmpty.append(text, hint, actions);
}

function renderProducts(preparedProducts) {
  const totalPages = getTotalPages(preparedProducts.length);
  if (catalogState.page > totalPages) {
    catalogState.page = totalPages;
  }
  const pageProducts = paginateProducts(preparedProducts, catalogState.page);

  productsContainer.textContent = '';

  if (catalogCount) {
    const from = preparedProducts.length === 0 ? 0 : (catalogState.page - 1) * PAGE_SIZE + 1;
    const to = from === 0 ? 0 : from + pageProducts.length - 1;
    catalogCount.textContent = preparedProducts.length > PAGE_SIZE
      ? `Найдено товаров: ${preparedProducts.length} (показаны ${from}–${to})`
      : `Найдено товаров: ${preparedProducts.length}`;
  }

  if (catalogEmpty) {
    catalogEmpty.hidden = preparedProducts.length > 0;
    if (preparedProducts.length === 0) {
      renderEmptyState();
    }
  }

  pageProducts.forEach((product) => {
    productsContainer.append(createProductCard(product));
  });
  renderPagination(totalPages);
}

function updateFavoritesCount() {
  if (favoritesCountElement) {
    favoritesCountElement.textContent = String(favoriteIds.length);
  }
}

function updateCatalog() {
  renderProducts(getPreparedProducts(products, catalogState));
  updateFavoritesCount();
}

// Любое изменение поиска/фильтра/сортировки возвращает на первую страницу
function setCatalogState(changes) {
  Object.assign(catalogState, changes, { page: changes.page || 1 });
  updateCatalog();
}

// Синхронизация элементов управления с состоянием
function syncControls() {
  if (searchInput) searchInput.value = catalogState.query;
  if (categoryFilter) categoryFilter.value = catalogState.category;
  if (sortSelect) sortSelect.value = catalogState.sort;
  if (onlyAvailableCheckbox) onlyAvailableCheckbox.checked = catalogState.onlyAvailable;
  if (onlyFavoritesCheckbox) onlyFavoritesCheckbox.checked = catalogState.onlyFavorites;
}

function resetFilters() {
  Object.assign(catalogState, { query: '', category: 'all', sort: 'default', onlyAvailable: false, onlyFavorites: false, page: 1 });
  syncControls();
  updateCatalog();
}

// ==========================================
// События
// ==========================================
if (searchInput) {
  searchInput.addEventListener('input', (event) => {
    setCatalogState({ query: event.target.value });
  });
}

if (categoryFilter) {
  categoryFilter.addEventListener('change', (event) => {
    setCatalogState({ category: event.target.value });
  });
}

if (sortSelect) {
  sortSelect.addEventListener('change', (event) => {
    setCatalogState({ sort: event.target.value });
  });
}

if (onlyAvailableCheckbox) {
  onlyAvailableCheckbox.addEventListener('change', (event) => {
    setCatalogState({ onlyAvailable: event.target.checked });
  });
}

if (onlyFavoritesCheckbox) {
  onlyFavoritesCheckbox.addEventListener('change', (event) => {
    setCatalogState({ onlyFavorites: event.target.checked });
  });
}

// Делегирование: обработчик на контейнере работает и для карточек, созданных позже
function handleProductAction(event) {
  const button = event.target.closest('[data-action]');
  if (!button || !button.dataset.productId) {
    return;
  }
  const productId = Number(button.dataset.productId);
  const selectedProduct = findProductById(products, productId);
  if (!selectedProduct) {
    console.warn('Товар не найден:', productId);
    return;
  }

  if (button.dataset.action === 'add-to-cart') {
    const result = addToCart(productId);
    showToast(result.message, result.ok ? 'success' : 'error');
  } else if (button.dataset.action === 'toggle-favorite') {
    const isNowFavorite = toggleFavorite(productId);
    showToast(isNowFavorite ? 'Добавлено в избранное.' : 'Убрано из избранного.', 'info');
    if (catalogState.onlyFavorites && productsContainer) {
      updateCatalog();
    } else {
      document.querySelectorAll(`[data-action="toggle-favorite"][data-product-id="${productId}"]`)
        .forEach((favoriteButton) => syncFavoriteButton(favoriteButton, productId));
      updateFavoritesCount();
    }
  } else if (button.dataset.action === 'open-details') {
    openProductModal(selectedProduct);
  }
}

if (productsContainer) {
  productsContainer.addEventListener('click', handleProductAction);
}
if (popularContainer) {
  popularContainer.addEventListener('click', handleProductAction);
}

if (catalogEmpty) {
  catalogEmpty.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) {
      return;
    }
    if (button.dataset.action === 'reset-filters') {
      resetFilters();
    } else if (button.dataset.action === 'show-category') {
      Object.assign(catalogState, { query: '', category: button.dataset.category, onlyAvailable: false, onlyFavorites: false, page: 1 });
      syncControls();
      updateCatalog();
    }
  });
}

if (catalogControls) {
  const resetButton = catalogControls.querySelector('[data-action="reset-filters"]');
  if (resetButton) {
    resetButton.addEventListener('click', resetFilters);
  }
}

if (paginationElement) {
  paginationElement.addEventListener('click', (event) => {
    const button = event.target.closest('[data-page]');
    if (!button || button.disabled) {
      return;
    }
    catalogState.page = Number(button.dataset.page);
    updateCatalog();
    productsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

// Корзина или избранное изменились в другой вкладке
window.addEventListener('storage', () => {
  if (productsContainer) {
    updateCatalog();
  }
});

// ==========================================
// Параметры адреса: catalog.html?category=audio&q=sony
// Значения проверяются по списку допустимых, в разметку не вставляются
// ==========================================
function readCatalogParams() {
  const params = new URLSearchParams(window.location.search);
  const category = params.get('category');
  if (category && Object.hasOwn(categoryLabels, category)) {
    catalogState.category = category;
  }
  const query = params.get('q');
  if (query) {
    catalogState.query = query.slice(0, 60);
  }
}

// ==========================================
// Первичный вывод
// ==========================================
if (productsContainer) {
  readCatalogParams();
  syncControls();
  updateCatalog();
}

// Главная: «Популярные товары» — 4 лучших по рейтингу из тех, что есть в наличии
if (popularContainer) {
  const popularProducts = sortProducts(getAvailableProducts(products), 'rating-desc').slice(0, 4);
  popularProducts.forEach((product) => popularContainer.append(createProductCard(product)));
}

// ==========================================
// Таблица характеристик (используется на странице товара и в модальном окне)
// ==========================================
function createSpecsTable(product) {
  const wrapper = document.createElement('div');
  wrapper.classList.add('table-wrapper');

  const table = document.createElement('table');
  table.classList.add('product-page__specs');

  const caption = document.createElement('caption');
  caption.textContent = `Характеристики: ${product.title}`;
  table.append(caption);

  const tbody = document.createElement('tbody');
  Object.entries(product.specs).forEach(([name, value]) => {
    const row = document.createElement('tr');
    const header = document.createElement('th');
    header.scope = 'row';
    header.textContent = name;
    const cell = document.createElement('td');
    cell.textContent = value;
    row.append(header, cell);
    tbody.append(row);
  });
  table.append(tbody);
  wrapper.append(table);
  return wrapper;
}
