/**
 * ADHD Reader - 帮助ADHD用户专注阅读的库
 * 
 * @author ADHD Reader Team
 * @version 1.0.0
 */

// 导出核心类和接口
export { ADHDReader, createADHDReader, type ADHDReaderOptions, type WordSegment } from './adhd-reader';

// 导出全局管理器
export { 
  ADHDReaderManager, 
  getADHDReaderManager, 
  launchADHDReader, 
  setGlobalHotkey, 
  setAutoHotkey,
  setGlobalHotkeyEnabled 
} from './reader-manager';

// 导入CSS样式
import './adhd-reader.css';

// 默认导出
export { default } from './adhd-reader';