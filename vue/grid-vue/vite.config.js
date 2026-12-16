import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  base: '/grid/',         // 必须和 nginx 里的子路径一致
  server: {
    port: 5174,           // 固定端口，供 nginx 转发
  },
})
