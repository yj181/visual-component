<script setup lang="ts">
/** 面包屑导航 */
interface BreadcrumbItem {
  text: string
  href?: string
}

interface Props {
  items?: BreadcrumbItem[]
  separator?: string
}

withDefaults(defineProps<Props>(), {
  items: () => [
    { text: '首页', href: '#' },
    { text: '用户管理', href: '#' },
    { text: '用户详情' },
  ],
  separator: '/',
})
</script>

<template>
  <nav class="vcl-breadcrumb">
    <template v-for="(item, idx) in items" :key="idx">
      <a
        v-if="item.href && idx < items.length - 1"
        :href="item.href"
        class="vcl-breadcrumb__link"
      >
        {{ item.text }}
      </a>
      <span v-else class="vcl-breadcrumb__item">{{ item.text }}</span>
      <span v-if="idx < items.length - 1" class="vcl-breadcrumb__sep">{{ separator }}</span>
    </template>
  </nav>
</template>

<style scoped>
.vcl-breadcrumb {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
}
.vcl-breadcrumb__link {
  color: var(--vcl-color-primary);
  text-decoration: none;
}
.vcl-breadcrumb__link:hover {
  color: var(--vcl-color-primary);
}
.vcl-breadcrumb__item {
  color: var(--vcl-text-regular);
}
.vcl-breadcrumb__sep {
  color: var(--vcl-text-placeholder);
  margin: 0 2px;
}
</style>
