/**
 * Типы для событий Tauri
 */

import type { SettingType } from './api';

/**
 * Событие перетаскивания файлов
 * Структура события от Tauri: { payload: { paths: string[] } }
 */
export interface DragDropEventPayload {
  paths: string[];
}

/**
 * Событие прогресса генерации
 * Структура события от Tauri: { payload: { current: number; total: number; stage: string } }
 */
export interface GenerationProgressEventPayload {
  current: number;
  total: number;
  stage: string;
}

/**
 * Типы для настроек приложения
 */

/**
 * Возможные значения настроек
 */
export type SettingValue = 
  | string 
  | number 
  | string[] 
  | 'light' 
  | 'dark' 
  | 'system';

/**
 * Конфигурация настроек с строгой типизацией
 */
export type SettingsConfig = Record<string, SettingValue>;

/**
 * Получает тип значения настройки на основе типа компонента
 */
export type SettingValueByType<T extends SettingType> =
  T extends { type: 'Text' } ? string :
  T extends { type: 'Number' } ? number :
  T extends { type: 'Select' } ? string :
  T extends { type: 'Tags' } ? string[] :
  T extends { type: 'Textarea' } ? string :
  never;

