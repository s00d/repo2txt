/**
 * Утилиты для работы с DOM
 */

/**
 * Экранирует HTML символы для безопасного отображения
 * @param text - текст для экранирования
 * @returns экранированный HTML
 */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Экранирует HTML используя DOM API (более безопасный способ)
 * @param text - текст для экранирования
 * @returns экранированный HTML
 */
export function escapeHtmlSafe(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
