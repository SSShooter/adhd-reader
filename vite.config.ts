import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig(({ mode }) => {
  // 库构建模式
  if (mode === 'lib') {
    return {
      build: {
        lib: {
          entry: resolve(__dirname, 'src/lib/index.ts'),
          name: 'ADHDReader',
          fileName: 'index',
          formats: ['es']
        },
        rollupOptions: {
          external: [],
          output: {
            globals: {}
          }
        },
        cssCodeSplit: false
      }
    };
  }
  
  // 默认开发模式
  return {
    root: resolve(__dirname),
    base: './',
    build: {
      outDir: 'dist',
      emptyOutDir: true
    }
  };
});