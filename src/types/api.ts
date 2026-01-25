/**
 * Типы для API команд
 * Все типы, связанные с взаимодействием с Rust backend
 */

/**
 * Узел файла/папки в дереве
 */
export interface FileNode {
  id: string;
  parent_id: string | null;
  name: string;
  path: string;
  relative_path: string;
  is_directory: boolean;
  size: number | null; // null означает, что размер еще не загружен
  token_count: number | null;
  selected: boolean;
  expanded: boolean;
}

/**
 * Обновление информации о файле
 */
export interface FileUpdate {
  id: string;
  size: number;
  token_count: number;
}

/**
 * Событие прогресса генерации
 */
export interface ProgressEvent {
  current: number;
  total: number;
  stage: string; // "preparing", "processing", "writing", "completed"
}

/**
 * Статистика приложения
 */
export interface AppStats {
  files: number;
  size: number;
  tokens: number;
}

/**
 * Результат генерации markdown
 */
export interface GenerateResult {
  preview_content: string;
  is_truncated: boolean;
  stats: AppStats;
}

/**
 * Конфигурация приложения
 */
export interface AppConfig {
  ignored_names: string[];
  ignored_folders: string[];
  binary_extensions: string[];
  token_limit?: number; // Опционально для обратной совместимости
  max_file_size?: number;
  output_template?: string;
  theme?: 'system' | 'light' | 'dark';
  output_filename?: string;
}

/**
 * Тип компонента настройки
 */
export type SettingType = 
  | { type: 'Text' }
  | { type: 'Number'; options: { min?: number; max?: number; suffix?: string } }
  | { type: 'Select'; options: { options: string[] } }
  | { type: 'Tags' }
  | { type: 'Textarea'; options: { rows: number } };

/**
 * Поле настройки
 */
export interface SettingField {
  key: string;
  label: string;
  description?: string;
  component: SettingType;
}

/**
 * Секция настроек
 */
export interface SettingSection {
  id: string;
  label: string;
  fields: SettingField[];
}

/**
 * Параметры для открытия директории
 */
export interface OpenDirectoryParams {
  path?: string;
  config?: AppConfig;
}

/**
 * Параметры для обновления выбора
 */
export interface UpdateSelectionParams {
  id: string;
  selected: boolean;
}

/**
 * Параметры для переключения раскрытия
 */
export interface ToggleExpandedParams {
  id: string;
  expanded: boolean;
}

/**
 * Параметры для сканирования директории
 */
export interface ScanDirectoryParams {
  id: string;
  config?: AppConfig;
}

/**
 * Параметры для генерации markdown
 */
export interface GenerateMarkdownParams {
  outputPath?: string;
  config?: AppConfig;
}

/**
 * Параметры для поиска узлов
 */
export interface SearchNodesParams {
  query: string;
}

/**
 * Параметры для чтения файла
 */
export interface ReadFileParams {
  id: string;
}

/**
 * Параметры для получения родительской директории
 */
export interface GetParentDirectoryParams {
  path: string;
}
