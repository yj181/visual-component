<script setup lang="ts">
/** 分割线 */
interface Props {
  text?: string
  orientation?: 'left' | 'center' | 'right'
  dashed?: boolean
  color?: string
  fontSize?: string
}

withDefaults(defineProps<Props>(), {
  text: '',
  orientation: 'center',
  dashed: false,
  color: '#dcdfe6',
  fontSize: '14px',
})
</script>

<template>
  <div class="vcl-divider">
    <span class="vcl-divider__line" :style="{ borderTopColor: color, borderStyle: dashed ? 'dashed' : 'solid' }" />
    <span v-if="text" class="vcl-divider__text" :style="{ fontSize }">{{ text }}</span>
    <span class="vcl-divider__line" :style="{ borderTopColor: color, borderStyle: dashed ? 'dashed' : 'solid' }" />
  </div>
</template>

<style scoped>
.vcl-divider {
  display: flex;
  align-items: center;
  margin: 16px 0;
}
.vcl-divider__line {
  flex: 1;
  border-top: 1px solid;
}
.vcl-divider__text {
  padding: 0 16px;
  color: var(--vcl-text-regular);
  font-weight: 500;
}
</style>
