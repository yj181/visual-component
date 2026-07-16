/**
 * 主题系统
 *
 * 设计令牌（design tokens）以 CSS 变量形式挂在 :root 上，
 * 组件的 <style> 与默认 props 都引用 var(--vcl-*)，切换主题即修改变量。
 *
 * CSS 自定义属性会穿透 Vue scoped 样式继承，因此无需 :deep。
 *
 * 注意：白色文字（accent 按钮上的 color:#fff）用 --vcl-color-on-accent，
 * 在所有主题里恒为 #fff；而白色背景用 --vcl-bg-base（随主题变）。
 */

export type ThemeName = 'light' | 'dark' | 'green'

export interface ThemeTokens {
  '--vcl-color-primary': string
  '--vcl-color-success': string
  '--vcl-color-warning': string
  '--vcl-color-danger': string
  '--vcl-color-info': string
  '--vcl-text-primary': string
  '--vcl-text-regular': string
  '--vcl-text-secondary': string
  '--vcl-text-placeholder': string
  '--vcl-border-base': string
  '--vcl-border-light': string
  '--vcl-border-lighter': string
  '--vcl-bg-base': string
  '--vcl-bg-page': string
  '--vcl-fill': string
  '--vcl-fill-light': string
  '--vcl-color-on-accent': string
  '--vcl-primary-tint': string
  '--vcl-danger-bg': string
  '--vcl-warning-bg': string
  '--vcl-success-bg': string
  '--vcl-info-bg': string
}

const light: ThemeTokens = {
  '--vcl-color-primary': '#409eff',
  '--vcl-color-success': '#67c23a',
  '--vcl-color-warning': '#e6a23c',
  '--vcl-color-danger': '#f56c6c',
  '--vcl-color-info': '#909399',
  '--vcl-text-primary': '#303133',
  '--vcl-text-regular': '#606266',
  '--vcl-text-secondary': '#909399',
  '--vcl-text-placeholder': '#c0c4cc',
  '--vcl-border-base': '#dcdfe6',
  '--vcl-border-light': '#ebeef5',
  '--vcl-border-lighter': '#f0f0f0',
  '--vcl-bg-base': '#ffffff',
  '--vcl-bg-page': '#f5f7fa',
  '--vcl-fill': '#fafafa',
  '--vcl-fill-light': '#f5f7fa',
  '--vcl-color-on-accent': '#ffffff',
  '--vcl-primary-tint': '#ecf5ff',
  '--vcl-danger-bg': '#fef0f0',
  '--vcl-warning-bg': '#fdf6ec',
  '--vcl-success-bg': '#f0f9eb',
  '--vcl-info-bg': '#f4f4f5',
}

const dark: ThemeTokens = {
  '--vcl-color-primary': '#409eff',
  '--vcl-color-success': '#67c23a',
  '--vcl-color-warning': '#e6a23c',
  '--vcl-color-danger': '#f56c6c',
  '--vcl-color-info': '#909399',
  '--vcl-text-primary': '#e5eaf3',
  '--vcl-text-regular': '#cfd3dc',
  '--vcl-text-secondary': '#a3a6ad',
  '--vcl-text-placeholder': '#8d9095',
  '--vcl-border-base': '#4c4d4f',
  '--vcl-border-light': '#414243',
  '--vcl-border-lighter': '#363637',
  '--vcl-bg-base': '#1d1e1f',
  '--vcl-bg-page': '#141414',
  '--vcl-fill': '#262727',
  '--vcl-fill-light': '#262727',
  '--vcl-color-on-accent': '#ffffff',
  '--vcl-primary-tint': '#18222c',
  '--vcl-danger-bg': '#2a1a1a',
  '--vcl-warning-bg': '#2a261a',
  '--vcl-success-bg': '#1a2a1a',
  '--vcl-info-bg': '#262727',
}

const green: ThemeTokens = {
  '--vcl-color-primary': '#16a085',
  '--vcl-color-success': '#27ae60',
  '--vcl-color-warning': '#f39c12',
  '--vcl-color-danger': '#e74c3c',
  '--vcl-color-info': '#7f8c8d',
  '--vcl-text-primary': '#2c3e50',
  '--vcl-text-regular': '#57606f',
  '--vcl-text-secondary': '#95a5a6',
  '--vcl-text-placeholder': '#bdc3c7',
  '--vcl-border-base': '#d5dbdb',
  '--vcl-border-light': '#eaecee',
  '--vcl-border-lighter': '#f4f6f6',
  '--vcl-bg-base': '#ffffff',
  '--vcl-bg-page': '#eef2f1',
  '--vcl-fill': '#f7f9f8',
  '--vcl-fill-light': '#eef2f1',
  '--vcl-color-on-accent': '#ffffff',
  '--vcl-primary-tint': '#e8f5f2',
  '--vcl-danger-bg': '#fdeeec',
  '--vcl-warning-bg': '#fdf3e3',
  '--vcl-success-bg': '#eafaf1',
  '--vcl-info-bg': '#f0f2f3',
}

export const themes: Record<ThemeName, ThemeTokens> = { light, dark, green }

export const themeOptions: { value: ThemeName; label: string }[] = [
  { value: 'light', label: '默认亮色' },
  { value: 'dark', label: '暗色' },
  { value: 'green', label: '墨绿' },
]

const STORAGE_KEY = 'vcl-theme'

/** 应用主题到 :root */
export function applyTheme(name: ThemeName) {
  const tokens = themes[name] || light
  const root = document.documentElement
  for (const [k, v] of Object.entries(tokens)) {
    root.style.setProperty(k, v)
  }
}

/** 读取并应用持久化的主题（默认 light） */
export function initTheme(): ThemeName {
  const saved = (localStorage.getItem(STORAGE_KEY) as ThemeName) || 'light'
  applyTheme(saved)
  return saved
}

/** 切换并持久化主题 */
export function setTheme(name: ThemeName) {
  applyTheme(name)
  localStorage.setItem(STORAGE_KEY, name)
}
