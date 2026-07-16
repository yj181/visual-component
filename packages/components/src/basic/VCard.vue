<script setup lang="ts">
/** 卡片容器 */
interface Props {
  title?: string
  shadow?: 'always' | 'hover' | 'never'
  padding?: string
  radius?: string
}

withDefaults(defineProps<Props>(), {
  title: '',
  shadow: 'hover',
  padding: '16px',
  radius: '8px',
})
</script>

<template>
  <div
    class="vcl-card"
    :class="{ 'vcl-card--shadow-hover': shadow === 'hover' }"
    :style="{ borderRadius: radius }"
  >
    <div v-if="title" class="vcl-card__header">
      <span class="vcl-card__title">{{ title }}</span>
    </div>
    <div class="vcl-card__body" :style="{ padding }">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.vcl-card {
  background: var(--vcl-bg-base);
  border: 1px solid var(--vcl-border-light);
  transition: box-shadow 0.2s;
}
.vcl-card--shadow-hover:hover {
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}
.vcl-card__header {
  padding: 12px 16px;
  border-bottom: 1px solid var(--vcl-border-light);
}
.vcl-card__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--vcl-text-primary);
}
.vcl-card__body {
  color: var(--vcl-text-regular);
}
</style>
