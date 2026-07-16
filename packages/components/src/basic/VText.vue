<script setup lang="ts">
interface Props {
  text?: string
  tag?: 'p' | 'span' | 'h1' | 'h2' | 'h3' | 'h4'
  color?: string
  fontSize?: string
  align?: 'left' | 'center' | 'right'
}

withDefaults(defineProps<Props>(), {
  text: '文本内容',
  tag: 'p',
  color: '#303133',
  fontSize: '14px',
  align: 'left',
})
</script>

<template>
  <component
    :is="tag"
    class="vcl-text"
    :style="{ color, fontSize, textAlign: align }"
  >
    {{ text }}
  </component>
</template>

<style scoped>
.vcl-text {
  margin: 0;
  line-height: 1.6;
  word-break: break-word;
}
</style>
