// utils.js — небольшие чистые функции расчёта и форматирования (ПР №15).
// Подключается раньше catalog.js и main.js, потому что они используют эти функции.

// Форматирование цены: 19990 -> "19 990 руб."
function formatPrice(price) {
  return `${price.toLocaleString('ru-RU')} руб.`;
}

// Размер скидки в рублях
function calculateDiscount(price, discountPercent) {
  return price * discountPercent / 100;
}

// Итоговая цена со скидкой (число; форматируем строкой позже)
function calculateFinalPrice(price, discountPercent) {
  const discountValue = calculateDiscount(price, discountPercent);
  return Math.round(price - discountValue);
}

// Цена товара с учётом его скидки
function getProductFinalPrice(product) {
  return calculateFinalPrice(product.price, product.discountPercent);
}

// Статус товара по полю isAvailable
function getProductStatus(product) {
  if (product.isAvailable) {
    return 'В наличии';
  }
  return 'Нет в наличии';
}

// Краткое описание товара
function createProductSummary(product) {
  const finalPrice = getProductFinalPrice(product);
  const status = getProductStatus(product);
  return `${product.title}: ${formatPrice(finalPrice)} | Статус: ${status}`;
}

// Поиск товара по id: find возвращает товар или undefined, поэтому вызывающий код проверяет результат
function findProductById(products, id) {
  return products.find((product) => product.id === id);
}
