// order.js — страница order.html: список товаров для заявки, состав корзины в заявке.
// Саму проверку полей и отправку выполняет validation.js.

const orderFormElement = document.querySelector('[data-use-cart]');

if (orderFormElement) {
  const productSelect = orderFormElement.querySelector('[name="product"]');
  const summaryElement = document.querySelector('[data-order-summary]');
  const summaryList = document.querySelector('[data-order-summary-list]');
  const summaryTotal = document.querySelector('[data-order-summary-total]');
  const productHint = document.querySelector('[data-product-hint]');

  // Список товаров формируется из массива products (ничего не вписано вручную)
  function populateProductSelect() {
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = '-- Выберите товар из каталога --';
    productSelect.append(placeholder);

    products.forEach((product) => {
      const option = document.createElement('option');
      option.value = String(product.id);
      option.textContent = `${product.title} — ${formatPrice(getProductFinalPrice(product))}`;
      if (!product.isAvailable) {
        option.disabled = true;
        option.textContent += ' (нет в наличии)';
      }
      productSelect.append(option);
    });
  }

  // Если в корзине есть товары, они попадают в заявку, а выбор товара необязателен
  function renderOrderSummary() {
    const lines = getCartDetails();
    const hasCart = lines.length > 0;

    if (summaryElement) {
      summaryElement.hidden = !hasCart;
    }
    if (productHint) {
      productHint.textContent = hasCart
        ? 'В заявку войдут товары из корзины. Выбирать товар здесь не обязательно.'
        : 'Корзина пуста — выберите товар, который хотите заказать.';
    }
    if (!summaryList) {
      return;
    }
    summaryList.textContent = '';
    lines.forEach((line) => {
      const item = document.createElement('li');
      item.textContent = `${line.product.title} × ${line.quantity} — ${formatPrice(line.lineTotal)}`;
      summaryList.append(item);
    });
    if (summaryTotal) {
      const totals = calculateCartTotals();
      summaryTotal.textContent = totals.promoDiscount > 0
        ? `Итого: ${formatPrice(totals.total)} (скидка по промокоду: −${formatPrice(totals.promoDiscount)})`
        : `Итого: ${formatPrice(totals.total)}`;
    }
  }

  populateProductSelect();

  // order.html?product=3 — товар выбран заранее (допускаются только существующие id)
  const preselectedId = new URLSearchParams(window.location.search).get('product');
  if (preselectedId !== null && /^\d+$/.test(preselectedId)) {
    const preselected = findProductById(products, Number(preselectedId));
    if (preselected && preselected.isAvailable) {
      productSelect.value = String(preselected.id);
    }
  }

  renderOrderSummary();

  // После успешной отправки validation.js очищает корзину и сообщает об этом событием
  orderFormElement.addEventListener('order:submitted', renderOrderSummary);
  window.addEventListener('storage', renderOrderSummary);
}
