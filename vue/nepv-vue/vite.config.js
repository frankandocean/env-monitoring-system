import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  //与三端保持一致：统一入口门户通过 /nepv/ 反向代理到本端（vite.config 里配 proxy）
  base: '/nepv/',
  server: {
    port: 8084
  }
})
