<template>
  <div 
    class="h-full flex flex-col bg-white dark:bg-slate-900"
    tabindex="0"
    @keydown="handleKeyDown"
    ref="treeContainer"
  >
    <!-- Лоадер -->
    <div v-if="store.isLoading" class="flex items-center justify-center h-full">
      <div class="flex flex-col items-center">
        <Loader2 :size="24" class="animate-spin text-blue-600 mb-2" />
        <p class="text-gray-500 dark:text-gray-400 text-xs">Scanning...</p>
      </div>
    </div>

    <!-- Пустое состояние -->
    <div v-else-if="visibleRows.length === 0" class="flex items-center justify-center h-full text-gray-400 dark:text-gray-500 text-sm">
      <div class="text-center">
        <p>{{ store.searchQuery ? 'No results found' : 'No files found' }}</p>
        <p class="text-xs mt-2">Total nodes: {{ store.nodes.length }}</p>
        <p class="text-xs">Visible rows: {{ visibleRows.length }}</p>
      </div>
    </div>

    <!-- СПИСОК ФАЙЛОВ -->
    <div 
      v-else 
      class="flex-1 min-h-0 w-full custom-scrollbar overflow-auto"
    >
      <template v-for="row in visibleRows" :key="row.id">
        <div data-file-row>
          <FileRow
            :row="row"
            :focused="store.focusedNodeId === row.id"
            :search-query="store.searchQuery"
            @select="handleSelect"
            @expand="handleExpand"
            @file-click="handleFileClick"
          />
        </div>
        <!-- Показываем сообщение для пустых папок -->
        <div
          v-if="row.is_directory && row.expanded && getChildrenCount(row.id) === 0"
          class="text-gray-400 dark:text-gray-500 text-xs italic px-4 py-2"
          :style="{ paddingLeft: `${(row.depth + 1) * 20 + 12}px` }"
        >
          No files
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRepoStore } from '../stores/repo';
import type { FileRow as FileRowType } from '../types/store';
import { useKeyboardNavigation } from '../composables/useKeyboardNavigation';
import FileRow from './FileRow.vue';
import { Loader2 } from 'lucide-vue-next';

const store = useRepoStore();
const treeContainer = ref<HTMLElement | null>(null);

const visibleRows = computed(() => store.visibleRows);

const handleSelect = (node: FileRowType) => {
  store.toggleSelection(node.id);
};

const handleExpand = (node: FileRowType) => {
  store.toggleExpanded(node.id);
};

const handleFileClick = (node: FileRowType) => {
  store.selectedFilePath = node.id;
};

// Используем composable для клавиатурной навигации
const scrollToIndex = (index: number) => {
  // Простая прокрутка к элементу по индексу
  const container = treeContainer.value?.querySelector('.overflow-auto') as HTMLElement;
  if (container) {
    const items = container.querySelectorAll('[data-file-row]');
    if (items[index]) {
      items[index].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }
};

const { handleKeyDown } = useKeyboardNavigation(
  () => visibleRows.value,
  scrollToIndex,
  handleExpand,
  handleSelect,
  handleFileClick
);

onMounted(() => {
  // Устанавливаем фокус на контейнер для клавиатурной навигации
  if (treeContainer.value) {
    treeContainer.value.focus();
  }
});

const getChildrenCount = (nodeId: string): number => {
  return store.nodes.filter(n => n.parent_id === nodeId).length;
};
</script>

<style scoped>
/* Стили для скроллбара, чтобы он выглядел нативно, но компактно */
/* Стили скроллбара наследуются из глобальных стилей */
</style>
