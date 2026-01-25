/**
 * UI константы для компонентов дерева файлов
 * Все размеры элементов должны быть определены здесь для единообразия
 * 
 * ВАЖНО: Эти значения должны соответствовать CSS переменным в style.css:
 * - --file-tree-item-height
 * - --file-tree-overscan
 */

/**
 * Высота одного элемента в дереве файлов (в пикселях)
 * Должно соответствовать CSS переменной --file-tree-item-height в style.css
 * и высоте элементов в FileRow.vue
 */
export const FILE_TREE_ITEM_HEIGHT = 26;

/**
 * Количество элементов для рендера вне видимой области (overscan)
 * Используется для виртуализации списка
 * Должно соответствовать CSS переменной --file-tree-overscan в style.css
 */
export const FILE_TREE_OVERSCAN = 10;

/**
 * Получает высоту элемента дерева файлов из CSS переменной
 * Используется для синхронизации между CSS и JS
 */
export function getFileTreeItemHeight(): number {
  if (typeof window === 'undefined') {
    return FILE_TREE_ITEM_HEIGHT;
  }
  const root = document.documentElement;
  const height = getComputedStyle(root).getPropertyValue('--file-tree-item-height');
  if (height) {
    const parsed = parseInt(height.replace('px', ''), 10);
    if (!isNaN(parsed)) {
      return parsed;
    }
  }
  return FILE_TREE_ITEM_HEIGHT;
}
