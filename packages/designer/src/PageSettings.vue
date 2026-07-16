<script setup lang="ts">
/**
 * 页面设置面板
 */
import { ref } from 'vue'
import { themeOptions, type ThemeName } from '@vcl/components'
import { useI18n } from './i18n'
import { useModalA11y } from './composables/useModalA11y'

const { t } = useI18n()

interface PageSettings {
  title: string
  backgroundColor: string
  pageWidth: string
  padding: string
}

const props = defineProps<{
  theme?: ThemeName
}>()
const emit = defineEmits<{
  (e: 'update', settings: PageSettings): void
  (e: 'update:theme', theme: ThemeName): void
  (e: 'close'): void
}>()

const localSettings = defineModel<PageSettings>({ required: true })

const open = ref(true)
useModalA11y(open, () => emit('close'))

function onThemeChange(e: Event) {
  emit('update:theme', (e.target as HTMLSelectElement).value as ThemeName)
}
</script>

<template>
  <div
    class="vcl-settings-modal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="vcl-settings-title"
    data-vcl-modal
    @click.self="$emit('close')"
  >
    <div class="vcl-settings-modal__content">
      <div class="vcl-settings-modal__header">
        <h3 id="vcl-settings-title">{{ t('pageSettings.title') }}</h3>
        <button class="vcl-settings-modal__close" :aria-label="t('common.close')" @click="$emit('close')">×</button>
      </div>
      <div class="vcl-settings-modal__body">
        <div class="vcl-settings-field">
          <label>{{ t('pageSettings.pageTitle') }}</label>
          <input
            type="text"
            v-model="localSettings.title"
            :placeholder="t('pageSettings.pageTitlePh')"
            @input="emit('update', localSettings)"
          />
        </div>
        <div class="vcl-settings-field">
          <label>{{ t('pageSettings.bgColor') }}</label>
          <div class="vcl-color-row">
            <input type="color" v-model="localSettings.backgroundColor" @input="emit('update', localSettings)" />
            <input type="text" v-model="localSettings.backgroundColor" @input="emit('update', localSettings)" />
          </div>
        </div>
        <div class="vcl-settings-field">
          <label>{{ t('pageSettings.pageWidth') }}</label>
          <select v-model="localSettings.pageWidth" @change="emit('update', localSettings)">
            <option value="100%">{{ t('pageSettings.widthAuto') }}</option>
            <option value="1200px">1200px</option>
            <option value="960px">960px</option>
            <option value="768px">768px</option>
          </select>
        </div>
        <div class="vcl-settings-field">
          <label>{{ t('pageSettings.padding') }}</label>
          <input
            type="text"
            v-model="localSettings.padding"
            :placeholder="t('pageSettings.paddingPh')"
            @input="emit('update', localSettings)"
          />
        </div>
        <div class="vcl-settings-field">
          <label>{{ t('pageSettings.theme') }}</label>
          <select :value="theme" @change="onThemeChange">
            <option v-for="opt in themeOptions" :key="opt.value" :value="opt.value">{{ t('theme.' + opt.value, opt.label) }}</option>
          </select>
        </div>

        <!-- 预览 -->
        <div class="vcl-settings-preview">
          <div class="vcl-settings-preview__label">{{ t('pageSettings.preview') }}</div>
          <div
            class="vcl-settings-preview__box"
            :style="{
              backgroundColor: localSettings.backgroundColor,
              padding: localSettings.padding,
            }"
          >
            <div
              class="vcl-settings-preview__page"
              :style="{ width: localSettings.pageWidth === '100%' ? '100%' : localSettings.pageWidth }"
            >
              <div style="height: 40px; background: #f0f5ff; border-radius: 4px; display: flex; align-items: center; justify-content: center; color: #409eff; font-size: 12px">{{ t('pageSettings.previewContent') }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.vcl-settings-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.vcl-settings-modal__content {
  background: var(--vcl-bg-base);
  border-radius: 8px;
  width: 450px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}
.vcl-settings-modal__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--vcl-border-light);
}
.vcl-settings-modal__header h3 {
  margin: 0;
  font-size: 16px;
  color: var(--vcl-text-primary);
}
.vcl-settings-modal__close {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: var(--vcl-text-secondary);
}
.vcl-settings-modal__body {
  padding: 20px;
}
.vcl-settings-field {
  margin-bottom: 16px;
}
.vcl-settings-field label {
  display: block;
  font-size: 13px;
  color: var(--vcl-text-regular);
  margin-bottom: 6px;
}
.vcl-settings-field input[type="text"],
.vcl-settings-field select {
  width: 100%;
  height: 32px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  padding: 0 8px;
  font-size: 13px;
  box-sizing: border-box;
}
.vcl-settings-field input[type="text"]:focus,
.vcl-settings-field select:focus {
  border-color: var(--vcl-color-primary);
  outline: none;
}
.vcl-color-row {
  display: flex;
  gap: 8px;
  align-items: center;
}
.vcl-color-row input[type="color"] {
  width: 36px;
  height: 32px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  padding: 2px;
  cursor: pointer;
}
.vcl-color-row input[type="text"] {
  flex: 1;
}
.vcl-settings-preview {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--vcl-border-light);
}
.vcl-settings-preview__label {
  font-size: 13px;
  color: var(--vcl-text-secondary);
  margin-bottom: 8px;
}
.vcl-settings-preview__box {
  background: var(--vcl-fill-light);
  border-radius: 4px;
  padding: 12px;
  min-height: 80px;
}
.vcl-settings-preview__page {
  background: var(--vcl-bg-base);
  border-radius: 4px;
  padding: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}
</style>
