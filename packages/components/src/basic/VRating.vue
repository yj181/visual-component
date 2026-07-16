<script setup lang="ts">
/** 评分 */
interface Props {
  modelValue?: number
  max?: number
  disabled?: boolean
  size?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: 0,
  max: 5,
  disabled: false,
  size: '20px',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void
}>()

function onClick(index: number) {
  if (!props.disabled) {
    emit('update:modelValue', index)
  }
}
</script>

<template>
  <div class="vcl-rating" :class="{ 'vcl-rating--disabled': disabled }">
    <span
      v-for="i in max"
      :key="i"
      class="vcl-rating__star"
      :class="{ 'vcl-rating__star--active': i <= modelValue }"
      :style="{ fontSize: size }"
      @click="onClick(i)"
    >
      {{ i <= modelValue ? '★' : '☆' }}
    </span>
  </div>
</template>

<style scoped>
.vcl-rating {
  display: inline-flex;
  gap: 4px;
}
.vcl-rating__star {
  cursor: pointer;
  color: var(--vcl-border-base);
  transition: color 0.15s;
}
.vcl-rating__star--active {
  color: var(--vcl-color-warning);
}
.vcl-rating__star:hover {
  color: var(--vcl-color-warning);
}
.vcl-rating--disabled .vcl-rating__star {
  cursor: not-allowed;
}
</style>
