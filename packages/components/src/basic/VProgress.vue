<script setup lang="ts">
/** 进度条 */
interface Props {
  percentage?: number
  color?: string
  showText?: boolean
  height?: string
}

withDefaults(defineProps<Props>(), {
  percentage: 50,
  color: '#409eff',
  showText: true,
  height: '8px',
})
</script>

<template>
  <div class="vcl-progress">
    <div class="vcl-progress__bar" :style="{ height }">
      <div
        class="vcl-progress__inner"
        :style="{ width: `${percentage}%`, backgroundColor: color }"
      />
    </div>
    <span v-if="showText" class="vcl-progress__text">{{ percentage }}%</span>
  </div>
</template>

<style scoped>
.vcl-progress {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
}
.vcl-progress__bar {
  flex: 1;
  background: var(--vcl-border-light);
  border-radius: 4px;
  overflow: hidden;
}
.vcl-progress__inner {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s;
}
.vcl-progress__text {
  font-size: 13px;
  color: var(--vcl-text-regular);
  min-width: 40px;
  text-align: right;
}
</style>
