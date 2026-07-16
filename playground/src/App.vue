<script setup lang="ts">
import { Designer } from '@vcl/designer'
import { componentRegistry } from '@vcl/components'
import { provide } from 'vue'

// 提供组件注册表
provide<Map<string, any>>('componentRegistry', componentRegistry)
</script>

<template>
  <Designer />
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}
</style>
