import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@vcl/renderer': resolve(__dirname, '../packages/renderer/src'),
      '@vcl/components': resolve(__dirname, '../packages/components/src'),
      '@vcl/designer': resolve(__dirname, '../packages/designer/src'),
    },
  },
})
