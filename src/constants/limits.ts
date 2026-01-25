/**
 * Константы лимитов приложения
 * Магические числа должны быть определены здесь
 */

/**
 * Максимальный размер файла для подсветки синтаксиса (50 KB)
 * Файлы больше этого размера будут отображаться без подсветки
 */
export const MAX_HIGHLIGHT_FILE_SIZE = 50 * 1024; // 50 KB

/**
 * Максимальное количество строк для отображения номеров строк в CodePreview
 */
export const MAX_LINE_NUMBERS = 2000;

/**
 * Дефолтный лимит токенов (128k токенов)
 */
export const DEFAULT_TOKEN_LIMIT = 128000;

/**
 * Дефолтный максимальный размер файла (1 MB)
 */
export const DEFAULT_MAX_FILE_SIZE = 1024 * 1024;

/**
 * Задержка для debounce поиска (мс)
 */
export const SEARCH_DEBOUNCE_DELAY = 300;

/**
 * Минимальная высота контейнера для виртуализации (px)
 */
export const MIN_CONTAINER_HEIGHT = 100;

/**
 * Минимальное количество строк для включения виртуализации в CodePreview
 */
export const CODE_VIRTUALIZATION_THRESHOLD = 1000;

/**
 * Высота одной строки кода в CodePreview (px)
 */
export const CODE_LINE_HEIGHT = 20;
