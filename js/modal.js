// modal.js — модальные окна на нативном <dialog>:
// открытие/закрытие, блокировка прокрутки фона, закрытие по клику на фон,
// окно быстрого просмотра товара и окно обратной связи.

// ==========================================
// Открытие и закрытие
// ==========================================
function openDialog(dialog, opener) {
  if (!dialog || dialog.open) {
    return;
  }
  dialog.openerElement = opener || document.activeElement;
  if (typeof dialog.showModal === 'function') {
    dialog.showModal();
  } else {
    dialog.setAttribute('open', '');
  }
  document.body.classList.add('no-scroll');
}

function closeDialog(dialog) {
  if (!dialog || !dialog.open) {
    return;
  }
  if (typeof dialog.close === 'function') {
    dialog.close();
  } else {
    dialog.removeAttribute('open');
  }
}

// Событие close срабатывает и при закрытии клавишей Escape — единое место для очистки
function handleDialogClosed(dialog) {
  if (!document.querySelector('dialog[open]')) {
    document.body.classList.remove('no-scroll');
  }
  if (dialog.openerElement && typeof dialog.openerElement.focus === 'function') {
    dialog.openerElement.focus();
  }
  const message = dialog.querySelector('.form-message');
  if (message) {
    message.textContent = '';
    message.classList.remove('form-message--error', 'form-message--success');
  }
}

// Клик вне прямоугольника окна = клик по затемнённому фону (backdrop)
function isClickOutsideDialog(event, dialog) {
  const rect = dialog.getBoundingClientRect();
  return event.clientX < rect.left || event.clientX > rect.right
    || event.clientY < rect.top || event.clientY > rect.bottom;
}

document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.addEventListener('close', () => handleDialogClosed(dialog));
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog && isClickOutsideDialog(event, dialog)) {
      closeDialog(dialog);
    }
  });
  // Крестик и другие кнопки с data-close-dialog
  dialog.addEventListener('click', (event) => {
    if (event.target.closest('[data-close-dialog]')) {
      closeDialog(dialog);
    }
  });
  // После успешной отправки формы окно закрывается с небольшой задержкой
  dialog.addEventListener('order:submitted', () => {
    window.setTimeout(() => closeDialog(dialog), 1800);
  });
});

// Кнопки с data-open-dialog="id окна"
document.querySelectorAll('[data-open-dialog]').forEach((button) => {
  button.addEventListener('click', () => {
    openDialog(document.getElementById(button.dataset.openDialog), button);
  });
});

// ==========================================
// Окно быстрого просмотра товара
// ==========================================
function openProductModal(product) {
  const dialog = document.getElementById('product-dialog');
  if (!dialog) {
    return;
  }
  const body = dialog.querySelector('[data-product-dialog-body]');
  const title = dialog.querySelector('#product-dialog-title');
  title.textContent = product.title;
  body.textContent = '';

  const image = document.createElement('img');
  image.classList.add('product-dialog__image');
  image.src = product.image;
  image.alt = product.title;

  const info = document.createElement('div');
  info.classList.add('product-dialog__info');

  const meta = document.createElement('p');
  meta.classList.add('product-card__meta');
  meta.textContent = `${categoryLabels[product.category]} · ★ ${product.rating.toFixed(1)} · ${getProductStatus(product)}`;

  const description = document.createElement('p');
  description.textContent = product.description;

  const actions = document.createElement('div');
  actions.classList.add('product-card__actions');

  const addButton = document.createElement('button');
  addButton.type = 'button';
  addButton.classList.add('button', 'button--primary');
  addButton.dataset.action = 'add-to-cart';
  addButton.dataset.productId = String(product.id);
  addButton.textContent = product.isAvailable ? 'В корзину' : 'Недоступно';
  addButton.disabled = !product.isAvailable;
  addButton.addEventListener('click', () => {
    const result = addToCart(product.id);
    showToast(result.message, result.ok ? 'success' : 'error');
  });

  const pageLink = document.createElement('a');
  pageLink.classList.add('button', 'button--secondary');
  pageLink.href = `product.html?id=${product.id}`;
  pageLink.textContent = 'Страница товара';

  actions.append(addButton, pageLink);
  info.append(meta, createPriceBlock(product), description, actions);
  body.append(image, info, createSpecsTable(product));

  openDialog(dialog);
}
