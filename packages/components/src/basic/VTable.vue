<script setup lang="ts">
/**
 * 表格组件
 */
interface Column {
  prop: string
  label: string
  width?: string
  align?: 'left' | 'center' | 'right'
}

interface RowData {
  [key: string]: any
}

interface ActionConfig {
  label: string
  type?: 'primary' | 'default' | 'danger'
}

interface Props {
  columns?: Column[]
  data?: RowData[]
  showPagination?: boolean
  pageSize?: number
  total?: number
  currentPage?: number
  actions?: ActionConfig[]
  border?: boolean
  stripe?: boolean
  showIndex?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  columns: () => [
    { prop: 'name', label: '姓名', width: '120px' },
    { prop: 'email', label: '邮箱' },
    { prop: 'role', label: '角色', width: '100px' },
  ],
  data: () => [
    { name: '张三', email: 'zhangsan@example.com', role: '管理员' },
    { name: '李四', email: 'lisi@example.com', role: '编辑者' },
    { name: '王五', email: 'wangwu@example.com', role: '访客' },
  ],
  showPagination: true,
  pageSize: 10,
  total: 30,
  currentPage: 1,
  actions: () => [
    { label: '编辑', type: 'primary' },
    { label: '删除', type: 'danger' },
  ],
  border: false,
  stripe: true,
  showIndex: false,
})

const emit = defineEmits<{
  (e: 'action', action: string, row: RowData): void
  (e: 'update:currentPage', page: number): void
}>()

function onAction(action: string, row: RowData) {
  emit('action', action, row)
}

function onPrevPage() {
  if (props.currentPage > 1) {
    emit('update:currentPage', props.currentPage - 1)
  }
}

function onNextPage() {
  if (props.currentPage * props.pageSize < props.total) {
    emit('update:currentPage', props.currentPage + 1)
  }
}
</script>

<template>
  <div class="vcl-table">
    <div class="vcl-table__wrapper" :class="{ 'vcl-table__wrapper--border': border }">
      <table class="vcl-table__inner">
        <thead>
          <tr>
            <th v-if="showIndex" class="vcl-table__cell vcl-table__cell--index" style="width: 60px">#</th>
            <th
              v-for="col in columns"
              :key="col.prop"
              class="vcl-table__cell"
              :style="{ width: col.width, textAlign: col.align || 'left' }"
            >
              {{ col.label }}
            </th>
            <th v-if="actions?.length" class="vcl-table__cell vcl-table__cell--action" style="width: 140px">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, idx) in data"
            :key="idx"
            class="vcl-table__row"
            :class="{ 'vcl-table__row--stripe': stripe && idx % 2 === 1 }"
          >
            <td v-if="showIndex" class="vcl-table__body-cell" style="width: 60px; text-align: center">
              {{ idx + 1 }}
            </td>
            <td
              v-for="col in columns"
              :key="col.prop"
              class="vcl-table__body-cell"
              :style="{ width: col.width, textAlign: col.align || 'left' }"
            >
              {{ row[col.prop] ?? '-' }}
            </td>
            <td v-if="actions?.length" class="vcl-table__body-cell vcl-table__body-cell--action" style="width: 140px">
              <button
                v-for="action in actions"
                :key="action.label"
                class="vcl-table__action"
                :class="[`vcl-table__action--${action.type || 'default'}`]"
                @click="onAction(action.label, row)"
              >
                {{ action.label }}
              </button>
            </td>
          </tr>
          <tr v-if="!data?.length" class="vcl-table__empty">
            <td :colspan="columns.length + (showIndex ? 1 : 0) + (actions?.length ? 1 : 0)">
              暂无数据
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 分页 -->
    <div v-if="showPagination" class="vcl-table__pagination">
      <span class="vcl-table__pagination-total">
        共 {{ total }} 条
      </span>
      <button class="vcl-table__pagination-btn" :disabled="currentPage <= 1" @click="onPrevPage">上一页</button>
      <span class="vcl-table__pagination-page">{{ currentPage }}</span>
      <button
        class="vcl-table__pagination-btn"
        :disabled="currentPage * pageSize >= total"
        @click="onNextPage"
      >下一页</button>
    </div>
  </div>
</template>

<style scoped>
.vcl-table {
  width: 100%;
}
.vcl-table__wrapper {
  overflow-x: auto;
}
.vcl-table__wrapper--border {
  border: 1px solid var(--vcl-border-light);
  border-radius: 4px;
}
.vcl-table__inner {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}
.vcl-table__cell {
  padding: 12px 16px;
  text-align: left;
  font-weight: 600;
  font-size: 14px;
  color: var(--vcl-text-primary);
  background: var(--vcl-fill);
  border-bottom: 1px solid var(--vcl-border-light);
}
.vcl-table__row:hover {
  background: var(--vcl-fill-light);
}
.vcl-table__row--stripe {
  background: var(--vcl-fill);
}
.vcl-table__body-cell {
  padding: 10px 16px;
  font-size: 14px;
  color: var(--vcl-text-regular);
  border-bottom: 1px solid var(--vcl-border-light);
}
.vcl-table__empty {
  text-align: center;
  color: var(--vcl-text-placeholder);
  padding: 40px 0;
}
.vcl-table__body-cell--action {
  display: flex;
  gap: 8px;
}
.vcl-table__action {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 13px;
  padding: 0;
  color: var(--vcl-color-primary);
}
.vcl-table__action:hover {
  opacity: 0.8;
}
.vcl-table__action--danger {
  color: var(--vcl-color-danger);
}
.vcl-table__action--default {
  color: var(--vcl-text-secondary);
}
.vcl-table__pagination {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 0;
}
.vcl-table__pagination-total {
  font-size: 13px;
  color: var(--vcl-text-regular);
  margin-right: 8px;
}
.vcl-table__pagination-btn {
  padding: 4px 12px;
  border: 1px solid var(--vcl-border-base);
  border-radius: 4px;
  background: var(--vcl-bg-base);
  color: var(--vcl-text-regular);
  font-size: 13px;
  cursor: pointer;
}
.vcl-table__pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.vcl-table__pagination-page {
  padding: 4px 12px;
  background: var(--vcl-color-primary);
  color: var(--vcl-color-on-accent);
  border-radius: 4px;
  font-size: 13px;
}
</style>
