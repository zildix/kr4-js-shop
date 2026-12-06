// theme.js — тёмная тема. Подключается в <head> БЕЗ defer, чтобы тема применялась
// до отрисовки страницы (иначе при загрузке мелькает светлый фон).
// Выбор сохраняется в localStorage; если выбора нет — берётся системная настройка.

(function () {
  const THEME_STORAGE_KEY = 'kr4-shop:theme';

  function getSavedTheme() {
    try {
      const saved = JSON.parse(localStorage.getItem(THEME_STORAGE_KEY));
      return saved === 'dark' || saved === 'light' ? saved : null;
    } catch (error) {
      return null;
    }
  }

  function getPreferredTheme() {
    const saved = getSavedTheme();
    if (saved) {
      return saved;
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    document.querySelectorAll('[data-action="toggle-theme"]').forEach((button) => {
      const isDark = theme === 'dark';
      button.setAttribute('aria-pressed', String(isDark));
      const icon = button.querySelector('[data-theme-icon]');
      if (icon) {
        icon.textContent = isDark ? '☀' : '☾';
      }
      const label = button.querySelector('[data-theme-label]');
      if (label) {
        label.textContent = isDark ? 'Светлая тема' : 'Тёмная тема';
      }
    });
  }

  applyTheme(getPreferredTheme());

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(document.documentElement.dataset.theme);
    document.querySelectorAll('[data-action="toggle-theme"]').forEach((button) => {
      button.addEventListener('click', () => {
        const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme);
        try {
          localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(nextTheme));
        } catch (error) {
          console.warn('Не удалось сохранить тему:', error.message);
        }
      });
    });
  });
})();
