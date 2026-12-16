import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5176, // 统一入口端口，浏览器打开 http://localhost:5176
    // 用 Vite 自带的反向代理替代 nginx，路径原样转发（不要 rewrite）
    proxy: {
      '/sup':   { target: 'http://127.0.0.1:5173', ws: true }, // 监督员端
      '/grid':  { target: 'http://127.0.0.1:5174', ws: true }, // 网格员端
      '/admin': { target: 'http://127.0.0.1:5175', ws: true }, // 管理员端（决策者大屏已内嵌在其页面内）
    },
  },
})
