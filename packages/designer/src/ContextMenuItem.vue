<script setup lang="ts">
/**
 * 右键上下文菜单
 */
import { onMounted, onUnmounted } from 'vue'

interface MenuItem {
  label: string
  icon?: string
  disabled?: boolean
  action: () => void
}

interface Props {
  x: number
  y: number
  items: MenuItem[]
}

defineProps<Props>()
const emit = defineEmits<{
  (e: 'close'): void
}>()

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
}
onMounted(() => document.addEventListener('keydown', onKeydown))
onUnmounted(() => document.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div
    class="vcl-context-menu"
    role="menu"
    tabindex="-1"
    :style="{ left: `${x}px`, top: `${y}px` }"
    @click.stop
  >
    <div
      v-for="(item, idx) in items"
      :key="idx"
      class="vcl-context-menu__item"
      role="menuitem"
      tabindex="-1"
      :class="{ 'vcl-context-menu__item--disabled': item.disabled }"
      @click="item.disabled ? null : (item.action(), emit('close'))"
    >
      <span v-if="item.icon" class="vcl-context-menu__icon">{{ item.icon }}</span>
      <span>{{ item.label }}</span>
    </div>
  </div>
</template>

<style scoped>
.vcl-context-menu {
  position: fixed;
  background: var(--vcl-bg-base);
  border-radius: 6px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
  padding: 4px 0;
  z-index: 3000;
  min-width: 160px;
}
.vcl-context-menu__item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  font-size: 13px;
  cursor: pointer;
  color: var(--vcl-text-regular);
  transition: background 0.1s;
}
.vcl-context-menu__item:hover {
  background: var(--vcl-primary-tint);
  color: var(--vcl-color-primary);
}
.vcl-context-menu__item--disabled {
  color: var(--vcl-text-placeholder);
  cursor: not-allowed;
}
.vcl-context-menu__item--disabled:hover {
  background: transparent;
  color: var(--vcl-text-placeholder);
}
.vcl-context-menu__icon {
  font-size: 14px;
}
</style>
