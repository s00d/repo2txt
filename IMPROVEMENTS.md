# План улучшений проекта repo2txt

> Дата создания: 2026-01-25  
> Версия проекта: 2.0.5

## 📋 Содержание

1. [Типизация](#типизация)
2. [Структура кода](#структура-кода)
3. [Оптимизация](#оптимизация)
4. [Обработка ошибок](#обработка-ошибок)
5. [Документация](#документация)
6. [Тестирование](#тестирование)
7. [Безопасность](#безопасность)
8. [UX/UI улучшения](#uxui-улучшения)

---

## 🔷 Типизация

### Критичные проблемы

#### 1. Использование `any` типов
**Файлы:**
- `src/components/settings/DynamicField.vue:89` - `modelValue: any`
- `src/components/SettingsModal.vue:158` - `localConfig = ref<Record<string, any>>({})`
- `src/components/SettingsModal.vue:212, 226` - `as any` приведения
- `src/App.vue:52` - `event: any` в drag-drop обработчике

**Решение:**
```typescript
// Создать строгие типы для настроек
type SettingValue = string | number | string[] | 'light' | 'dark' | 'system';
type SettingsConfig = Record<string, SettingValue> & AppConfig;

// Типизировать drag-drop событие
interface DragDropEvent {
  payload: {
    paths: string[];
  };
}
```

#### 2. Отсутствие типов для событий Tauri
**Файлы:**
- `src/App.vue` - drag-drop событие
- `src/components/Toolbar.vue` - progress событие

**Решение:**
- Создать `src/types/tauri-events.ts` с типами всех событий
- Использовать типы из `@tauri-apps/api/event` где возможно

#### 3. Неиспользуемые параметры
**Файлы:**
- `src/components/FileTree.vue` - исправлено, но проверить другие watch/computed

**Решение:**
- Использовать префикс `_` для неиспользуемых параметров: `watch(foo, (_new, _old) => ...)`
- Или удалять параметры если они не нужны

---

## 🏗️ Структура кода

### 1. Организация типов

**Проблема:** Типы разбросаны по разным файлам

**Текущая структура:**
```
src/
  api/commands.ts - типы API
  stores/repo.ts - типы store
  components/ - типы в компонентах
```

**Предлагаемая структура:**
```
src/
  types/
    api.ts - все типы API
    store.ts - типы store
    events.ts - типы событий
    ui.ts - типы UI компонентов
    tauri.ts - типы Tauri событий
  constants/
    ui.ts - UI константы (уже есть)
    config.ts - конфигурационные константы
```

### 2. Разделение логики компонентов

**Проблема:** Большие компоненты с бизнес-логикой

**Файлы для рефакторинга:**
- `src/components/Toolbar.vue` (~330 строк) - разделить на:
  - `Toolbar.vue` - основной компонент
  - `composables/useSearch.ts` - логика поиска
  - `composables/useGeneration.ts` - логика генерации
  - `composables/useNavigation.ts` - логика навигации

- `src/components/FileTree.vue` (~310 строк) - разделить на:
  - `FileTree.vue` - основной компонент
  - `composables/useVirtualScroll.ts` - логика виртуализации
  - `composables/useKeyboardNavigation.ts` - клавиатурная навигация

**Структура:**
```
src/
  composables/
    useSearch.ts
    useGeneration.ts
    useNavigation.ts
    useVirtualScroll.ts
    useKeyboardNavigation.ts
    useFilePreview.ts
    useSettings.ts
```

### 3. Утилиты и хелперы

**Создать:**
```
src/
  utils/
    formatters.ts - formatFileSize, formatTokenCount, etc.
    validators.ts - валидация конфигурации
    errors.ts - обработка и форматирование ошибок
    dom.ts - DOM утилиты (escapeHtml, etc.)
```

**Файлы для переноса:**
- `src/components/CodePreview.vue:129` - `escapeHtml` → `utils/dom.ts`
- `src/components/FilePreview.vue:123` - `formatFileSize` → `utils/formatters.ts`
- `src/components/StatsPanel.vue` - форматтеры → `utils/formatters.ts`
- `src/components/FileRow.vue:231` - `formatSize` → `utils/formatters.ts`

### 4. Константы и конфигурация

**Создать:**
```
src/
  constants/
    ui.ts - уже есть ✓
    config.ts - дефолтные значения конфигурации
    limits.ts - лимиты (max file size, token limit, etc.)
```

**Вынести из кода:**
- Дефолтные значения из `stores/repo.ts:35-44` → `constants/config.ts`
- Магические числа (50000 в CodePreview, 2000 в FileTree) → константы

---

## ⚡ Оптимизация

### 1. Удаление console.log из production

**Проблема:** 26 вызовов console.log/warn/error в коде

**Файлы:**
- `src/stores/repo.ts` - 8 console.log
- `src/components/*` - остальные

**Решение:**
```typescript
// src/utils/logger.ts
const isDev = import.meta.env.DEV;

export const logger = {
  log: (...args: unknown[]) => isDev && console.log(...args),
  warn: (...args: unknown[]) => isDev && console.warn(...args),
  error: (...args: unknown[]) => console.error(...args), // ошибки всегда логируем
  debug: (...args: unknown[]) => isDev && console.debug(...args),
};
```

### 2. Мемоизация вычислений

**Проблема:** Некоторые computed могут пересчитываться чаще чем нужно

**Файлы для оптимизации:**
- `src/stores/repo.ts:54` - `visibleRows` - большой computed, можно оптимизировать
- `src/components/CodePreview.vue:109` - `highlightedCode` - тяжелое вычисление

**Решение:**
```typescript
// Использовать shallowRef для больших объектов
// Добавить мемоизацию для highlight.js
import { memoize } from 'lodash-es'; // или собственная реализация
```

### 3. Виртуализация

**Текущее состояние:** ✅ Реализована в FileTree.vue

**Улучшения:**
- Оптимизировать OVERSCAN (сейчас 10, можно сделать динамическим)
- Добавить виртуализацию для CodePreview при больших файлах (>1000 строк)
- также сейчас есть проблема с тем как происходит предпросмотр кода в модалке, его просто обрезает, не помню кто его обрезает, но по идее тут можно убрать обрезаение и просто сделать виртуальный скрол, а при копировании через горячую клавишу сделать копирование всего текста

### 4. Lazy loading компонентов

**Оптимизация:**
```typescript
// src/components/Toolbar.vue
const SettingsModal = defineAsyncComponent(() => import('./SettingsModal.vue'));
const Modal = defineAsyncComponent(() => import('./Modal.vue'));
```

### 5. Debounce для поиска

**Текущее состояние:** ✅ Уже есть (300ms)

**Улучшение:** Вынести в composable для переиспользования

---

## 🛡️ Обработка ошибок

### 1. Единая система обработки ошибок

**Проблема:** Ошибки обрабатываются по-разному в разных местах

**Решение:**
```typescript
// src/utils/errors.ts
export class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public context?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function handleError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof Error) {
    return new AppError(error.message, 'UNKNOWN_ERROR', { original: error });
  }
  return new AppError(String(error), 'UNKNOWN_ERROR');
}
```

### 2. Валидация конфигурации

**Проблема:** Нет валидации при загрузке/сохранении настроек

**Решение:**
```typescript
// src/utils/validators.ts
import { z } from 'zod'; // или собственная валидация

export const AppConfigSchema = z.object({
  token_limit: z.number().min(1000).max(10000000),
  max_file_size: z.number().min(1024),
  theme: z.enum(['system', 'light', 'dark']),
  // ...
});
```

### 3. Обработка ошибок Tauri команд

**Улучшение:** Обернуть все вызовы `invoke` в try-catch с понятными сообщениями

---

## 📚 Документация

### 1. JSDoc комментарии

**Добавить для:**
- Все публичные функции в `src/api/commands.ts`
- Сложные computed/getters в store
- Composables функции

**Пример:**
```typescript
/**
 * Открывает директорию и загружает дерево файлов
 * @param path - Путь к директории (опционально, если не указан - покажет диалог)
 * @throws {AppError} Если директория недоступна или не существует
 */
async openDirectory(path?: string): Promise<void>
```

### 2. README для разработчиков

**Создать:** `docs/DEVELOPMENT.md`
- Архитектура проекта
- Соглашения о коде
- Процесс разработки
- Как добавить новую функцию

### 3. Комментарии в коде

**Улучшить:**
- Удалить избыточные комментарии
- Добавить объяснения для сложной логики
- Документировать "магические числа"

---

## 🧪 Тестирование

### 1. Unit тесты

**Приоритет:**
1. `src/utils/` - утилиты и форматтеры
2. `src/stores/repo.ts` - логика store (getters, actions)
3. `src/composables/` - логика composables

**Инструменты:**
- Vitest для unit тестов
- Vue Test Utils для компонентов

### 2. E2E тесты

**Приоритет:**
- Основные сценарии использования
- Генерация markdown
- Настройки

**Инструменты:**
- Playwright или Cypress для Tauri

### 3. Типы как тесты

**Улучшить:**
- Строгие типы предотвращают ошибки
- Использовать branded types где уместно

---

## 🔒 Безопасность

### 1. Валидация путей

**Проблема:** Нет проверки путей от пользователя

**Решение:**
```typescript
// src/utils/path-validation.ts
export function validatePath(path: string): boolean {
  // Проверка на path traversal атаки
  // Проверка на валидность пути
}
```

### 2. Санитизация контента

**Проблема:** `v-html` в CodePreview может быть уязвим

**Решение:**
- highlight.js уже экранирует, но проверить
- Добавить дополнительную санитизацию если нужно

### 3. Лимиты размера

**Текущее состояние:** ✅ Есть `max_file_size`

**Улучшение:** Добавить глобальный лимит на общий размер проекта

---

## 🎨 UX/UI улучшения

### 1. Состояния загрузки

**Улучшить:**
- Skeleton loaders вместо спиннеров
- Прогресс-бары для длительных операций

### 2. Обратная связь

**Добавить:**
- Toast уведомления (уже есть через Tauri Notifications ✅)
- Подтверждения для деструктивных действий
- Отмена длительных операций

### 3. Доступность (a11y)

**Улучшить:**
- ARIA атрибуты
- Keyboard navigation (уже есть ✅)
- Focus management
- Screen reader support

### 4. Производительность UI

**Оптимизация:**
- `v-memo` для статических списков
- `shallowRef` для больших объектов
- Оптимизация ре-рендеров

---

## 📦 Зависимости

### 1. Обновление зависимостей

**Проверить:**
- Актуальность версий
- Уязвимости (npm audit / cargo audit)
- Неиспользуемые зависимости

### 2. Размер бандла

**Оптимизация:**
- Tree shaking
- Code splitting
- Lazy loading компонентов

---

## 🔧 Инфраструктура

### 1. CI/CD

**Улучшить:**
- Добавить проверку типов в CI
- Линтинг (ESLint)
- Форматирование (Prettier)
- Автоматические тесты

### 2. Линтинг и форматирование

**Добавить:**
```json
// .eslintrc.json
{
  "extends": ["plugin:vue/vue3-recommended", "@typescript-eslint/recommended"],
  "rules": {
    "no-console": ["warn", { "allow": ["error", "warn"] }],
    "@typescript-eslint/no-explicit-any": "error"
  }
}
```

### 3. Pre-commit hooks

**Добавить:**
- Husky + lint-staged
- Проверка типов
- Форматирование

---

## 📊 Метрики и мониторинг

### 1. Производительность

**Добавить:**
- Метрики времени загрузки
- Профилирование рендеринга
- Размер бандла

### 2. Ошибки

**Добавить:**
- Sentry или аналог для отслеживания ошибок
- Логирование критических ошибок

---

## 🎯 Приоритеты

### Высокий приоритет (сделать в первую очередь)
1. ✅ Исправить TypeScript ошибки (неиспользуемые параметры)
2. Удалить `any` типы
3. Вынести утилиты в отдельные файлы
4. Удалить console.log из production
5. Добавить валидацию конфигурации

### Средний приоритет
1. Рефакторинг больших компонентов
2. Создать composables
3. Добавить JSDoc комментарии
4. Улучшить обработку ошибок
5. Добавить линтинг и форматирование

### Низкий приоритет (можно отложить)
1. Unit тесты
2. E2E тесты
3. Документация для разработчиков
4. Метрики и мониторинг

---

## 📝 Чеклист для следующего релиза

- [ ] Исправить все TypeScript ошибки
- [ ] Удалить все `any` типы
- [ ] Вынести утилиты в `src/utils/`
- [ ] Создать `src/types/` для всех типов
- [ ] Удалить console.log из production кода
- [ ] Добавить валидацию конфигурации
- [ ] Добавить ESLint и Prettier
- [ ] Рефакторинг Toolbar.vue и FileTree.vue
- [ ] Добавить JSDoc для публичных API
- [ ] Улучшить обработку ошибок

---

## 🔗 Полезные ссылки

- [Vue 3 Best Practices](https://vuejs.org/guide/best-practices/)
- [TypeScript Best Practices](https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html)
- [Tauri Best Practices](https://tauri.app/v1/guides/development/development-cycle)

---

**Примечание:** Этот план является живым документом и должен обновляться по мере выполнения задач.
