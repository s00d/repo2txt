<template>
  <button
    :class="[
      'inline-flex items-center gap-2 transition-all',
      copied ? 'text-green-600 dark:text-green-400' : '',
      buttonClass
    ]"
    :title="copied ? successTitle : title"
    :disabled="disabled || isCopying"
    @click="handleCopy"
  >
    <Check v-if="copied" :size="iconSize" class="animate-in" />
    <Loader2 v-else-if="isCopying" :size="iconSize" class="animate-spin" />
    <Copy v-else :size="iconSize" />
    <span v-if="showLabel && !copied && !isCopying">{{ label }}</span>
    <span v-else-if="showLabel && copied">{{ successLabel }}</span>
  </button>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { writeText } from '@tauri-apps/plugin-clipboard-manager';
import { Copy, Check, Loader2 } from 'lucide-vue-next';
import { useTimeoutFn } from '@vueuse/core';
import {
  isPermissionGranted,
  requestPermission,
  sendNotification,
} from '@tauri-apps/plugin-notification';

interface Props {
  /** Текст для копирования */
  text: string;
  /** Текст кнопки */
  label?: string;
  /** Текст при успешном копировании */
  successLabel?: string;
  /** Заголовок уведомления при успехе */
  notificationTitle?: string;
  /** Текст уведомления при успехе */
  notificationBody?: string;
  /** Показывать ли текст кнопки */
  showLabel?: boolean;
  /** Размер иконки */
  iconSize?: number;
  /** Дополнительные CSS классы для кнопки */
  buttonClass?: string;
  /** Заголовок tooltip */
  title?: string;
  /** Заголовок tooltip при успехе */
  successTitle?: string;
  /** Задержка перед сбросом состояния (мс) */
  resetDelay?: number;
  /** Отключена ли кнопка */
  disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  label: 'Copy',
  successLabel: 'Copied!',
  notificationTitle: 'Copied to clipboard',
  notificationBody: 'Content has been copied to clipboard',
  showLabel: false,
  iconSize: 14,
  buttonClass: '',
  title: 'Copy to clipboard',
  successTitle: 'Copied!',
  resetDelay: 2000,
  disabled: false,
});

const copied = ref(false);
const isCopying = ref(false);

// Используем useTimeoutFn для автоматической очистки
const { start: startResetTimer, stop: stopResetTimer } = useTimeoutFn(
  () => {
    copied.value = false;
  },
  props.resetDelay,
  { immediate: false }
);

const checkAndRequestPermission = async (): Promise<boolean> => {
  let permissionGranted = await isPermissionGranted();
  
  if (!permissionGranted) {
    const permission = await requestPermission();
    permissionGranted = permission === 'granted';
  }
  
  return permissionGranted;
};

const showNotification = async (title: string, body: string) => {
  try {
    const permissionGranted = await checkAndRequestPermission();
    if (permissionGranted) {
      await sendNotification({
        title,
        body,
      });
    }
  } catch (error) {
    console.warn('Failed to show notification:', error);
    // Не блокируем выполнение, если уведомление не удалось показать
  }
};

const handleCopy = async (event?: Event) => {
  if (event) {
    event.stopPropagation();
  }
  
  if (!props.text || props.disabled || isCopying.value) {
    return;
  }

  isCopying.value = true;
  
  try {
    await writeText(props.text);
    copied.value = true;
    
    // Показываем уведомление
    await showNotification(props.notificationTitle, props.notificationBody);
    
    // Сбрасываем состояние через указанное время
    stopResetTimer(); // Останавливаем предыдущий таймер, если есть
    startResetTimer(); // Запускаем новый таймер
  } catch (error) {
    console.error('Failed to copy:', error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    // Показываем уведомление об ошибке
    await showNotification('Copy failed', errorMessage);
  } finally {
    isCopying.value = false;
  }
};
</script>

<style scoped>
.animate-in {
  animation: fadeIn 0.2s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
