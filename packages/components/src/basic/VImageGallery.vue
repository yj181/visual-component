<script setup lang="ts">
/** 图片画廊 */
interface ImageItem {
  src: string
  alt?: string
}

interface Props {
  images?: ImageItem[]
  size?: string
  gap?: string
  radius?: string
  columns?: number
}

withDefaults(defineProps<Props>(), {
  images: () => [
    { src: 'https://picsum.photos/300/200?random=1', alt: '图片1' },
    { src: 'https://picsum.photos/300/200?random=2', alt: '图片2' },
    { src: 'https://picsum.photos/300/200?random=3', alt: '图片3' },
  ],
  size: '120px',
  gap: '8px',
  radius: '6px',
  columns: 3,
})
</script>

<template>
  <div class="vcl-gallery" :style="{ gap, gridTemplateColumns: `repeat(${columns}, 1fr)` }">
    <img
      v-for="(img, idx) in images"
      :key="idx"
      :src="img.src"
      :alt="img.alt"
      class="vcl-gallery__item"
      :style="{ width: '100%', height: size, objectFit: 'cover', borderRadius: radius }"
    />
  </div>
</template>

<style scoped>
.vcl-gallery {
  display: grid;
}
.vcl-gallery__item {
  transition: transform 0.2s, box-shadow 0.2s;
  cursor: pointer;
}
.vcl-gallery__item:hover {
  transform: scale(1.03);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.12);
}
</style>
