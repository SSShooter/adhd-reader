import './style.css'

// 定义类型
interface WordSegment {
  word: string;
  startTime: number;
  endTime: number;
}

class ADHDReader {
  private wordDisplay: HTMLElement | null;
  private startBtn: HTMLButtonElement | null;
  private pauseBtn: HTMLButtonElement | null;
  private resetBtn: HTMLButtonElement | null;
  private speedSlider: HTMLInputElement | null;
  private speedValue: HTMLSpanElement | null;
  private sampleParagraph: HTMLElement | null;
  
  private words: string[] = [];
  private currentIndex: number = 0;
  private isPlaying: boolean = false;
  private intervalId: number | null = null;
  private speed: number = 300; // 默认300ms每个词
  
  constructor() {
    // 初始化DOM元素引用
    this.wordDisplay = document.getElementById('word-display');
    this.startBtn = document.getElementById('start-btn') as HTMLButtonElement;
    this.pauseBtn = document.getElementById('pause-btn') as HTMLButtonElement;
    this.resetBtn = document.getElementById('reset-btn') as HTMLButtonElement;
    this.speedSlider = document.getElementById('speed-slider') as HTMLInputElement;
    this.speedValue = document.getElementById('speed-value') as HTMLSpanElement;
    this.sampleParagraph = document.getElementById('sample-paragraph');
    
    // 初始化事件监听器
    this.initEventListeners();
    
    // 初始化按钮状态
    this.updateButtonStates();
  }
  
  private initEventListeners(): void {
    // 开始按钮
    this.startBtn?.addEventListener('click', () => this.startReading());
    
    // 暂停按钮
    this.pauseBtn?.addEventListener('click', () => this.pauseReading());
    
    // 重置按钮
    this.resetBtn?.addEventListener('click', () => this.resetReading());
    
    // 速度滑块
    this.speedSlider?.addEventListener('input', (e) => {
      const target = e.target as HTMLInputElement;
      this.speed = parseInt(target.value);
      this.speedValue && (this.speedValue.textContent = `${this.speed}ms`);
      
      // 如果正在播放，重新启动以应用新速度
      if (this.isPlaying) {
        this.pauseReading();
        this.startReading();
      }
    });
    
    // 文本选择事件
    document.addEventListener('mouseup', () => this.handleTextSelection());
    
    // 触摸设备上的文本选择事件
    document.addEventListener('touchend', () => {
      // 延迟处理，确保选择完成
      setTimeout(() => this.handleTextSelection(), 100);
    });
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
    }
  }
  
  private segmentText(text: string): string[] {
    // 检查浏览器是否支持Intl.Segmenter API（用于CJK分词）
    if ('Segmenter' in Intl) {
      try {
        // 创建分词器，支持中文、日文、韩文
        const segmenter = new Intl.Segmenter(['zh', 'ja', 'ko'], { granularity: 'word' });
        const segments = Array.from(segmenter.segment(text));
        
        // 提取词语，过滤掉纯空格
        return segments
          .map(segment => segment.segment)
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
  
  private startReading(): void {
    if (this.words.length === 0) {
      // 如果没有选中文本，使用示例文本
      const sampleText = this.sampleParagraph?.textContent || '';
      if (sampleText) {
        this.processText(sampleText);
      } else {
        return; // 没有可读的文本
      }
    }
    
    this.isPlaying = true;
    this.updateButtonStates();
    
    // 添加活动状态样式
    this.wordDisplay?.classList.add('active');
    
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
  
  private pauseReading(): void {
    this.isPlaying = false;
    this.updateButtonStates();
    
    // 移除活动状态样式
    this.wordDisplay?.classList.remove('active');
    
    // 清除定时器
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
  
  private resetReading(): void {
    this.pauseReading();
    this.currentIndex = 0;
    
    // 清空显示
    if (this.wordDisplay) {
      this.wordDisplay.textContent = '';
    }
  }
  
  private completeReading(): void {
    this.pauseReading();
    
    // 显示完成消息
    if (this.wordDisplay) {
      this.wordDisplay.textContent = '阅读完成！';
      setTimeout(() => {
        this.wordDisplay.textContent = '';
      }, 2000);
    }
  }
  
  private displayWord(index: number): void {
    if (this.wordDisplay && index >= 0 && index < this.words.length) {
      this.wordDisplay.textContent = this.words[index];
    }
  }
  
  private updateButtonStates(): void {
    if (this.startBtn) {
      this.startBtn.disabled = this.isPlaying;
    }
    
    if (this.pauseBtn) {
      this.pauseBtn.disabled = !this.isPlaying;
    }
    
    if (this.resetBtn) {
      this.resetBtn.disabled = this.words.length === 0;
    }
  }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
  new ADHDReader();
});
