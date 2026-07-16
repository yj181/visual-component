<script setup lang="ts">
/** 标签页 */
interface TabItem {
  label: string
  value: string
}

interface Props {
  tabs?: TabItem[]
  activeTab?: string
  type?: 'line' | 'card'
}

const props = withDefaults(defineProps<Props>(), {
  tabs: () => [
    { label: '标签一', value: 'tab1' },
    { label: '标签二', value: 'tab2' },
    { label: '标签三', value: 'tab3' },
  ],
  activeTab: 'tab1',
  type: 'line',
})

const activeTab = defineModel<string>({ default: 'tab1' })
</script>

<template>
  <div class="vcl-tabs">
    <div class="vcl-tabs__header" :class="{ 'vcl-tabs__header--card': type === 'card' }">
      <div
        v-for="tab in tabs"
        :key="tab.value"
        class="vcl-tabs__tab"
        :class="{
          'vcl-tabs__tab--active': activeTab === tab.value,
          'vcl-tabs__tab--card': type === 'card',
        }"
        @click="activeTab = tab.value"
      >
        {{ tab.label }}
      </div>
    </div>
    <div class="vcl-tabs__body">
      <slot :name="activeTab" />
    </div>
  </div>
</template>

<style scoped>
.vcl-tabs {
  width: 100%;
}
.vcl-tabs__header {
  display: flex;
  border-bottom: 2px solid var(--vcl-border-light);
}
.vcl-tabs__tab {
  padding: 10px 20px;
  font-size: 14px;
  cursor: pointer;
  color: var(--vcl-text-regular);
  transition: color 0.2s;
  position: relative;
}
.vcl-tabs__tab:hover {
  color: var(--vcl-color-primary);
}
.vcl-tabs__tab--active {
  color: var(--vcl-color-primary);
  font-weight: 500;
}
.vcl-tabs__tab--active::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--vcl-color-primary);
}
.vcl-tabs__tab--card {
  border: 1px solid var(--vcl-border-light);
  border-bottom: none;
  border-radius: 4px 4px 0 0;
  margin-right: 4px;
}
.vcl-tabs__tab--card.vcl-tabs__tab--active {
  border-bottom-color: var(--vcl-color-on-accent);
}
.vcl-tabs__body {
  padding: 16px 0;
  min-height: 60px;
}
</style>
