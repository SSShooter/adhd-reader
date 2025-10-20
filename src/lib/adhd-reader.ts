/**
 * ADHD Reader - 帮助ADHD用户专注阅读的库
 * 
 * @author ADHD Reader Team
 * @version 1.0.0
 */

export interface ADHDReaderOptions {
  // 容器选择器
  container?: string | HTMLElement;
  
  // 显示位置
  position?: 'top' | 'bottom' | 'center';
  
  // 主题
  theme?: 'light' | 'dark' | 'auto';
  
  // 自定义样式
  customStyles?: {
    container?: Partial<CSSStyleDeclaration>;
    wordDisplay?: Partial<CSSStyleDeclaration>;
    controls?: Partial<CSSStyleDeclaration>;
  };
  
  // 阅读速度（毫秒/词）
  speed?: number;
  
  // 是否自动开始
  autoStart?: boolean;
  
  // 是否显示控制按钮
  showControls?: boolean;
  
  // 是否启用自动模式（无按钮，播放完成后自动关闭）
  autoMode?: boolean;
  
  // 语言设置（用于分词）
  language?: string[];
  
  // 回调函数
  onWordChange?: (word: string, index: number, total: number) => void;
  onStart?: () => void;
  onPause?: () => void;
  onComplete?: () => void;
}

export interface WordSegment {
  word: string;
  startTime: number;
  endTime: number;
}

/**
 * ADHD阅读器类
 */
export class ADHDReader {
  private container!: HTMLElement;
  private wordDisplay!: HTMLElement;
  private controls!: HTMLElement;
  private startBtn!: HTMLButtonElement;
  private autoStartToggle!: HTMLInputElement;
  private autoStartLabel!: HTMLLabelElement;
  private resetBtn!: HTMLButtonElement;
  private closeBtn!: HTMLButtonElement;
  private speedSlider!: HTMLInputElement;
  private speedValue!: HTMLSpanElement;
  
  private words: string[] = [];
  private currentIndex: number = 0;
  private isPlaying: boolean = false;
  private intervalId: number | null = null;
  private speed: number = 200; // 默认200ms每个词
  
  private options: Required<ADHDReaderOptions>;
  public isDestroyed: boolean = false; // 添加销毁状态标记
  
  constructor(options: ADHDReaderOptions = {}) {
    // 设置默认选项
    this.options = {
      container: options.container || 'body',
      position: options.position || 'top',
      theme: options.theme || 'auto',
      customStyles: {
        container: {},
        wordDisplay: {},
        controls: {},
        ...options.customStyles
      },
      speed: options.speed || 200,
      autoStart: options.autoStart || false,
      showControls: options.showControls !== false, // 默认为true
      autoMode: options.autoMode || false, // 默认为false
      language: options.language || ['zh', 'ja', 'ko', 'en'],
      onWordChange: options.onWordChange || (() => {}),
      onStart: options.onStart || (() => {}),
      onPause: options.onPause || (() => {}),
      onComplete: options.onComplete || (() => {})
    };
    
    this.speed = this.options.speed;
    
    // 初始化
    this.init();
  }
  
  private init(): void {
    // 获取或创建容器
    this.container = this.getOrCreateContainer();
    
    // 创建UI元素
    this.createUIElements();
    
    // 应用样式
    this.applyStyles();
    
    // 初始化事件监听器
    this.initEventListeners();
    
    // 初始化按钮状态
    this.updateButtonStates();
    
    // 如果设置了自动开始或auto模式，尝试获取选中文本并开始阅读
    if (this.options.autoStart || this.options.autoMode) {
      setTimeout(() => {
        if (!this.isPlaying) {
          this.startReading();
        }
      }, 1000);
    }
  }
  
  private getOrCreateContainer(): HTMLElement {
    let container: HTMLElement;
    
    if (typeof this.options.container === 'string') {
      container = document.querySelector(this.options.container) as HTMLElement;
      if (!container) {
        throw new Error(`容器元素未找到: ${this.options.container}`);
      }
    } else if (this.options.container instanceof HTMLElement) {
      container = this.options.container;
    } else {
      throw new Error('无效的容器选项');
    }
    
    return container;
  }
  
