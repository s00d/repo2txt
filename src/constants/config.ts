/**
 * Конфигурационные константы приложения
 * Дефолтные значения для настроек
 */

import type { AppConfig } from '../types/api';

/**
 * Дефолтная конфигурация приложения
 */
export const DEFAULT_CONFIG: AppConfig = {
  ignored_names: [],
  ignored_folders: [],
  binary_extensions: [],
  token_limit: 128000,
  max_file_size: 1024 * 1024, // 1 MB
  output_template: "## {{path}}\n\n```{{language}}\n{{content}}\n```\n\n---\n\n",
  theme: 'system',
  output_filename: 'output.md',
};

/**
 * Дефолтный шаблон вывода
 */
export const DEFAULT_OUTPUT_TEMPLATE = "## {{path}}\n\n```{{language}}\n{{content}}\n```\n\n---\n\n";

/**
 * Дефолтное имя выходного файла
 */
export const DEFAULT_OUTPUT_FILENAME = 'output.md';

/**
 * Дефолтный лимит токенов
 */
export const DEFAULT_TOKEN_LIMIT = 128000;

/**
 * Дефолтный максимальный размер файла (1 MB)
 */
export const DEFAULT_MAX_FILE_SIZE = 1024 * 1024;
