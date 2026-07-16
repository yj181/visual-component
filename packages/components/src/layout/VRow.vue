<script setup lang="ts">
/** 栅格行 */
interface Props {
  gutter?: number
  justify?: 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around'
  align?: 'top' | 'middle' | 'bottom'
}

withDefaults(defineProps<Props>(), {
  gutter: 0,
  justify: 'flex-start',
  align: 'top',
})
</script>

<template>
  <div
    class="vcl-row"
    :style="{
      display: 'flex',
      flexWrap: 'wrap',
      marginLeft: gutter ? `-${gutter / 2}px` : 0,
      marginRight: gutter ? `-${gutter / 2}px` : 0,
      justifyContent: justify,
      alignItems: align === 'top' ? 'flex-start' : align === 'bottom' ? 'flex-end' : 'center',
    }"
  >
    <slot />
  </div>
</template>
