// product.js — страница product.html?id=N: данные товара берутся из массива products.
// Параметр id проверяется: это должно быть целое число существующего товара.

const productPageElement = document.querySelector('[data-product-page]');

function getProductIdFromUrl() {
  const rawId = new URLSearchParams(window.location.search).get('id');
  if (rawId === null || !/^\d+$/.test(rawId)) {
    return null;
  }
  return Number(rawId);
}

function renderProductNotFound() {
  productPageElement.textContent = '';
  const title = document.createElement('h1');
  title.textContent = 'Товар не найден';
  const text = document.createElement('p');
  text.textContent = 'Возможно, ссылка устарела или в адресе указан неверный номер товара.';
  const link = document.createElement('a');
  link.classList.add('button', 'button--primary');
  link.href = 'catalog.html';
  link.textContent = 'Перейти в каталог';
  productPageElement.append(title, text, link);
  document.title = 'Товар не найден — Учебный интернет-магазин';
}

function renderProductPage(product) {
  document.title = `${product.title} — Учебный интернет-магазин`;
  const current = document.querySelector('.breadcrumbs__current');
  if (current) {
    current.textContent = product.title;
  }

  productPageElement.textContent = '';

  const media = document.createElement('div');
  media.classList.add('product-page__media');
  const image = document.createElement('img');
  image.classList.add('product-page__image');
  image.src = product.image;
  image.alt = product.title;
  media.append(image);

  const info = document.createElement('div');
  info.classList.add('product-page__info');

  const title = document.createElement('h1');
  title.classList.add('product-page__title');
  title.textContent = product.title;

  const meta = document.createElement('p');
  meta.classList.add('product-card__meta');
  meta.textContent = `${categoryLabels[product.category]} · ★ ${product.rating.toFixed(1)} · ${getProductStatus(product)}`;

  const price = createPriceBlock(product);
  price.classList.add('product-page__price');

  const description = document.createElement('p');
  description.classList.add('product-page__desc');
  description.textContent = product.description;

  const actions = document.createElement('div');
  actions.classList.add('product-card__actions');

  const addButton = document.createElement('button');
  addButton.type = 'button';
  addButton.classList.add('button', 'button--primary');
  addButton.textContent = product.isAvailable ? 'В корзину' : 'Нет в наличии';
  addButton.disabled = !product.isAvailable;
  addButton.addEventListener('click', () => {
    const result = addToCart(product.id);
    showToast(result.message, result.ok ? 'success' : 'error');
  });

  const orderLink = document.createElement('a');
  orderLink.classList.add('button', 'button--secondary');
  orderLink.href = `order.html?product=${product.id}`;
  orderLink.textContent = 'Заказать сейчас';
  if (!product.isAvailable) {
    orderLink.setAttribute('aria-disabled', 'true');
    orderLink.classList.add('button--disabled');
    orderLink.removeAttribute('href');
  }

  const favorite = document.createElement('button');
  favorite.type = 'button';
  favorite.classList.add('button', 'button--secondary', 'favorite-toggle');
  favorite.dataset.action = 'toggle-favorite';
  favorite.dataset.productId = String(product.id);
  favorite.textContent = '♥ Избранное';
  syncFavoriteButton(favorite, product.id);
  favorite.addEventListener('click', () => {
    const isNowFavorite = toggleFavorite(product.id);
    syncFavoriteButton(favorite, product.id);
    showToast(isNowFavorite ? 'Добавлено в избранное.' : 'Убрано из избранного.', 'info');
  });

  actions.append(addButton, orderLink, favorite);

  const subtitle = document.createElement('h2');
  subtitle.classList.add('product-page__subtitle');
  subtitle.textContent = 'Характеристики';

  info.append(title, meta, price, description, actions, subtitle, createSpecsTable(product));
  productPageElement.append(media, info);
}

// Похожие товары: та же категория, без текущего
function renderRelatedProducts(product) {
  const container = document.querySelector('[data-related-container]');
  const section = document.querySelector('[data-related-section]');
  if (!container || !section) {
    return;
  }
  const related = products
    .filter((item) => item.category === product.category && item.id !== product.id)
    .slice(0, 3);
  container.textContent = '';
  related.forEach((item) => container.append(createProductCard(item)));
  section.hidden = related.length === 0;

  container.addEventListener('click', handleProductAction);
}

if (productPageElement) {
  const product = findProductById(products, getProductIdFromUrl());
  if (product) {
    renderProductPage(product);
    renderRelatedProducts(product);
  } else {
    renderProductNotFound();
  }
}
