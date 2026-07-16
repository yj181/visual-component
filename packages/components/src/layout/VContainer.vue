<script setup lang="ts">
interface Props {
  direction?: 'row' | 'column'
  justify?: 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around'
  align?: 'flex-start' | 'flex-end' | 'center' | 'stretch'
  gap?: string
  padding?: string
}

withDefaults(defineProps<Props>(), {
  direction: 'row',
  justify: 'flex-start',
  align: 'stretch',
  gap: '12px',
  padding: '0',
})
</script>

<template>
  <div
    class="vcl-container"
    :style="{
      display: 'flex',
      flexDirection: direction,
      justifyContent: justify,
      alignItems: align,
      gap,
      padding,
    }"
  >
    <slot />
  </div>
</template>

<style scoped>
.vcl-container {
  width: 100%;
  box-sizing: border-box;
}
</style>