  private createUIElements(): void {
    // 创建主容器
    const readerContainer = document.createElement('div');
    readerContainer.className = 'adhd-reader-container';
    
    // 创建词显示区域
    this.wordDisplay = document.createElement('div');
    this.wordDisplay.className = 'adhd-word-display';
    
    // 创建控制区域
    this.controls = document.createElement('div');
    this.controls.className = 'adhd-controls';
    
    // 创建控制按钮
    this.startBtn = document.createElement('button');
    this.startBtn.className = 'adhd-control-btn adhd-start-btn';
    this.startBtn.textContent = '开始阅读';
    
    // 已移除暂停按钮（使用空格键仍可暂停/继续）
    
    this.resetBtn = document.createElement('button');
    this.resetBtn.className = 'adhd-control-btn adhd-reset-btn';
    this.resetBtn.textContent = '重置';
    
    // 创建关闭按钮
    this.closeBtn = document.createElement('button');
    this.closeBtn.className = 'adhd-control-btn adhd-close-btn';
    this.closeBtn.textContent = '✕';
    this.closeBtn.title = '关闭阅读器 (Esc)';
    
    // 创建速度控制
    const speedControl = document.createElement('div');
    speedControl.className = 'adhd-speed-control';
    
    const speedLabel = document.createElement('label');
    speedLabel.textContent = '阅读速度:';
    speedLabel.setAttribute('for', 'adhd-speed-slider');
    
    this.speedSlider = document.createElement('input');
    this.speedSlider.type = 'range';
    this.speedSlider.id = 'adhd-speed-slider';
    this.speedSlider.min = '50';
    this.speedSlider.max = '1000';
    this.speedSlider.value = this.speed.toString();
    this.speedSlider.step = '50';
    
    this.speedValue = document.createElement('span');
    this.speedValue.className = 'adhd-speed-value';
    this.speedValue.textContent = `${this.speed}ms`;
    
    speedControl.appendChild(speedLabel);
    speedControl.appendChild(this.speedSlider);
    speedControl.appendChild(this.speedValue);
    
    // 自动开始开关
    const autoStartWrapper = document.createElement('div');
    autoStartWrapper.className = 'adhd-autostart-control';
    this.autoStartToggle = document.createElement('input');
    this.autoStartToggle.type = 'checkbox';
    this.autoStartToggle.id = 'adhd-autostart-toggle';
    this.autoStartToggle.checked = !!this.options.autoStart;
    this.autoStartLabel = document.createElement('label');
    this.autoStartLabel.setAttribute('for', 'adhd-autostart-toggle');
    this.autoStartLabel.textContent = '自动开始';
    autoStartWrapper.appendChild(this.autoStartToggle);
    autoStartWrapper.appendChild(this.autoStartLabel);
    
    // 组装控制区域
    // 在auto模式下不显示任何控制按钮
    if (this.options.showControls && !this.options.autoMode) {
      this.controls.appendChild(this.startBtn);
      this.controls.appendChild(autoStartWrapper);
      this.controls.appendChild(this.resetBtn);
      this.controls.appendChild(speedControl);
      this.controls.appendChild(this.closeBtn);
    }
    
    // 组装主容器
    readerContainer.appendChild(this.wordDisplay);
    // 在auto模式下不添加控制区域
    if (this.options.showControls && !this.options.autoMode) {
      readerContainer.appendChild(this.controls);
    }
    
    // 添加到页面
    this.container.appendChild(readerContainer);
  }
  
  private applyStyles(): void {
    // 应用主题
    this.applyTheme();
    
    // 应用位置
    this.applyPosition();
    
    // 应用自定义样式
    this.applyCustomStyles();
  }
  
