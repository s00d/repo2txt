<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm transition-opacity"
    @click="handleCancel"
  >
    <!-- Main Container -->
    <div
      class="w-[850px] h-[600px] bg-white dark:bg-slate-950 shadow-2xl flex overflow-hidden ring-1 ring-slate-900/5"
      @click.stop
    >
      
      <!-- LEFT SIDEBAR (Navigation) -->
      <aside class="w-56 bg-slate-50 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col">
        <div class="p-6 pb-4">
          <h2 class="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <SettingsIcon :size="20" class="text-blue-600" />
            Settings
          </h2>
        </div>
        
        <nav class="flex-1 px-3 space-y-1 overflow-y-auto custom-scrollbar">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            @click="activeTabId = tab.id"
            class="w-full flex items-center gap-3 px-3 py-3 text-base font-medium transition-all duration-200"
            :class="activeTabId === tab.id 
              ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700' 
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'"
          >
            <component :is="tab.icon" :size="20" class="opacity-80" />
            {{ tab.label }}
          </button>
        </nav>

        <div class="p-4 border-t border-slate-200 dark:border-slate-800">
          <div class="text-[10px] text-slate-400 text-center">
            repo2txt v1.0
          </div>
        </div>
      </aside>

      <!-- RIGHT CONTENT (Scrollable) -->
      <main class="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-950">
        
        <!-- Header -->
        <header class="h-auto min-h-[64px] border-b border-slate-100 dark:border-slate-800 flex flex-col px-8 py-4 shrink-0">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-lg font-bold text-slate-900 dark:text-white">
                {{ activeTab?.label }}
              </h3>
              <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {{ activeTab?.description }}
              </p>
            </div>
            
            <div class="flex items-center gap-2">
              <button 
                @click="handleReset"
                class="text-sm text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 px-3 py-1.5 transition-colors flex items-center gap-1.5"
              >
                <RotateCcw :size="16" />
                Reset
              </button>
            </div>
          </div>
          
          <!-- Ошибки валидации -->
          <div v-if="validationErrors.length > 0" class="mt-3">
            <div class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 text-sm">
              <div class="font-semibold text-red-800 dark:text-red-300 mb-2">Validation Errors:</div>
              <ul class="list-disc list-inside text-red-600 dark:text-red-400 space-y-1">
                <li v-for="error in validationErrors" :key="error">{{ error }}</li>
              </ul>
            </div>
          </div>
          
          <!-- Предупреждения валидации -->
          <div v-if="validationWarnings.length > 0 && validationErrors.length === 0" class="mt-3">
            <div class="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-4 text-sm">
              <div class="font-semibold text-amber-800 dark:text-amber-300 mb-2">Warnings:</div>
              <ul class="list-disc list-inside text-amber-600 dark:text-amber-400 space-y-1">
                <li v-for="warning in validationWarnings" :key="warning">{{ warning }}</li>
              </ul>
            </div>
          </div>
        </header>

        <!-- Scrollable Body -->
        <div class="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div v-if="loadingSchema" class="flex items-center justify-center h-full">
            <Loader2 :size="32" class="animate-spin text-blue-500" />
          </div>

          <div v-else-if="activeSection" class="space-y-6 animate-fade-in">
            <!-- Специальный UI для выбора темы (если мы в разделе General) -->
            <div v-if="activeTabId === 'general'" class="bg-slate-50 dark:bg-slate-900/50 p-6 border border-slate-200 dark:border-slate-800">
              <div class="space-y-4">
                <label class="block text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Interface Theme
                </label>
                <div class="grid grid-cols-3 gap-3">
                  <button 
                    v-for="theme in (['light', 'dark', 'system'] as const)" 
                    :key="theme"
                    @click="previewTheme(theme)"
                    class="group relative flex items-center justify-center py-4 border transition-all duration-200"
                    :class="localConfig.theme === theme 
                      ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-500 text-blue-700 dark:text-blue-400 ring-1 ring-blue-500' 
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-blue-300 dark:hover:border-blue-700'"
                  >
                    <span class="capitalize text-base font-medium">{{ theme }}</span>
                    <div v-if="localConfig.theme === theme" class="absolute top-2 right-2">
                      <div class="w-2 h-2 bg-blue-500"></div>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            <!-- Генерация полей из схемы -->
            <div class="space-y-6">
              <div 
                v-for="field in activeSection.fields" 
                :key="field.key"
                class="bg-slate-50 dark:bg-slate-900/50 p-6 border border-slate-200 dark:border-slate-800"
              >
                <!-- Пропускаем тему, так как она отрисована выше кастомно -->
                <DynamicField 
                  v-if="field.key !== 'theme'" 
                  :field="field" 
                  v-model="localConfig[field.key]" 
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Footer (Fixed) -->
        <footer class="h-20 border-t border-slate-100 dark:border-slate-800 px-8 flex items-center justify-between bg-white dark:bg-slate-950 shrink-0 z-10">
          <div class="text-sm text-slate-400 dark:text-slate-500">
            Changes are validated before saving
          </div>

          <div class="flex gap-3">
            <button 
              @click="handleCancel"
              class="px-5 py-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-base font-medium transition-colors"
            >
              Cancel
            </button>
            <button 
              @click="save"
              :disabled="validationErrors.length > 0"
              class="px-7 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed text-white text-base font-medium shadow-lg shadow-blue-500/20 transition-all active:scale-95 flex items-center gap-2"
            >
              <Save :size="18" />
              Save Changes
            </button>
          </div>
        </footer>

      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useRepoStore } from '../stores/repo';
