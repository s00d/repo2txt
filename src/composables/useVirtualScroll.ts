/**
 * Composable для логики виртуализации списков
 * Использует VueUse для универсальной виртуализации
 */

import { computed, type Ref, watch, shallowRef, nextTick } from 'vue';
import { useVirtualList } from '@vueuse/core';
import { FILE_TREE_ITEM_HEIGHT } from '../constants/ui';
import type { FileRow } from '../types/store';

export interface UseVirtualScrollOptions {
  itemHeight?: number;
  overscan?: number;
}

export function useVirtualScroll<T = FileRow>(
  list: () => T[],
  containerRef: Ref<HTMLElement | null>,
  options?: UseVirtualScrollOptions
) {
  const itemHeight = options?.itemHeight ?? FILE_TREE_ITEM_HEIGHT;
  const overscan = options?.overscan ?? 10;

  // Используем shallowRef для лучшей производительности с большими списками
  // shallowRef не делает глубокую реактивность, что быстрее для массивов
  const listRef = shallowRef(list());

  // Обновляем список при изменении исходного списка
  watch(
    () => list(),
    (newList) => {
      // Всегда обновляем список, чтобы VueUse правильно пересчитал виртуализацию
      listRef.value = newList;
    },
    { immediate: true, deep: false }
  );

  // Используем VueUse useVirtualList
  const virtualList = useVirtualList(listRef, {
    itemHeight,
    overscan,
  });

  // Синхронизируем наш containerRef с ref из VueUse
  watch(
    () => virtualList.containerProps.ref?.value,
    (element) => {
      if (element && containerRef) {
        containerRef.value = element;
      }
    },
    { immediate: true }
  );

  // Принудительно обновляем виртуализацию при изменении размера списка
  watch(
    () => listRef.value.length,
    async (newLength, oldLength) => {
      // Если размер списка изменился, принудительно обновляем виртуализацию
      if (newLength !== oldLength && oldLength !== undefined) {
        await nextTick();
        // Используем двойной requestAnimationFrame для гарантированного обновления
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (virtualList.containerProps.ref?.value) {
              const container = virtualList.containerProps.ref.value;
              // Принудительно триггерим пересчет через изменение scrollTop
              const scrollTop = container.scrollTop;
              // Небольшое изменение заставит браузер пересчитать layout
              container.scrollTop = scrollTop;
              // Также можно попробовать вызвать scroll event вручную
              container.dispatchEvent(new Event('scroll', { bubbles: true }));
            }
          });
        });
      }
    }
  );

  const scrollToIndex = (index: number) => {
    virtualList.scrollTo(index);
  };

  return {
    ...virtualList,
    scrollToIndex,
    visibleItems: virtualList.list,
    totalHeight: computed(() => listRef.value.length * itemHeight),
    startOffset: computed(() => (virtualList.list.value[0]?.index ?? 0) * itemHeight),
  };
}