  private applyTheme(): void {
    const readerContainer = this.container.querySelector('.adhd-reader-container') as HTMLElement;
    if (!readerContainer) return;
    
    // 添加主题类
    readerContainer.classList.add(`adhd-theme-${this.options.theme}`);
    
    // 如果是自动主题，检测系统偏好
    if (this.options.theme === 'auto') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      readerContainer.classList.toggle('adhd-theme-dark', prefersDark);
      readerContainer.classList.toggle('adhd-theme-light', !prefersDark);
    }
  }
  
  private applyPosition(): void {
    const readerContainer = this.container.querySelector('.adhd-reader-container') as HTMLElement;
    if (!readerContainer) return;
    
    // 添加位置类
    readerContainer.classList.add(`adhd-position-${this.options.position}`);
  }
  
  private applyCustomStyles(): void {
    const readerContainer = this.container.querySelector('.adhd-reader-container') as HTMLElement;
    const wordDisplay = this.container.querySelector('.adhd-word-display') as HTMLElement;
    const controls = this.container.querySelector('.adhd-controls') as HTMLElement;
    
    if (this.options.customStyles.container && readerContainer) {
      Object.assign(readerContainer.style, this.options.customStyles.container);
    }
    
    if (this.options.customStyles.wordDisplay && wordDisplay) {
      Object.assign(wordDisplay.style, this.options.customStyles.wordDisplay);
    }
    
    if (this.options.customStyles.controls && controls) {
      Object.assign(controls.style, this.options.customStyles.controls);
    }
  }
  
  private initEventListeners(): void {
    // 在auto模式下不添加按钮事件监听器
    if (!this.options.autoMode) {
      // 开始按钮
      this.startBtn.addEventListener('click', () => this.startReading());
      
      // 自动开始开关状态同步
      this.autoStartToggle.addEventListener('change', () => {
        this.options.autoStart = this.autoStartToggle.checked;
      });
      
      // 重置按钮
      this.resetBtn.addEventListener('click', () => this.resetReading());
      
      // 关闭按钮
      this.closeBtn.addEventListener('click', () => this.destroy());
      
      // 速度滑块
      this.speedSlider.addEventListener('input', (e) => {
        const target = e.target as HTMLInputElement;
        this.speed = parseInt(target.value);
        this.speedValue.textContent = `${this.speed}ms`;
        
        // 如果正在播放，重新启动以应用新速度
        if (this.isPlaying) {
          this.pauseReading();
          this.startReading();
        }
      });
    }
    
    // 文本选择事件
    document.addEventListener('mouseup', () => this.handleTextSelection());
    
    // 触摸设备上的文本选择事件
    document.addEventListener('touchend', () => {
      // 延迟处理，确保选择完成
      setTimeout(() => this.handleTextSelection(), 100);
    });
    
    // 键盘快捷键事件
    document.addEventListener('keydown', (e) => this.handleKeyDown(e));
    
    // 监听系统主题变化
    if (this.options.theme === 'auto') {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        const readerContainer = this.container.querySelector('.adhd-reader-container') as HTMLElement;
        if (readerContainer) {
          readerContainer.classList.toggle('adhd-theme-dark', e.matches);
          readerContainer.classList.toggle('adhd-theme-light', !e.matches);
        }
      });
    }
  }
  
  private handleTextSelection(): void {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) return;
    
    const selectedText = selection.toString().trim();
    if (selectedText.length > 0) {
      this.processText(selectedText);
    }
  }
  
  private processText(text: string): void {
    // 重置状态
    this.resetReading();
    
    // 分词处理
    this.words = this.segmentText(text);
    
    // 如果有词，显示第一个词
    if (this.words.length > 0) {
      this.displayWord(0);
      // 自动开始：开启时在弹窗加载后1秒自动播放
      if (this.autoStartToggle && this.autoStartToggle.checked) {
        setTimeout(() => {
          if (!this.isPlaying && this.words.length > 0) {
            this.startReading();
          }
        }, 1000);
      }
    }
  }
  
  private segmentText(text: string): string[] {
    // 检查浏览器是否支持Intl.Segmenter API（用于CJK分词）
    if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
      try {
        // 创建分词器，支持指定语言
        const segmenter = new (Intl as any).Segmenter(this.options.language, { granularity: 'word' });
        const segments = Array.from(segmenter.segment(text));
        
        // 提取词语，过滤掉纯空格
        return segments
          .map((segment: any) => segment.segment)
          .filter(word => word.trim().length > 0);
      } catch (error) {
        console.warn('分词API使用失败，回退到基础分词:', error);
      }
    }
    
    // 回退方案：使用正则表达式进行基础分词
    // 对于CJK字符，保留单个字符
    // 对于拉丁字符，按空格和标点分割
    return text
      .replace(/([^\u4e00-\u9fff\u3040-\u309f\u30a0-\u30ff\uac00-\ud7af]+)/g, ' $1 ')
      .split(/\s+/)
      .filter(word => word.length > 0);
  }
  
  /**
   * 开始阅读
   */
  public startReading(): void {
    if (this.words.length === 0) {
      // 如果没有选中文本，尝试获取页面上的文本
      const selection = window.getSelection();
      const selectedText = selection && !selection.isCollapsed ? selection.toString().trim() : '';
      const sourceText = selectedText || (document.body.innerText || document.body.textContent || '');
      if (sourceText) {
        this.processText(sourceText);
      } else {
        return; // 没有可读的文本
      }
    }
    
    this.isPlaying = true;
    this.updateButtonStates();
    this.options.onStart();
    
    // 添加活动状态样式
    this.wordDisplay.classList.add('adhd-active');
    
    // 开始逐词显示
    this.intervalId = window.setInterval(() => {
      this.currentIndex++;
      
      if (this.currentIndex >= this.words.length) {
        // 阅读完成
        this.completeReading();
      } else {
        this.displayWord(this.currentIndex);
      }
    }, this.speed);
  }
  
  /**
   * 暂停阅读
   */
  public pauseReading(): void {
    this.isPlaying = false;
    this.updateButtonStates();
    this.options.onPause();
    
    // 移除活动状态样式
    this.wordDisplay.classList.remove('adhd-active');
    
    // 清除定时器
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
  
  /**
   * 重置阅读
   */
  public resetReading(): void {
    this.pauseReading();
    this.currentIndex = 0;
    
    // 清空显示
    this.wordDisplay.textContent = '';
  }
  
  /**
   * 设置要阅读的文本
   */
  public setText(text: string): void {
    this.processText(text);
  }
  
  /**
   * 设置阅读速度
   */
  public setSpeed(speed: number): void {
    this.speed = speed;
    this.speedSlider.value = speed.toString();
    this.speedValue.textContent = `${speed}ms`;
    
    // 如果正在播放，重新启动以应用新速度
    if (this.isPlaying) {
      this.pauseReading();
      this.startReading();
    }
  }
  
  /**
   * 获取当前阅读状态
   */
  public getStatus(): {
    isPlaying: boolean;
    currentIndex: number;
    totalWords: number;
    currentWord: string;
    speed: number;
  } {
    return {
      isPlaying: this.isPlaying,
      currentIndex: this.currentIndex,
      totalWords: this.words.length,
      currentWord: this.words[this.currentIndex] || '',
      speed: this.speed
    };
  }
  
  /**
   * 销毁阅读器实例
   */
  public destroy(): void {
    if (this.isDestroyed) return;
    this.isDestroyed = true;
    
    // 停止阅读
    this.resetReading();
    
    // 移除事件监听器
    document.removeEventListener('mouseup', () => this.handleTextSelection());
    document.removeEventListener('touchend', () => {
      setTimeout(() => this.handleTextSelection(), 100);
    });
    document.removeEventListener('keydown', (e) => this.handleKeyDown(e));
    
    // 移除DOM元素
    const readerContainer = this.container.querySelector('.adhd-reader-container');
    if (readerContainer) {
      readerContainer.remove();
    }
  }
  
  /**
   * 处理键盘快捷键
   */
  private handleKeyDown(e: KeyboardEvent): void {
    // 如果焦点在输入框中，不处理快捷键
    const activeElement = document.activeElement;
    if (activeElement && (
      activeElement.tagName === 'INPUT' || 
      activeElement.tagName === 'TEXTAREA' || 
      (activeElement as HTMLElement).contentEditable === 'true'
    )) {
      return;
    }
    
    // 空格键：开始/暂停
    if (e.code === 'Space') {
      e.preventDefault();
      if (this.isPlaying) {
        this.pauseReading();
      } else {
        this.startReading();
      }
    }
    // Escape键：关闭阅读器
    else if (e.code === 'Escape') {
      e.preventDefault();
      this.destroy();
    }
    // R键：重置
    else if (e.code === 'KeyR' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      this.resetReading();
    }
  }
  
  private completeReading(): void {
    this.pauseReading();
    this.options.onComplete();
    
    // 在auto模式下，播放完成后自动关闭
    if (this.options.autoMode) {
      // 短暂显示完成消息
      this.wordDisplay.textContent = '阅读完成！';
      setTimeout(() => {
        this.destroy();
      }, 1000);
    } else {
      // 普通模式下显示完成消息
      this.wordDisplay.textContent = '阅读完成！';
      setTimeout(() => {
        this.wordDisplay.textContent = '';
      }, 2000);
    }
  }
  
  private displayWord(index: number): void {
    if (index >= 0 && index < this.words.length) {
      this.wordDisplay.textContent = this.words[index];
      this.options.onWordChange(this.words[index], index, this.words.length);
    }
  }
  
  private updateButtonStates(): void {
    // 在auto模式下不更新按钮状态
    if (this.options.autoMode) return;
    
    this.startBtn.disabled = this.isPlaying;
    this.resetBtn.disabled = this.words.length === 0;
    // 关闭按钮始终可用
  }
}

/**
 * 快速启动函数
 */
export function createADHDReader(options: ADHDReaderOptions = {}): ADHDReader {
  return new ADHDReader(options);
}

/**
 * 默认导出
 */
export default ADHDReader;
