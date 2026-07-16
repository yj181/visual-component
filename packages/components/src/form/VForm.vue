<script lang="ts">
import type { InjectionKey, Ref } from 'vue'

export interface FormContext {
  formData: Ref<Record<string, any>>
}

export const formContextKey: InjectionKey<FormContext> = Symbol('formContext')
</script>

<script setup lang="ts">
/**
 * 表单容器组件
 * 负责收集子表单项的数据
 */
import { provide } from 'vue'

interface Props {
  labelWidth?: string
  labelPosition?: 'left' | 'top' | 'right'
}

const props = withDefaults(defineProps<Props>(), {
  labelWidth: '80px',
  labelPosition: 'left',
})

const formData = defineModel<Record<string, any>>({ default: () => ({}) })

provide<FormContext>(formContextKey, { formData })
</script>

<template>
  <div
    class="vcl-form"
    :style="{ '--vcl-form-label-width': labelWidth }"
  >
    <slot />
  </div>
</template>

<style scoped>
.vcl-form {
  width: 100%;
}
</style>