import { commands } from '../api/commands';
import type { SettingSection, AppConfig } from '../types/api';
import type { SettingsConfig } from '../types/events';
import { validateConfig } from '../utils/validators';
import { useMediaQuery } from '@vueuse/core';
import DynamicField from './settings/DynamicField.vue';
import { 
  Settings as SettingsIcon, 
  Filter, 
  Zap, 
  Sliders, 
  Loader2, 
  RotateCcw,
  Save
} from 'lucide-vue-next';

const props = defineProps<{ isOpen: boolean }>();
const emit = defineEmits<{ close: [] }>();
const store = useRepoStore();

const schema = ref<SettingSection[]>([]);
const loadingSchema = ref(true);
const activeTabId = ref('general');
const localConfig = ref<SettingsConfig & AppConfig>({} as SettingsConfig & AppConfig);
const validationErrors = ref<string[]>([]);
const validationWarnings = ref<string[]>([]);

// Определение табов и иконок
const tabs = [
  { id: 'general', label: 'General', icon: Sliders, description: 'Appearance and global limits' },
  { id: 'generation', label: 'Generation', icon: Zap, description: 'Markdown output format and size limits' },
  { id: 'filters', label: 'Filters', icon: Filter, description: 'Ignored files and folders' },
];

const activeTab = computed(() => tabs.find(t => t.id === activeTabId.value));
const activeSection = computed(() => schema.value.find(s => s.id === activeTabId.value));

onMounted(async () => {
  try {
    schema.value = await commands.getConfigSchema();
    loadingSchema.value = false;
  } catch (e) {
    console.error("Failed to load schema", e);
    loadingSchema.value = false;
  }
});

watch(() => props.isOpen, (isOpen) => {
  if (isOpen) {
    localConfig.value = JSON.parse(JSON.stringify(store.config));
    // Сбрасываем ошибки валидации при открытии модалки
    validationErrors.value = [];
    validationWarnings.value = [];
  }
});

// Отслеживаем изменения темы для предпросмотра
watch(() => localConfig.value.theme, (newTheme) => {
  if (props.isOpen && newTheme) {
    previewTheme(newTheme as 'light' | 'dark' | 'system');
  }
}, { immediate: false });

// Предпросмотр темы
const isDarkMode = useMediaQuery('(prefers-color-scheme: dark)');

const previewTheme = (theme: 'light' | 'dark' | 'system') => {
  localConfig.value.theme = theme;
  
  const html = document.documentElement;
  let isDark = false;
  if (theme === 'dark') isDark = true;
  else if (theme === 'light') isDark = false;
  else isDark = isDarkMode.value;

  if (isDark) html.classList.add('dark');
  else html.classList.remove('dark');
};

const handleReset = async () => {
  if (confirm('Reset all settings to defaults?')) {
    try {
      const defaults = await commands.getDefaultConfig();
      localConfig.value = defaults as SettingsConfig & AppConfig;
      previewTheme(defaults.theme || 'system');
    } catch (e) {
      console.error(e);
    }
  }
};

const handleCancel = () => {
  // Возвращаем тему как было в сторе
  store.applyTheme();
  emit('close');
};

const save = async () => {
  // Валидируем конфигурацию перед сохранением
  const validation = validateConfig(localConfig.value);
  
  if (!validation.success) {
    // Форматируем ошибки Zod для отображения
    validationErrors.value = validation.errors
      ? validation.errors.issues.map((err) => {
          const path = err.path.length > 0 ? err.path.join('.') : 'root';
          return `${path}: ${err.message}`;
        })
      : ['Invalid configuration'];
    validationWarnings.value = [];
    // Прокручиваем к началу для показа ошибок
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  
  // Конфигурация валидна
  validationErrors.value = [];
  validationWarnings.value = [];
  
  try {
    await store.saveSettings(validation.data!);
    emit('close');
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    validationErrors.value = [errorMessage];
    console.error('Failed to save settings:', error);
  }
};
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.2s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
