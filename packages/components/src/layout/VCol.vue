<script setup lang="ts">
/** 栅格列 */
interface Props {
  span?: number
  offset?: number
}

withDefaults(defineProps<Props>(), {
  span: 12,
  offset: 0,
})
</script>

<template>
  <div
    class="vcl-col"
    :style="{
      width: `${(span / 24) * 100}%`,
      marginLeft: offset ? `${(offset / 24) * 100}%` : 0,
      padding: '0 8px',
      boxSizing: 'border-box',
    }"
  >
    <slot />
  </div>
</template>
