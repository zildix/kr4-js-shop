// validation.js — базовая клиентская валидация форм заявки.
// Ошибки выводятся на страницу (textContent), alert() не используется.
// Файл подключён на нескольких страницах, поэтому формы ищем безопасно.

// ------------------------------------------
// Вспомогательные функции для телефона
// ------------------------------------------

// Все цифры номера. Ведущая 8 заменяется на 7; если номер начат с другой цифры, добавляется 7.
function getPhoneDigits(value) {
  const digits = value.replace(/\D/g, '');
  if (digits === '') {
    return '';
  }
  if (digits.startsWith('8')) {
    return `7${digits.slice(1)}`;
  }
  if (digits.startsWith('7')) {
    return digits;
  }
  return `7${digits}`;
}

// Телефон корректен, если после нормализации ровно 11 цифр и номер начинается с 7
function isPhoneValid(value) {
  const digits = getPhoneDigits(value);
  return digits.length === 11 && digits.startsWith('7');
}

// Маска только меняет вид поля: +7 (999) 123-45-67. Лишние цифры остаются видимыми
function formatPhone(value) {
  const digits = getPhoneDigits(value);
  if (digits === '') {
    return '';
  }
  const visible = digits.slice(0, 11);
  const extra = digits.slice(11);
  const part = visible.slice(1);
  return '+7'
    + (part ? ` (${part.slice(0, 3)}` : '')
    + (part.length >= 3 ? ')' : '')
    + (part.length > 3 ? ` ${part.slice(3, 6)}` : '')
    + (part.length > 6 ? `-${part.slice(6, 8)}` : '')
    + (part.length > 8 ? `-${part.slice(8, 10)}` : '')
    + (extra ? ` [лишние цифры: ${extra}]` : '');
}

// Позиция курсора сразу после n-й цифры отформатированной строки
function getCaretAfterDigits(text, digitsCount) {
  if (digitsCount <= 0) {
    return 0;
  }
  let seen = 0;
  for (let index = 0; index < text.length; index += 1) {
    if (/\d/.test(text[index])) {
      seen += 1;
      if (seen === digitsCount) {
        return index + 1;
      }
    }
  }
  return text.length;
}

// Маска телефона с сохранением позиции курсора при редактировании в середине
function attachPhoneMask(phoneInput, onChange) {
  phoneInput.addEventListener('keydown', (event) => {
    // Backspace не должен «застревать» на символах маски: перешагиваем через них
    if (event.key !== 'Backspace' || phoneInput.selectionStart !== phoneInput.selectionEnd) {
      return;
    }
    let position = phoneInput.selectionStart;
    while (position > 0 && !/\d/.test(phoneInput.value[position - 1])) {
      position -= 1;
    }
    phoneInput.setSelectionRange(position, position);
  });

  phoneInput.addEventListener('input', () => {
    const rawValue = phoneInput.value;
    const caret = phoneInput.selectionStart;
    const atEnd = caret === rawValue.length;
    const rawDigitsLeft = rawValue.slice(0, caret).replace(/\D/g, '').length;
    // Нормализация может добавить ведущую 7 — учитываем её сдвиг
    const shift = getPhoneDigits(rawValue).length - rawValue.replace(/\D/g, '').length;
    const digitsLeft = rawDigitsLeft + (rawDigitsLeft > 0 ? Math.max(shift, 0) : 0);

    phoneInput.value = formatPhone(rawValue);
    const newCaret = atEnd
      ? phoneInput.value.length
      : getCaretAfterDigits(phoneInput.value, digitsLeft);
    phoneInput.setSelectionRange(newCaret, newCaret);
    onChange();
  });
}

