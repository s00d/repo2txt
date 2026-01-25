/**
 * Composable для логики поиска файлов
 */

import { ref } from 'vue';
import { useRepoStore } from '../stores/repo';
import { useDebounceFn } from '@vueuse/core';
import { SEARCH_DEBOUNCE_DELAY } from '../constants/limits';

export function useSearch() {
  const store = useRepoStore();
  const searchQuery = ref('');

  // Используем VueUse debounce composable
  // useDebounceFn возвращает функцию напрямую, которая автоматически очищается при unmount
  const debouncedSearch = useDebounceFn(
    (query: string) => {
      store.searchNodes(query);
    },
    SEARCH_DEBOUNCE_DELAY
  );

  const handleSearch = () => {
    debouncedSearch(searchQuery.value);
  };

  const clearSearch = () => {
    searchQuery.value = '';
    store.searchNodes('');
  };

  return {
    searchQuery,
    handleSearch,
    clearSearch,
  };
}
