// favorites.js — избранные товары (массив id), сохраняется в localStorage.

const FAVORITES_KEY = 'favorites';

// Восстановление с проверкой структуры: только существующие id без повторов
function loadFavorites() {
  const saved = loadFromStorage(FAVORITES_KEY, []);
  if (!Array.isArray(saved)) {
    return [];
  }
  const validIds = saved.filter((id) => Number.isInteger(id) && findProductById(products, id));
  return [...new Set(validIds)];
}

let favoriteIds = loadFavorites();

function isFavorite(productId) {
  return favoriteIds.includes(productId);
}

// Добавляет или убирает товар; возвращает true, если товар теперь в избранном
function toggleFavorite(productId) {
  if (isFavorite(productId)) {
    favoriteIds = favoriteIds.filter((id) => id !== productId);
  } else {
    favoriteIds = [...favoriteIds, productId];
  }
  saveToStorage(FAVORITES_KEY, favoriteIds);
  return isFavorite(productId);
}

// Состояние кнопки-сердечка: aria-pressed + текст для скринридеров
function syncFavoriteButton(button, productId) {
  const active = isFavorite(productId);
  button.setAttribute('aria-pressed', String(active));
  button.classList.toggle('favorite-button--active', active);
  button.setAttribute('aria-label', active ? 'Убрать из избранного' : 'Добавить в избранное');
}
