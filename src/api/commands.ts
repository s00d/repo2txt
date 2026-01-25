import { invoke } from '@tauri-apps/api/core';
import { revealItemInDir } from '@tauri-apps/plugin-opener';
import type {
  FileNode,
  FileUpdate,
  ProgressEvent,
  AppStats,
  GenerateResult,
  AppConfig,
  SettingSection,
  OpenDirectoryParams,
  UpdateSelectionParams,
  ToggleExpandedParams,
  ScanDirectoryParams,
  GenerateMarkdownParams,
  SearchNodesParams,
  ReadFileParams,
  GetParentDirectoryParams,
} from '../types/api';

// Re-export типы для обратной совместимости
export type {
  FileNode,
  FileUpdate,
  ProgressEvent,
  AppStats,
  GenerateResult,
  AppConfig,
  SettingSection,
  OpenDirectoryParams,
  UpdateSelectionParams,
  ToggleExpandedParams,
  ScanDirectoryParams,
  GenerateMarkdownParams,
  SearchNodesParams,
  ReadFileParams,
  GetParentDirectoryParams,
};

// API функции для вызова Rust команд
export const commands = {
  // Repository commands
  getCurrentDirectory: (): Promise<string> => {
    return invoke<string>('get_current_directory');
  },

  getParentDirectory: (params: GetParentDirectoryParams): Promise<string | null> => {
    return invoke<string | null>('get_parent_directory', { path: params.path });
  },

  openDirectory: (params: OpenDirectoryParams): Promise<FileNode[]> => {
    return invoke<FileNode[]>('open_directory', { path: params.path, config: params.config });
  },

  updateSelection: (params: UpdateSelectionParams): Promise<void> => {
    return invoke('update_selection', { id: params.id, selected: params.selected });
  },

  toggleExpanded: (params: ToggleExpandedParams): Promise<void> => {
    return invoke('toggle_expanded', { id: params.id, expanded: params.expanded });
  },

  getTree: (): Promise<FileNode[]> => {
    return invoke<FileNode[]>('get_tree');
  },

  getState: (): Promise<Record<string, FileNode>> => {
    return invoke<Record<string, FileNode>>('get_state');
  },

  scanDirectory: (params: ScanDirectoryParams): Promise<FileNode[]> => {
    return invoke<FileNode[]>('scan_directory', { id: params.id, config: params.config });
  },

  searchNodes: (params: SearchNodesParams): Promise<string[]> => {
    return invoke<string[]>('search_nodes', { query: params.query });
  },

  // Generator commands
  generateMarkdown: (params: GenerateMarkdownParams): Promise<GenerateResult> => {
    // Tauri автоматически конвертирует camelCase -> snake_case для Rust
    return invoke<GenerateResult>('generate_markdown', { 
      outputPath: params.outputPath, 
      config: params.config 
    });
  },

  getStats: (): Promise<AppStats> => {
    return invoke<AppStats>('get_stats');
  },

  // File operations
  readFile: (params: ReadFileParams): Promise<string> => {
    return invoke<string>('read_file', { id: params.id });
  },

  saveConfig: (): Promise<void> => {
    return invoke('save_config');
  },

  loadConfig: (): Promise<FileNode[]> => {
    return invoke<FileNode[]>('load_config');
  },

  // Selection commands
  selectAll: (): Promise<void> => {
    return invoke('select_all');
  },

  deselectAll: (): Promise<void> => {
    return invoke('deselect_all');
  },

  // File system operations
  revealInExplorer: async (path: string): Promise<void> => {
    try {
      await revealItemInDir(path);
    } catch (error) {
      console.error('Failed to reveal item:', error);
      throw error;
    }
  },

  // Settings commands
  getConfigSchema: (): Promise<SettingSection[]> => {
    return invoke('get_config_schema');
  },

  getDefaultConfig: (): Promise<AppConfig> => {
    return invoke('get_default_config');
  },

  // Получить полный сгенерированный контент из кэша
  getFullGeneratedContent: (): Promise<string> => {
    return invoke('get_full_generated_content');
  },
};

