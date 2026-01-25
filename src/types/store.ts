/**
 * Типы для store
 * Типы, используемые в Pinia store
 */

import type { FileNode } from './api';

/**
 * Упрощенный узел с глубиной (для обратной совместимости)
 */
export interface FlattenedNode extends FileNode {
  depth: number;
}

/**
 * Строка файла для виртуального скроллера
 */
export interface FileRow extends FileNode {
  depth: number;
}
