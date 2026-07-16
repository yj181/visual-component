<script setup lang="ts">
/** 头像 */
interface Props {
  src?: string
  text?: string
  size?: string
  shape?: 'circle' | 'square'
  bgColor?: string
}

withDefaults(defineProps<Props>(), {
  src: '',
  text: '',
  size: '40px',
  shape: 'circle',
  bgColor: '#409eff',
})
</script>

<template>
  <div
    class="vcl-avatar"
    :style="{
      width: size,
      height: size,
      borderRadius: shape === 'circle' ? '50%' : '4px',
      backgroundColor: src ? 'transparent' : bgColor,
    }"
  >
    <img v-if="src" :src="src" :alt="text" class="vcl-avatar__img" />
    <span v-else class="vcl-avatar__text">{{ text }}</span>
  </div>
</template>

<style scoped>
.vcl-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}
.vcl-avatar__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.vcl-avatar__text {
  color: var(--vcl-color-on-accent);
  font-size: calc(v-bind(size) / 2.5);
  font-weight: 600;
}
</style>