// ------------------------------------------
// Инициализация одной формы
// ------------------------------------------
function initOrderForm(form) {
  const nameInput = form.querySelector('[name="name"]');
  const emailInput = form.querySelector('[name="email"]');
  const phoneInput = form.querySelector('[name="phone"]');
  const productSelect = form.querySelector('[name="product"]');
  const agreementInput = form.querySelector('[name="agreement"]');
  const formMessage = form.querySelector('.form-message');

  // Ошибка лежит рядом с полем: <p id="<id поля>-error">
  function getErrorElement(input) {
    return form.querySelector(`#${input.id}-error`);
  }

  function showError(input, message) {
    const errorElement = getErrorElement(input);
    if (errorElement) {
      errorElement.textContent = message;
      input.setAttribute('aria-describedby', errorElement.id);
    }
    input.setAttribute('aria-invalid', 'true');
  }

  function clearError(input) {
    const errorElement = getErrorElement(input);
    if (errorElement) {
      errorElement.textContent = '';
    }
    input.removeAttribute('aria-invalid');
  }

  function validateName() {
    const value = nameInput.value.trim();
    if (value.length < 2) {
      showError(nameInput, 'Введите имя не короче 2 символов.');
      return false;
    }
    if (!/^[A-Za-zА-Яа-яЁё\s'-]+$/.test(value)) {
      showError(nameInput, 'Имя может содержать только буквы, пробел и дефис.');
      return false;
    }
    clearError(nameInput);
    return true;
  }

  function validateEmail() {
    const value = emailInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (value === '') {
      showError(emailInput, 'Введите e-mail.');
      return false;
    }
    if (!emailPattern.test(value)) {
      showError(emailInput, 'Введите корректный e-mail, например name@example.ru.');
      return false;
    }
    clearError(emailInput);
    return true;
  }

  function validatePhone() {
    const value = phoneInput.value.trim();
    if (value === '') {
      showError(phoneInput, 'Введите номер телефона.');
      return false;
    }
    if (!isPhoneValid(value)) {
      showError(phoneInput, 'Введите номер полностью: +7 (900) 000-00-00.');
      return false;
    }
    clearError(phoneInput);
    return true;
  }

  function validateProduct() {
    // Если в корзине есть товары, они войдут в заявку — выбор товара не нужен
    const cartHasItems = typeof getCartCount === 'function' && getCartCount() > 0;
    if (!productSelect || cartHasItems) {
      return true;
    }
    if (productSelect.value === '') {
      showError(productSelect, 'Выберите товар из списка.');
      return false;
    }
    clearError(productSelect);
    return true;
  }

  function validateAgreement() {
    if (!agreementInput) {
      return true;
    }
    if (!agreementInput.checked) {
      showError(agreementInput, 'Необходимо согласие на обработку персональных данных.');
      return false;
    }
    clearError(agreementInput);
    return true;
  }

  function setMessage(text, type) {
    if (!formMessage) {
      return;
    }
    formMessage.textContent = text;
    formMessage.classList.remove('form-message--error', 'form-message--success');
    if (type) {
      formMessage.classList.add(`form-message--${type}`);
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (form.hasAttribute('aria-busy')) {
      return; // заявка уже отправляется
    }

    const checks = [
      [productSelect, validateProduct],
      [nameInput, validateName],
      [emailInput, validateEmail],
      [phoneInput, validatePhone],
      [agreementInput, validateAgreement]
    ].filter(([input]) => input);

    // Проверяем все поля, чтобы показать все ошибки сразу
    const results = checks.map(([input, validate]) => [input, validate()]);
    const firstInvalid = results.find(([, isValid]) => !isValid);

    if (firstInvalid) {
      setMessage('Проверьте поля формы: есть ошибки.', 'error');
      firstInvalid[0].focus();
      return;
    }

    submitRequest();
  });

  // Имитация отправки: данные никуда не уходят, пользователь видит состояния формы
  function submitRequest() {
    const submitButton = form.querySelector('[type="submit"]');
    const userName = nameInput ? nameInput.value.trim() : '';
    const selectedId = productSelect && productSelect.value !== '' ? Number(productSelect.value) : null;
    const usesCart = form.hasAttribute('data-use-cart') && typeof getCartCount === 'function' && getCartCount() > 0;
    const totals = usesCart ? calculateCartTotals() : null;
    const chosenProduct = selectedId ? findProductById(products, selectedId) : null;

    submitButton.disabled = true;
    form.setAttribute('aria-busy', 'true');
    setMessage('Отправляем заявку…', '');

    window.setTimeout(() => {
      const requestNumber = Math.floor(100000 + Math.random() * 900000);
      let details = 'Менеджер свяжется с вами';
      if (totals) {
        details = `Товаров: ${totals.count}, сумма: ${formatPrice(totals.total)}`;
      } else if (chosenProduct) {
        details = `Товар: ${chosenProduct.title}`;
      }
      // Имя пользователя попадает на страницу только через textContent
      setMessage(`${userName}, заявка № ${requestNumber} принята. ${details} (учебная имитация: данные не отправлялись).`, 'success');

      if (usesCart) {
        clearCart();
      }
      form.reset();
      submitButton.disabled = false;
      form.removeAttribute('aria-busy');
      form.dispatchEvent(new CustomEvent('order:submitted', { bubbles: true, detail: { requestNumber } }));
    }, 900);
  }

  // Проверяем поле при уходе из него; если ошибка уже показана — перепроверяем при вводе,
  // чтобы она исчезла сразу после исправления (и не мигала на первом символе)
  function watchField(input, validate, eventName = 'input') {
    input.addEventListener('blur', validate);
    input.addEventListener(eventName, () => {
      if (input.hasAttribute('aria-invalid')) {
        validate();
      }
    });
  }

  if (nameInput) watchField(nameInput, validateName);
  if (emailInput) watchField(emailInput, validateEmail);
  if (productSelect) watchField(productSelect, validateProduct, 'change');
  if (agreementInput) watchField(agreementInput, validateAgreement, 'change');
  if (phoneInput) {
    attachPhoneMask(phoneInput, () => {
      if (phoneInput.hasAttribute('aria-invalid')) {
        validatePhone();
      }
    });
    phoneInput.addEventListener('blur', () => {
      if (phoneInput.value.trim() !== '') {
        validatePhone();
      }
    });
  }
}

document.querySelectorAll('.order-form').forEach(initOrderForm);
