/**
 * Composable для клавиатурной навигации по дереву файлов
 */

import { watch } from 'vue';
import { useRepoStore } from '../stores/repo';
import type { FileRow } from '../types/store';

export function useKeyboardNavigation(
  visibleRows: () => FileRow[],
  scrollToIndex: (index: number) => void,
  onExpand: (node: FileRow) => void,
  onSelect: (node: FileRow) => void,
  onFileClick: (node: FileRow) => void
) {
  const store = useRepoStore();

  const handleKeyDown = (event: KeyboardEvent) => {
    // Игнорируем, если фокус на input или textarea
    const target = event.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
      return;
    }

    const rows = visibleRows();
    if (rows.length === 0) return;

    const currentFocusedIndex = store.focusedNodeId 
      ? rows.findIndex(r => r.id === store.focusedNodeId)
      : -1;

    let newIndex = currentFocusedIndex;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        newIndex = currentFocusedIndex < 0 ? 0 : Math.min(currentFocusedIndex + 1, rows.length - 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        newIndex = currentFocusedIndex <= 0 ? 0 : currentFocusedIndex - 1;
        break;
      case 'ArrowRight':
        event.preventDefault();
        if (currentFocusedIndex >= 0) {
          const node = rows[currentFocusedIndex];
          if (node.is_directory && !node.expanded) {
            onExpand(node);
          }
        }
        return;
      case 'ArrowLeft':
        event.preventDefault();
        if (currentFocusedIndex >= 0) {
          const node = rows[currentFocusedIndex];
          if (node.is_directory && node.expanded) {
            onExpand(node);
          }
        }
        return;
      case 'Enter':
        event.preventDefault();
        if (currentFocusedIndex >= 0) {
          const node = rows[currentFocusedIndex];
          if (node.is_directory) {
            onExpand(node);
          } else {
            onFileClick(node);
          }
        }
        return;
      case ' ':
        event.preventDefault();
        if (currentFocusedIndex >= 0) {
          const node = rows[currentFocusedIndex];
          onSelect(node);
        }
        return;
      default:
        return;
    }

    if (newIndex >= 0 && newIndex < rows.length) {
      store.focusedNodeId = rows[newIndex].id;
      scrollToIndex(newIndex);
    }
  };

  // Сбрасываем фокус при изменении директории
  watch(() => store.rootPath, () => {
    store.focusedNodeId = null;
  });

  return {
    handleKeyDown,
  };
}
