<script setup lang="ts">
/** 步骤条 */
interface StepItem {
  title: string
  description?: string
}

interface Props {
  steps?: StepItem[]
  active?: number
  direction?: 'horizontal' | 'vertical'
}

withDefaults(defineProps<Props>(), {
  steps: () => [
    { title: '步骤一', description: '描述信息' },
    { title: '步骤二', description: '描述信息' },
    { title: '步骤三', description: '描述信息' },
  ],
  active: 0,
  direction: 'horizontal',
})
</script>

<template>
  <div class="vcl-steps" :class="{ 'vcl-steps--vertical': direction === 'vertical' }">
    <div
      v-for="(step, idx) in steps"
      :key="idx"
      class="vcl-step"
      :class="{
        'vcl-step--active': idx === active,
        'vcl-step--done': idx < active,
      }"
    >
      <div class="vcl-step__icon">
        <span v-if="idx < active">✓</span>
        <span v-else>{{ idx + 1 }}</span>
      </div>
      <div class="vcl-step__content">
        <div class="vcl-step__title">{{ step.title }}</div>
        <div v-if="step.description" class="vcl-step__desc">{{ step.description }}</div>
      </div>
      <div v-if="idx < steps.length - 1" class="vcl-step__line" />
    </div>
  </div>
</template>

<style scoped>
.vcl-steps { display: flex; gap: 0; }
.vcl-steps--vertical { flex-direction: column; }
.vcl-step {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  position: relative;
  flex: 1;
}
.vcl-step__icon {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid var(--vcl-border-base);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  color: var(--vcl-text-placeholder);
  flex-shrink: 0;
}
.vcl-step--active .vcl-step__icon {
  border-color: var(--vcl-color-primary);
  color: var(--vcl-color-primary);
}
.vcl-step--done .vcl-step__icon {
  border-color: var(--vcl-color-success);
  background: var(--vcl-color-success);
  color: var(--vcl-color-on-accent);
}
.vcl-step__title { font-size: 14px; color: var(--vcl-text-regular); font-weight: 500; }
.vcl-step__desc { font-size: 12px; color: var(--vcl-text-secondary); margin-top: 2px; }
.vcl-step__line {
  flex: 1;
  border-top: 1px dashed var(--vcl-border-base);
  margin-top: 14px;
}
</style>
