<template>
  <div class="flex h-full w-full bg-white dark:bg-slate-900 custom-scrollbar text-sm relative overflow-hidden">
    <!-- Номера строк -->
    <div 
      v-if="shouldVirtualize"
      ref="lineNumbersContainer"
      class="sticky left-0 z-10 flex flex-col items-end bg-slate-50 dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 py-4 pr-3 pl-2 select-none overflow-auto w-12 flex-shrink-0"
      :style="{ height: '100%' }"
      @scroll="handleLineNumbersScroll"
    >
      <div 
        v-bind="virtualList.wrapperProps"
        :style="{ 
          ...(virtualList.wrapperProps.value?.style || {}),
          height: `${lineCount * CODE_LINE_HEIGHT}px`
        }"
      >
        <span 
          v-for="item in virtualItems" 
          :key="item.index"
          class="font-mono text-[11px] leading-5 text-slate-400 dark:text-slate-500 text-right w-full block"
          :style="{ height: `${lineHeight}px` }"
        >
          {{ item.index + 1 }}
        </span>
      </div>
    </div>
    <div 
      v-else
      class="sticky left-0 z-10 flex flex-col items-end bg-slate-50 dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 py-4 pr-3 pl-2 select-none h-full overflow-hidden w-12 flex-shrink-0"
    >
      <span 
        v-for="n in Math.min(lineCount, MAX_LINE_NUMBERS)" 
        :key="n"
        class="font-mono text-[11px] leading-5 text-slate-400 dark:text-slate-500 text-right w-full"
      >
        {{ n }}
      </span>
      <span v-if="lineCount > MAX_LINE_NUMBERS" class="text-slate-400 dark:text-slate-500 text-[10px] mt-1">...</span>
    </div>

    <!-- Код -->
    <div 
      v-if="shouldVirtualize"
      v-bind="virtualList.containerProps"
      class="flex-1 py-4 px-4 min-w-0 overflow-auto h-full focus:outline-none"
      @scroll="handleCodeScroll"
      @keydown.ctrl.a.prevent="handleSelectAll"
      @keydown.meta.a.prevent="handleSelectAll"
      @click="handleFocus"
      tabindex="0"
    >
      <!-- Виртуализированный код -->
      <div 
        v-bind="virtualList.wrapperProps"
        :style="{ 
          ...(virtualList.wrapperProps.value?.style || {}),
          height: `${lineCount * CODE_LINE_HEIGHT}px`
        }"
      >
        <pre><code 
          ref="codeElement"
          class="font-mono text-[12px] leading-5 !bg-transparent !p-0 block w-full text-slate-800 dark:text-slate-200"
          :class="`language-${language || detectedLanguage}`"
          v-html="highlightedVisibleCode"
        ></code></pre>
      </div>
    </div>
    
    <!-- Обычный код (без виртуализации) -->
    <div 
      v-else
      ref="codeContainer"
      class="flex-1 py-4 px-4 min-w-0 overflow-auto h-full focus:outline-none"
      @keydown.ctrl.a.prevent="handleSelectAll"
      @keydown.meta.a.prevent="handleSelectAll"
      @click="handleFocus"
      tabindex="0"
    >
      <pre><code 
        ref="codeElement"
        class="font-mono text-[12px] leading-5 !bg-transparent !p-0 block w-full text-slate-800 dark:text-slate-200"
        :class="`language-${language || detectedLanguage}`"
        v-html="highlightedCode"
      ></code></pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import hljs from 'highlight.js/lib/common';
import { escapeHtml } from '../utils/dom';
import { MAX_HIGHLIGHT_FILE_SIZE, MAX_LINE_NUMBERS, CODE_VIRTUALIZATION_THRESHOLD, CODE_LINE_HEIGHT } from '../constants/limits';
import { useVirtualScroll } from '../composables/useVirtualScroll';

const props = defineProps<{
  content: string;
  language?: string;
  filePath?: string;
}>();

const codeElement = ref<HTMLElement | null>(null);
const codeContainer = ref<HTMLElement | null>(null);
const lineNumbersContainer = ref<HTMLElement | null>(null);

const lines = computed(() => {
  if (!props.content) return [];
  return props.content.split('\n');
});

const lineCount = computed(() => lines.value.length);
const shouldVirtualize = computed(() => lineCount.value > CODE_VIRTUALIZATION_THRESHOLD);

// Виртуализация для больших файлов
const virtualList = useVirtualScroll(
  () => lines.value,
  codeContainer,
  {
    itemHeight: CODE_LINE_HEIGHT,
    overscan: 10,
  }
);

const virtualItems = computed(() => virtualList.visibleItems.value);
const visibleLinesArray = computed(() => virtualItems.value.map((item: { data: string; index: number }) => item.data));

// Синхронизируем скролл номеров строк с контейнером кода (двусторонняя синхронизация)
let isScrollingCode = false;
let isScrollingLineNumbers = false;

const codeContainerElement = computed(() => virtualList.containerProps.ref?.value);

