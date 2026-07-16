<script setup lang="ts">
/** 链接 */
interface Props {
  text?: string
  href?: string
  target?: string
  type?: 'primary' | 'default' | 'danger'
  underline?: boolean
  icon?: string
}

withDefaults(defineProps<Props>(), {
  text: '链接',
  href: '#',
  target: '_self',
  type: 'primary',
  underline: false,
  icon: '',
})
</script>

<template>
  <a
    class="vcl-link"
    :class="[`vcl-link--${type}`, { 'vcl-link--underline': underline }]"
    :href="href"
    :target="target"
  >
    <span v-if="icon" class="vcl-link__icon">{{ icon }}</span>
    {{ text }}
  </a>
</template>

<style scoped>
.vcl-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  text-decoration: none;
  transition: color 0.15s;
}
.vcl-link:hover {
  opacity: 0.8;
}
.vcl-link--primary {
  color: var(--vcl-color-primary);
}
.vcl-link--default {
  color: var(--vcl-text-regular);
}
.vcl-link--danger {
  color: var(--vcl-color-danger);
}
.vcl-link--underline {
  text-decoration: underline;
}
.vcl-link__icon {
  font-size: 12px;
}
</style>
