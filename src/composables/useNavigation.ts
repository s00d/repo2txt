/**
 * Composable для логики навигации по файловой системе
 */

import { ref } from 'vue';
import { useRepoStore } from '../stores/repo';
import { commands } from '../api/commands';
import { logError } from '../utils/errors';

export function useNavigation() {
  const store = useRepoStore();
  const isNavigating = ref(false);

  const handleOpenDirectory = async () => {
    await store.openDirectory();
  };

  const handleNavigateUp = async () => {
    isNavigating.value = true;
    try {
      await store.navigateToParent();
    } finally {
      isNavigating.value = false;
    }
  };

  const handleRefresh = async () => {
    if (store.rootPath) {
      await store.openDirectory(store.rootPath);
    }
  };

  const openCurrentFolder = async () => {
    if (store.rootPath) {
      try {
        await commands.revealInExplorer(store.rootPath);
      } catch (error) {
        logError(error, 'Reveal folder');
      }
    }
  };

  return {
    isNavigating,
    handleOpenDirectory,
    handleNavigateUp,
    handleRefresh,
    openCurrentFolder,
  };
}
