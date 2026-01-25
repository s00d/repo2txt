/**
 * Утилиты для форматирования данных
 */

/**
 * Форматирует размер файла в читаемый формат
 * @param bytes - размер в байтах
 * @param options - опции форматирования
 * @returns отформатированная строка (например, "1.5 MB")
 */
export function formatFileSize(bytes: number, options?: { precision?: number }): string {
  const precision = options?.precision ?? 1;
  
  if (bytes === 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(precision)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(precision)} MB`;
}

/**
 * Форматирует количество токенов в читаемый формат
 * @param tokens - количество токенов
 * @returns отформатированная строка (например, "1.5k")
 */
export function formatTokenCount(tokens: number): string {
  if (tokens < 1000) return `${tokens}`;
  return `${(tokens / 1000).toFixed(1)}k`;
}

/**
 * Форматирует размер файла в компактном формате (без пробелов)
 * @param bytes - размер в байтах
 * @returns отформатированная строка (например, "1.5MB")
 */
export function formatFileSizeCompact(bytes: number): string {
  if (bytes === 0) return '';
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}
