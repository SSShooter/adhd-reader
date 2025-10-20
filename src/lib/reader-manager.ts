/**
 * ADHD Reader 全局管理器
 * 
 * @author ADHD Reader Team
 * @version 1.0.0
 */

import { ADHDReader, ADHDReaderOptions } from './adhd-reader';

/**
 * 全局阅读器管理器类
 */
export class ADHDReaderManager {
  private static instance: ADHDReaderManager;
  private readers: Map<string, ADHDReader> = new Map();
  private globalHotkeyListener: ((e: KeyboardEvent) => void) | null = null;
  private autoHotkeyListener: ((e: KeyboardEvent) => void) | null = null;
  private isHotkeyEnabled: boolean = true;
  private defaultHotkey: string = 'Alt+R'; // 默认快捷键
  private autoHotkey: string = 'Alt+A'; // auto模式快捷键

  private constructor() {
    this.initGlobalHotkey();
    this.initAutoHotkey();
  }

  /**
   * 获取全局管理器实例
   */
  public static getInstance(): ADHDReaderManager {
    if (!ADHDReaderManager.instance) {
      ADHDReaderManager.instance = new ADHDReaderManager();
    }
    return ADHDReaderManager.instance;
  }

  /**
   * 创建并注册一个新的阅读器实例
   */
  public createReader(id: string, options?: ADHDReaderOptions): ADHDReader {
    // 如果已存在相同ID的阅读器，先销毁它
    if (this.readers.has(id)) {
      this.readers.get(id)?.destroy();
    }

    // 创建新的阅读器实例
    const reader = new ADHDReader(options);
    
    // 注册到管理器
    this.readers.set(id, reader);
    
    // 当阅读器被销毁时，从管理器中移除
    const originalDestroy = reader.destroy.bind(reader);
    reader.destroy = () => {
      this.readers.delete(id);
      originalDestroy();
    };

    return reader;
  }

  /**
   * 获取指定ID的阅读器实例
   */
  public getReader(id: string): ADHDReader | undefined {
    return this.readers.get(id);
  }

  /**
   * 获取所有阅读器实例
   */
  public getAllReaders(): ADHDReader[] {
    return Array.from(this.readers.values());
  }

  /**
   * 销毁指定ID的阅读器实例
   */
  public destroyReader(id: string): boolean {
    const reader = this.readers.get(id);
    if (reader) {
      reader.destroy();
      return true;
    }
    return false;
  }

  /**
   * 销毁所有阅读器实例
   */
  public destroyAllReaders(): void {
    this.readers.forEach(reader => reader.destroy());
    this.readers.clear();
  }

  /**
   * 启用/禁用全局快捷键
   */
  public setHotkeyEnabled(enabled: boolean): void {
    this.isHotkeyEnabled = enabled;
  }

  /**
   * 设置全局快捷键
   */
  public setGlobalHotkey(hotkey: string): void {
    this.defaultHotkey = hotkey;
    this.updateGlobalHotkey();
  }

  /**
   * 获取当前全局快捷键
   */
  public getGlobalHotkey(): string {
    return this.defaultHotkey;
  }

  /**
   * 设置auto模式快捷键
   */
  public setAutoHotkey(hotkey: string): void {
    this.autoHotkey = hotkey;
    this.updateAutoHotkey();
  }

  /**
   * 获取当前auto模式快捷键
   */
  public getAutoHotkey(): string {
    return this.autoHotkey;
  }

  /**
   * 初始化全局快捷键
   */
  private initGlobalHotkey(): void {
    this.updateGlobalHotkey();
  }

  /**
   * 初始化auto模式快捷键
   */
  private initAutoHotkey(): void {
    this.updateAutoHotkey();
  }

  /**
   * 更新全局快捷键监听器
   */
  private updateGlobalHotkey(): void {
    // 移除旧的监听器
    if (this.globalHotkeyListener) {
      document.removeEventListener('keydown', this.globalHotkeyListener);
    }

    // 创建新的监听器
    this.globalHotkeyListener = (e: KeyboardEvent) => {
      if (!this.isHotkeyEnabled) return;

      // 检查是否匹配快捷键
      if (this.matchesHotkey(e, this.defaultHotkey)) {
        e.preventDefault();
        this.launchReader();
      }
    };

    // 添加新监听器
    document.addEventListener('keydown', this.globalHotkeyListener);
  }

