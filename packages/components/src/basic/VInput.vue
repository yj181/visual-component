<script setup lang="ts">
import { computed, inject } from 'vue'
import { formContextKey, type FormContext } from '../form/VForm.vue'

interface Props {
  modelValue?: string
  label?: string
  placeholder?: string
  type?: 'text' | 'password' | 'number' | 'email' | 'tel'
  disabled?: boolean
  readonly?: boolean
  clearable?: boolean
  prop?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  label: '',
  placeholder: '请输入',
  type: 'text',
  disabled: false,
  readonly: false,
  clearable: false,
  prop: '',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const formContext = inject<FormContext | null>(formContextKey, null)

const computedModel = computed<string>({
  get() {
    if (formContext && props.prop) {
      return formContext.formData.value?.[props.prop] ?? ''
    }
    return props.modelValue ?? ''
  },
  set(value: string) {
    if (formContext && props.prop) {
      if (!formContext.formData.value) formContext.formData.value = {}
      formContext.formData.value[props.prop] = value
    } else {
      emit('update:modelValue', value)
    }
  },
})

function onClear() {
  computedModel.value = ''
}
</script>

<template>
  <div class="vcl-input" :class="{ 'vcl-input--disabled': disabled }">
    <label v-if="label" class="vcl-input__label">{{ label }}</label>
    <div class="vcl-input__wrapper">
      <input
        class="vcl-input__inner"
        :type="type"
        :value="computedModel"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        @input="computedModel = ($event.target as HTMLInputElement).value"
      />
      <span
        v-if="clearable && computedModel"
        class="vcl-input__clear"
        @click="onClear"
      >×</span>
    </div>
  </div>
</template>

<style scoped>
.vcl-input {
  margin-bottom: 16px;
}
.vcl-input__label {
  display: block;
  margin-bottom: 4px;
  font-size: 14px;
  color: var(--vcl-text-regular);
  font-weight: 500;
}
.vcl-input__wrapper {
  display: inline-flex;
  align-items: center;
  width: 100%;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  padding: 0 8px;
  transition: border-color 0.2s;
  background: var(--vcl-bg-base);
}
.vcl-input__wrapper:hover {
  border-color: var(--vcl-text-placeholder);
}
.vcl-input__wrapper:focus-within {
  border-color: var(--vcl-color-primary);
}
.vcl-input__inner {
  flex: 1;
  border: none;
  outline: none;
  height: 32px;
  font-size: 14px;
  color: var(--vcl-text-regular);
  background: transparent;
}
.vcl-input__inner::placeholder {
  color: var(--vcl-text-placeholder);
}
.vcl-input__clear {
  cursor: pointer;
  color: var(--vcl-text-placeholder);
  font-size: 16px;
  line-height: 1;
}
.vcl-input__clear:hover {
  color: var(--vcl-text-secondary);
}
.vcl-input--disabled .vcl-input__wrapper {
  background: var(--vcl-fill-light);
  cursor: not-allowed;
}
.vcl-input--disabled .vcl-input__inner {
  cursor: not-allowed;
}
</style>
