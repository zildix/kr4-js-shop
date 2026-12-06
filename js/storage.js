// storage.js — безопасная работа с localStorage.
// localStorage хранит только строки, поэтому используем JSON.stringify / JSON.parse.
// Любое обращение обёрнуто в try/catch: хранилище может быть недоступно,
// а сохранённая строка — повреждена (тогда возвращаем значение по умолчанию).

const STORAGE_PREFIX = 'kr4-shop:';

function loadFromStorage(key, fallback) {
  try {
    const text = localStorage.getItem(STORAGE_PREFIX + key);
    if (text === null) {
      return fallback;
    }
    return JSON.parse(text);
  } catch (error) {
    console.warn(`Не удалось прочитать "${key}" из localStorage:`, error.message);
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`Не удалось сохранить "${key}" в localStorage:`, error.message);
    return false;
  }
}

function removeFromStorage(key) {
  try {
    localStorage.removeItem(STORAGE_PREFIX + key);
  } catch (error) {
    console.warn(`Не удалось удалить "${key}" из localStorage:`, error.message);
  }
}
