/**
 * Утилиты для обработки и форматирования ошибок
 */

/**
 * Извлекает сообщение об ошибке из различных типов ошибок
 * @param error - ошибка любого типа
 * @returns строковое сообщение об ошибке
 */
export function getErrorMessage(error: unknown): string {
  if (typeof error === 'string') {
    return error;
  }
  
  if (error instanceof Error) {
    return error.message;
  }
  
  if (error && typeof error === 'object' && 'message' in error) {
    return String(error.message);
  }
  
  return 'Unknown error occurred';
}

/**
 * Форматирует ошибку для отображения пользователю
 * @param error - ошибка любого типа
 * @returns отформатированное сообщение
 */
export function formatError(error: unknown): string {
  const message = getErrorMessage(error);
  
  // Можно добавить дополнительное форматирование здесь
  // Например, добавление префиксов для разных типов ошибок
  
  return message;
}

/**
 * Логирует ошибку в консоль с дополнительным контекстом
 * @param error - ошибка
 * @param context - контекст, где произошла ошибка
 */
export function logError(error: unknown, context?: string): void {
  const message = getErrorMessage(error);
  const prefix = context ? `[${context}]` : '';
  console.error(`${prefix} ${message}`, error);
}
