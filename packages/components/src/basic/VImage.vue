<script setup lang="ts">
interface Props {
  src?: string
  alt?: string
  width?: string
  height?: string
  fit?: 'fill' | 'contain' | 'cover' | 'none' | 'scale-down'
  radius?: string
}

withDefaults(defineProps<Props>(), {
  src: '',
  alt: '图片',
  width: '100%',
  height: 'auto',
  fit: 'cover',
  radius: '4px',
})
</script>

<template>
  <img
    class="vcl-image"
    :src="src"
    :alt="alt"
    :style="{ width, height, objectFit: fit, borderRadius: radius }"
  />
</template>

<style scoped>
.vcl-image {
  display: block;
  background: var(--vcl-fill-light);
}
</style>
