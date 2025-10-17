# ADHD Reader

一个帮助ADHD用户专注阅读的库，通过逐词闪动显示提高阅读效率。

## 特性

- 🚀 逐词闪动显示，减少分心
- 🎨 可自定义的主题和样式
- ⚙️ 可配置的阅读速度
- 📱 响应式设计，适配各种设备
- ♿ 无障碍设计，支持键盘导航
- 🌙 支持深色/浅色主题切换
- 🎯 多种显示模式（简单、紧凑、最小）

## 安装

```bash
pnpm add adhd-reader
# 或
npm install adhd-reader
# 或
yarn add adhd-reader
```

## 基本用法

```javascript
import { createADHDReader } from 'adhd-reader';
import 'adhd-reader/styles';

// 创建阅读器实例
const reader = createADHDReader({
  container: '#reading-container',
  speed: 300, // 每个单词显示的毫秒数
  theme: 'light',
  mode: 'simple'
});

// 开始阅读
reader.start();
```

## 高级用法

```javascript
import { ADHDReader } from 'adhd-reader';
import 'adhd-reader/styles';

// 创建自定义配置的阅读器
const reader = new ADHDReader({
  container: '#my-container',
  speed: 250,
  theme: 'dark',
  mode: 'compact',
  autoStart: false,
  showControls: true,
  showSpeedControl: true,
  customCSS: `
    .adhd-reader-word {
      font-size: 24px;
      font-weight: bold;
    }
  `
});

// 监听事件
reader.on('wordChange', (word) => {
  console.log('当前单词:', word);
});

reader.on('start', () => {
  console.log('开始阅读');
});

reader.on('pause', () => {
  console.log('暂停阅读');
});

reader.on('end', () => {
  console.log('阅读结束');
});

// 手动设置文本
reader.setText('这是一段示例文本，用于演示ADHD阅读器的功能。');

// 开始阅读
reader.start();
```

## 配置选项

| 选项 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| container | string \| HTMLElement | 'body' | 阅读器容器 |
| speed | number | 300 | 每个单词显示的毫秒数 |
| theme | 'light' \| 'dark' | 'light' | 主题 |
| mode | 'simple' \| 'compact' \| 'minimal' | 'simple' | 显示模式 |
| autoStart | boolean | true | 是否自动开始阅读 |
| showControls | boolean | true | 是否显示控制按钮 |
| showSpeedControl | boolean | true | 是否显示速度控制 |
| customCSS | string | '' | 自定义CSS样式 |

## API 方法

### ADHDReader

| 方法 | 描述 |
|------|------|
| start() | 开始阅读 |
| pause() | 暂停阅读 |
| reset() | 重置阅读器 |
| setText(text: string) | 设置要阅读的文本 |
| setSpeed(speed: number) | 设置阅读速度 |
| setTheme(theme: string) | 设置主题 |
| setMode(mode: string) | 设置显示模式 |
| on(event: string, callback: Function) | 添加事件监听器 |
| off(event: string, callback: Function) | 移除事件监听器 |
| destroy() | 销毁阅读器实例 |

### createADHDReader

便捷函数，用于快速创建ADHDReader实例。

```javascript
const reader = createADHDReader(options);
```

## 事件

| 事件 | 描述 | 回调参数 |
|------|------|----------|
| start | 开始阅读时触发 | - |
| pause | 暂停阅读时触发 | - |
| reset | 重置阅读器时触发 | - |
| wordChange | 单词变化时触发 | 当前单词 |
| end | 阅读结束时触发 | - |

## 主题定制

### 使用内置主题

```javascript
// 浅色主题
reader.setTheme('light');

// 深色主题
reader.setTheme('dark');
```

### 自定义主题

```javascript
const reader = new ADHDReader({
  container: '#my-container',
  customCSS: `
    .adhd-reader-container {
      background-color: #f5f5f5;
      border-radius: 8px;
    }
    
    .adhd-reader-word {
      color: #333;
      font-size: 28px;
    }
    
    .adhd-reader-controls button {
      background-color: #4CAF50;
      color: white;
    }
  `
});
```

## 示例项目

查看 `examples` 目录中的示例项目，了解如何在不同场景下使用ADHD Reader。

## 浏览器支持

- Chrome >= 87
- Firefox >= 78
- Safari >= 14
- Edge >= 88

## 贡献

欢迎贡献代码！请查看 [贡献指南](CONTRIBUTING.md) 了解详细信息。

## 许可证

[MIT](LICENSE)

## 更新日志

查看 [CHANGELOG.md](CHANGELOG.md) 了解版本更新信息。