<template>
  <div class="flex flex-col h-screen bg-slate-50 dark:bg-slate-900">
    <Toolbar />
    <div class="flex flex-1 min-h-0 overflow-hidden bg-white dark:bg-slate-900">
      <div class="w-3/5 h-full min-h-0 border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        <FileTree />
      </div>
      <div class="w-2/5 h-full min-h-0 bg-white dark:bg-slate-900">
        <FilePreview />
      </div>
    </div>
    <StatsPanel />
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, watch } from 'vue';
import { listen } from '@tauri-apps/api/event';
import { useMediaQuery } from '@vueuse/core';
import { useRepoStore } from './stores/repo';
import type { DragDropEventPayload } from './types/events';
import Toolbar from './components/Toolbar.vue';
import FileTree from './components/FileTree.vue';
import FilePreview from './components/FilePreview.vue';
import StatsPanel from './components/StatsPanel.vue';

const store = useRepoStore();

// Используем VueUse для отслеживания системной темы
const isDarkMode = useMediaQuery('(prefers-color-scheme: dark)');

// Автоматически применяем тему при изменении системной темы (если theme === 'system')
watch([() => store.config.theme, isDarkMode], () => {
  if (store.config.theme === 'system') {
    store.applyTheme();
  }
});

let dragDropUnlisten: (() => void) | null = null;

onMounted(async () => {
  // Включаем прослушку событий
  await store.setupListeners();
  // Загружаем настройки перед открытием папки
  await store.loadSettings();
  
  // Автоматически загружаем текущую директорию при запуске
  await store.loadCurrentDirectory();
  
  // Слушаем событие перетаскивания файлов на окно
  try {
    dragDropUnlisten = await listen<DragDropEventPayload>('tauri://drag-drop', async (event) => {
      const paths = event.payload.paths;
      if (paths && paths.length > 0) {
        // Берем первый путь
        const path = paths[0];
        // Проверяем, что это директория (Tauri передает путь как строку)
        await store.openDirectory(path);
      }
    });
  } catch (error) {
    console.warn('Drag and drop not available:', error);
  }
});

onUnmounted(() => {
  // Очистка слушателя drag-drop
  if (dragDropUnlisten) {
    dragDropUnlisten();
  }
});
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: Inter, Avenir, Helvetica, Arial, sans-serif;
}
</style>
