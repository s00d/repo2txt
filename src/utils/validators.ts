/**
 * Утилиты для валидации конфигурации с использованием Zod
 */

import { z } from 'zod';
import type { AppConfig } from '../types/api';
import { DEFAULT_CONFIG } from '../constants/config';

/**
 * Схема валидации для AppConfig
 */
export const AppConfigSchema = z.object({
  ignored_names: z.array(z.string()).default([]),
  ignored_folders: z.array(z.string()).default([]),
  binary_extensions: z.array(z.string()).default([]),
  token_limit: z
    .number()
    .min(1000, 'Token limit must be at least 1000')
    .max(10_000_000, 'Token limit must not exceed 10,000,000')
    .default(128000),
  max_file_size: z
    .number()
    .min(1024, 'Max file size must be at least 1 KB')
    .max(1024 * 1024 * 1024, 'Max file size is too large (max 1 GB)')
    .default(1024 * 1024),
  output_template: z
    .string()
    .min(1, 'Output template cannot be empty')
    .default("## {{path}}\n\n```{{language}}\n{{content}}\n```\n\n---\n\n"),
  theme: z.enum(['system', 'light', 'dark']).default('system'),
  output_filename: z
    .string()
    .min(1, 'Output filename cannot be empty')
    .refine(
      (val) => !/[<>:"/\\|?*]/.test(val),
      'Output filename contains invalid characters (<>:"/\\|?*)'
    )
    .default('output.md'),
});

/**
 * Тип для валидированной конфигурации (выводится из схемы)
 */
export type ValidatedAppConfig = z.infer<typeof AppConfigSchema>;

/**
 * Валидирует конфигурацию приложения
 * @param config - конфигурация для валидации
 * @returns результат валидации с ошибками или валидированной конфигурацией
 */
export function validateConfig(config: unknown): {
  success: boolean;
  data?: AppConfig;
  errors?: z.ZodError;
} {
  const result = AppConfigSchema.safeParse(config);
  
  if (result.success) {
    return {
      success: true,
      data: result.data,
    };
  } else {
    return {
      success: false,
      errors: result.error,
    };
  }
}

/**
 * Нормализует конфигурацию, заполняя недостающие значения дефолтными
 * @param config - частичная конфигурация
 * @returns полная валидная конфигурация
 */
export function normalizeConfig(config: Partial<AppConfig>): AppConfig {
  // Используем parse с дефолтными значениями
  const result = AppConfigSchema.safeParse({
    ...DEFAULT_CONFIG,
    ...config,
  });

  if (result.success) {
    return result.data;
  }

  // Если валидация не прошла, используем дефолтную конфигурацию
  console.warn('Failed to normalize config, using defaults:', result.error);
  return DEFAULT_CONFIG;
}

/**
 * Валидирует и нормализует конфигурацию
 * @param config - частичная конфигурация
 * @returns объект с валидированной конфигурацией и результатами валидации
 */
export function validateAndNormalizeConfig(
  config: unknown
): {
  config: AppConfig;
  validation: {
    valid: boolean;
    errors: string[];
    warnings: string[];
  };
} {
  const validation = validateConfig(config);

  if (validation.success && validation.data) {
    return {
      config: validation.data,
      validation: {
        valid: true,
        errors: [],
        warnings: [],
      },
    };
  } else {
    // Нормализуем конфигурацию, исправляя ошибки
    const normalized = normalizeConfig(config as Partial<AppConfig>);
    
    // Форматируем ошибки для отображения
    const errors = validation.errors
      ? validation.errors.issues.map((err) => {
          const path = err.path.length > 0 ? err.path.join('.') : 'root';
          return `${path}: ${err.message}`;
        })
      : ['Invalid configuration'];

    return {
      config: normalized,
      validation: {
        valid: false,
        errors,
        warnings: [],
      },
    };
  }
}