// Синхронизация от контейнера кода к номерам строк
const handleCodeScroll = () => {
  if (codeContainerElement.value && lineNumbersContainer.value && !isScrollingLineNumbers) {
    isScrollingCode = true;
    lineNumbersContainer.value.scrollTop = codeContainerElement.value.scrollTop;
    requestAnimationFrame(() => {
      isScrollingCode = false;
    });
  }
};

// Синхронизация от номеров строк к контейнеру кода
const handleLineNumbersScroll = () => {
  if (lineNumbersContainer.value && codeContainerElement.value && !isScrollingCode) {
    isScrollingLineNumbers = true;
    codeContainerElement.value.scrollTop = lineNumbersContainer.value.scrollTop;
    requestAnimationFrame(() => {
      isScrollingLineNumbers = false;
    });
  }
};

const lineHeight = CODE_LINE_HEIGHT;

const handleFocus = () => {
  const container = shouldVirtualize.value 
    ? virtualList.containerProps.ref.value 
    : codeContainer.value;
  if (container) {
    container.focus();
  }
};

const handleSelectAll = async (event: KeyboardEvent) => {
  event.preventDefault();
  event.stopPropagation();
  
  // Копируем весь контент, даже если он виртуализирован
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(props.content);
    } else {
      // Fallback: выделяем содержимое
      if (codeElement.value) {
        const range = document.createRange();
        range.selectNodeContents(codeElement.value);
        const selection = window.getSelection();
        if (selection) {
          selection.removeAllRanges();
          selection.addRange(range);
        }
      }
    }
  } catch (err) {
    console.error('Failed to copy:', err);
    // Fallback: выделяем содержимое
    if (codeElement.value) {
      const range = document.createRange();
      range.selectNodeContents(codeElement.value);
      const selection = window.getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }
  }
};

const detectedLanguage = computed(() => {
  if (props.language) return props.language;
  if (!props.filePath) return 'text';
  
  const ext = props.filePath.split('.').pop()?.toLowerCase();
  const langMap: Record<string, string> = {
    'ts': 'typescript', 'tsx': 'tsx',
    'js': 'javascript', 'jsx': 'jsx',
    'rs': 'rust', 'py': 'python',
    'go': 'go', 'java': 'java',
    'cpp': 'cpp', 'c': 'c', 'h': 'c', 'hpp': 'cpp',
    'vue': 'xml', 'html': 'xml', 'xml': 'xml',
    'css': 'css', 'scss': 'scss', 'less': 'less',
    'json': 'json', 'yaml': 'yaml', 'yml': 'yaml', 'toml': 'toml',
    'md': 'markdown',
    'sh': 'bash', 'bash': 'bash', 'zsh': 'bash',
    'sql': 'sql',
    'php': 'php',
    'rb': 'ruby',
  };
  
  if (ext === 'vue') return 'xml';
  return langMap[ext || ''] || ext || 'text';
});

// Подсветка для виртуализированных строк
const highlightedVisibleCode = computed(() => {
  if (!shouldVirtualize.value || visibleLinesArray.value.length === 0) return '';
  
  const visibleContent = visibleLinesArray.value.join('\n');
  
  // Ограничиваем подсветку для гигантских файлов
  if (props.content.length > MAX_HIGHLIGHT_FILE_SIZE) {
    return escapeHtml(visibleContent);
  }

  try {
    const lang = props.language || detectedLanguage.value;
    if (hljs.getLanguage(lang)) {
      return hljs.highlight(visibleContent, { language: lang }).value;
    }
    return hljs.highlightAuto(visibleContent).value;
  } catch (e) {
    return escapeHtml(visibleContent);
  }
});

// Подсветка для обычного режима
const highlightedCode = computed(() => {
  if (!props.content) return '';
  
  // Ограничиваем подсветку для гигантских файлов
  if (props.content.length > MAX_HIGHLIGHT_FILE_SIZE) {
    return escapeHtml(props.content);
  }

  try {
    const lang = props.language || detectedLanguage.value;
    if (hljs.getLanguage(lang)) {
      return hljs.highlight(props.content, { language: lang }).value;
    }
    return hljs.highlightAuto(props.content).value;
  } catch (e) {
    return escapeHtml(props.content);
  }
});
</script>

<style scoped>
/* Стили для скроллбара внутри кода */
.custom-scrollbar::-webkit-scrollbar {
  width: 12px;
  height: 12px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #cbd5e1; /* slate-300 - видимый всегда */
  border: 4px solid transparent;
  background-clip: content-box;
  border-radius: 10px;
  min-height: 20px;
}

.custom-scrollbar:hover::-webkit-scrollbar-thumb {
  background-color: #94a3b8; /* slate-400 - ярче при наведении */
}

/* Темная тема для скролла */
:global(.dark) .custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #475569; /* slate-600 - видимый всегда */
}
:global(.dark) .custom-scrollbar:hover::-webkit-scrollbar-thumb {
  background-color: #64748b; /* slate-500 - ярче при наведении */
}

/* Для Firefox */
.custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: rgb(203 213 225) transparent; /* slate-300 */
}

:global(.dark) .custom-scrollbar {
  scrollbar-color: rgb(71 85 105) transparent; /* slate-600 */
}
</style>