  /**
   * 更新auto模式快捷键监听器
   */
  private updateAutoHotkey(): void {
    // 移除旧的监听器
    if (this.autoHotkeyListener) {
      document.removeEventListener('keydown', this.autoHotkeyListener);
    }

    // 创建新的监听器
    this.autoHotkeyListener = (e: KeyboardEvent) => {
      if (!this.isHotkeyEnabled) return;

      // 检查是否匹配快捷键
      if (this.matchesHotkey(e, this.autoHotkey)) {
        e.preventDefault();
        this.launchAutoReader();
      }
    };

    // 添加新监听器
    document.addEventListener('keydown', this.autoHotkeyListener);
  }

  /**
   * 检查键盘事件是否匹配指定的快捷键
   */
  private matchesHotkey(e: KeyboardEvent, hotkey: string): boolean {
    const parts = hotkey.toLowerCase().split('+');
    const key = parts.pop() || '';
    
    // 检查修饰键
    const altRequired = parts.includes('alt');
    const ctrlRequired = parts.includes('ctrl') || parts.includes('control');
    const shiftRequired = parts.includes('shift');
    const metaRequired = parts.includes('meta') || parts.includes('cmd');
    
    // 检查修饰键状态
    if (altRequired && !e.altKey) return false;
    if (ctrlRequired && !e.ctrlKey) return false;
    if (shiftRequired && !e.shiftKey) return false;
    if (metaRequired && !e.metaKey) return false;
    
    // 检查是否有多余的修饰键
    if (!altRequired && e.altKey) return false;
    if (!ctrlRequired && e.ctrlKey) return false;
    if (!shiftRequired && e.shiftKey) return false;
    if (!metaRequired && e.metaKey) return false;
    
    // 检查按键
    return e.code.toLowerCase() === key.toLowerCase() || 
           e.key.toLowerCase() === key.toLowerCase();
  }

  /**
   * 启动阅读器
   */
  private launchReader(): void {
    // 检查是否已有活动实例
    const activeReaders = this.getAllReaders().filter(reader => !reader.isDestroyed);
    
    if (activeReaders.length > 0) {
      // 如果已有活动实例，获取选中文本并设置到第一个实例
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed) {
        const selectedText = selection.toString().trim();
        if (selectedText.length > 0) {
          activeReaders[0].setText(selectedText);
          activeReaders[0].startReading();
          return;
        }
      }
      
      // 如果没有选中文本，切换第一个实例的播放状态
      const status = activeReaders[0].getStatus();
      if (status.isPlaying) {
        activeReaders[0].pauseReading();
      } else {
        activeReaders[0].startReading();
      }
    } else {
      // 创建新实例
      this.createReader('global-reader', {
        position: 'top',
        theme: 'auto',
        autoStart: true
      });
    }
  }

  /**
   * 启动auto模式阅读器
   */
  private launchAutoReader(): void {
    // 获取选中文本
    const selection = window.getSelection();
    const selectedText = selection && !selection.isCollapsed ? selection.toString().trim() : '';
    
    if (selectedText.length > 0) {
      // 创建auto模式实例
      this.createReader('auto-reader', {
        position: 'center',
        theme: 'auto',
        autoMode: true,
        autoStart: true,
        showControls: false
      }).setText(selectedText);
    } else {
      // 如果没有选中文本，使用页面正文
      const bodyText = document.body.innerText || document.body.textContent || '';
      if (bodyText) {
        // 创建auto模式实例
        this.createReader('auto-reader', {
          position: 'center',
          theme: 'auto',
          autoMode: true,
          autoStart: true,
          showControls: false
        }).setText(bodyText);
      }
    }
  }
}

/**
 * 获取全局阅读器管理器实例
 */
export const getADHDReaderManager = (): ADHDReaderManager => {
  return ADHDReaderManager.getInstance();
};

/**
 * 快速启动全局阅读器
 */
export const launchADHDReader = (options?: ADHDReaderOptions): ADHDReader => {
  const manager = getADHDReaderManager();
  return manager.createReader('quick-reader', options);
};

/**
 * 设置全局快捷键
 */
export const setGlobalHotkey = (hotkey: string): void => {
  const manager = getADHDReaderManager();
  manager.setGlobalHotkey(hotkey);
};

/**
 * 设置auto模式快捷键
 */
export const setAutoHotkey = (hotkey: string): void => {
  const manager = getADHDReaderManager();
  manager.setAutoHotkey(hotkey);
};

/**
 * 启用/禁用全局快捷键
 */
export const setGlobalHotkeyEnabled = (enabled: boolean): void => {
  const manager = getADHDReaderManager();
  manager.setHotkeyEnabled(enabled);
};