/**
 * Composable для логики генерации markdown
 */

import { ref, onMounted, onUnmounted } from 'vue';
import { listen } from '@tauri-apps/api/event';
import { useRepoStore } from '../stores/repo';
import { commands } from '../api/commands';
import type { ProgressEvent } from '../types/api';
import type { GenerationProgressEventPayload } from '../types/events';
import { getErrorMessage } from '../utils/errors';

export function useGeneration() {
  const store = useRepoStore();
  const isGenerating = ref(false);
  const progress = ref<ProgressEvent | null>(null);
  const modalOpen = ref(false);
  const modalContent = ref<{
    success: boolean;
    message: string;
    path?: string;
    content?: string;
    isTruncated?: boolean;
  } | null>(null);

  let unlistenProgress: (() => void) | null = null;

  onMounted(async () => {
    unlistenProgress = await listen<GenerationProgressEventPayload>('generation-progress', (event) => {
      progress.value = {
        current: event.payload.current,
        total: event.payload.total,
        stage: event.payload.stage,
      };
    });
  });

  onUnmounted(() => {
    if (unlistenProgress) {
      unlistenProgress();
      unlistenProgress = null;
    }
  });

  const handleGenerate = async () => {
    isGenerating.value = true;
    progress.value = null;
    modalOpen.value = false;

    try {
      const outputPath = store.config.output_filename || 'output.md';
      const result = await store.generateMarkdown(outputPath);

      // Если контент обрезан, получаем полный контент из кэша
      let fullContent = result.preview_content;
      if (result.is_truncated) {
        try {
          fullContent = await commands.getFullGeneratedContent();
        } catch (error) {
          console.warn('Failed to get full content from cache:', error);
          // Используем обрезанный контент как fallback
        }
      }

      modalContent.value = {
        success: true,
        message: `Markdown successfully saved!`,
        path: outputPath,
        content: fullContent,
        isTruncated: false, // Теперь всегда показываем полный контент
      };
      modalOpen.value = true;
    } catch (error) {
      const msg = getErrorMessage(error);
      
      modalContent.value = {
        success: false,
        message: msg,
      };
      modalOpen.value = true;
    } finally {
      isGenerating.value = false;
      progress.value = null;
    }
  };

  return {
    isGenerating,
    progress,
    modalOpen,
    modalContent,
    handleGenerate,
  };
}
