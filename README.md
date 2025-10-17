# ADHD Reader

一个用于提升专注力的「逐词阅读」组件库。选中文本或直接读取页面文本，按设定节奏逐词显示，帮助专注和理解。

## 功能特点

- 逐词显示：支持选中文本或整页文本逐词播放
- CJK 分词：优先使用 `Intl.Segmenter`，兼容中文/日文/韩文/英文
- 可控节奏：毫秒粒度调节速度，播放/暂停/重置
- 主题与位置：`light`/`dark`/`auto`，`top`/`bottom`/`center`
- 键盘快捷键：空格 播放/暂停，Esc 关闭，R 重置
- 全局热键：默认 `Alt+R`，可自定义与禁用
- 样式可定制：容器/文字/控制区支持内联自定义样式
- 回调钩子：单词变更、开始、暂停、完成

## 安装

```bash
pnpm add adhd-reader
# 或
npm install adhd-reader
# 或
yarn add adhd-reader
```

## 快速开始

```ts
import { ADHDReader } from 'adhd-reader';
import 'adhd-reader/styles'; // 引入内置样式

// 基本用法：实例化后，选中文本即会出现控制面板
const reader = new ADHDReader({
  position: 'top',      // top | bottom | center
  theme: 'auto',        // light | dark | auto
  speed: 300,           // 每个词/片段显示时长（毫秒）
  showControls: true,
});

// 程序化控制
reader.setText('这是一段将被逐词显示的文本');
reader.startReading();
```

更多用法：

```ts
// 自定义容器与样式
const reader = new ADHDReader({
  container: '#reading-container',
  customStyles: {
    container: { maxWidth: '60%' },
    wordDisplay: { fontSize: '28px', fontWeight: '600' },
    controls: { justifyContent: 'space-between' },
  },
  onWordChange: (word, index, total) => {
    console.log('当前词：', word, index + 1, '/', total);
  },
  onStart: () => console.log('开始'),
  onPause: () => console.log('暂停'),
  onComplete: () => console.log('完成'),
});
```

## 全局管理与热键

库内置一个全局管理器，默认开启热键 `Alt+R`：

```ts
import {
  getADHDReaderManager,
  launchADHDReader,
  setGlobalHotkey,
  setGlobalHotkeyEnabled,
} from 'adhd-reader';
import 'adhd-reader/styles';

// 修改全局热键（默认 Alt+R）
setGlobalHotkey('Ctrl+Shift+R');

// 启用/禁用全局热键
setGlobalHotkeyEnabled(true);

// 快速创建一个阅读器（自动从当前选区取文本，autoStart 可触发立即播放）
const r = launchADHDReader({ position: 'top', theme: 'auto', autoStart: true });

// 也可获取管理器做更多控制
const manager = getADHDReaderManager();
console.log(manager.getGlobalHotkey());
```

按下全局热键（默认 Alt+R）时：
- 若有选中文本：将其送入已存在的阅读器并开始/切换播放
- 若无实例存在：创建一个默认实例并尝试读取页面文本

## API 概览

### ADHDReaderOptions

```ts
type ADHDReaderOptions = {
  container?: string | HTMLElement;            // 挂载容器，默认 'body'
  position?: 'top' | 'bottom' | 'center';      // 位置，默认 'top'
  theme?: 'light' | 'dark' | 'auto';           // 主题，默认 'auto'
  customStyles?: {                              // 内联样式覆盖
    container?: Partial<CSSStyleDeclaration>;
    wordDisplay?: Partial<CSSStyleDeclaration>;
    controls?: Partial<CSSStyleDeclaration>;
  };
  speed?: number;                               // 每词/片段显示毫秒，默认 300
  autoStart?: boolean;                          // 是否自动开始，默认 false
  showControls?: boolean;                       // 是否显示控制按钮，默认 true
  language?: string[];                          // Intl.Segmenter 语言优先级，默认 ['zh','ja','ko','en']
  onWordChange?: (word: string, index: number, total: number) => void;
  onStart?: () => void;
  onPause?: () => void;
  onComplete?: () => void;
}
```

### ADHDReader 实例方法

- `setText(text: string)`: 设置需要阅读的文本
- `startReading()`: 开始阅读；无文本时会尝试读取整页文本
- `pauseReading()`: 暂停阅读
- `resetReading()`: 重置阅读进度并清空显示
- `setSpeed(ms: number)`: 设置每个词/片段显示时长（毫秒）
- `getStatus(): { isPlaying, currentIndex, totalWords, currentWord, speed }`
- `destroy()`: 销毁实例，移除事件与 DOM

### 全局管理（reader-manager）

- `getADHDReaderManager(): ADHDReaderManager`
- `launchADHDReader(options?: ADHDReaderOptions): ADHDReader`
- `setGlobalHotkey(hotkey: string): void`（例如 `Alt+R`, `Ctrl+Shift+R`）
- `setGlobalHotkeyEnabled(enabled: boolean): void`

## 样式与主题

- 通过 `import 'adhd-reader/styles'` 引入内置样式（导出为 `dist/adhd-reader.css`）
- 主题：`light` / `dark` / `auto`（自动跟随系统颜色偏好）
- 位置：`top` / `bottom` / `center`
- 细节样式可用 `customStyles` 覆盖容器、词显示、控制区样式

## 键盘快捷键

- 空格：开始/暂停
- Esc：关闭阅读器
- R：重置阅读
- Alt+R：全局热键（可自定义/禁用）

## 浏览器支持

- 现代浏览器（建议 Chrome 87+ / Firefox 78+ / Safari 14+ / Edge 88+）
- 可用时使用 `Intl.Segmenter` 提升 CJK 分词效果；无该 API 时自动回退正则分段

## 开发与构建

- 本地开发：`pnpm dev`
- 生产构建：`pnpm build`
- 打包为库：`pnpm build:lib`（产物位于 `dist/`，包含 `index.js` 与样式导出）

## 许可

MIT

