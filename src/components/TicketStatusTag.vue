<script setup lang="ts">
import { computed } from 'vue'
import type { TicketStatus } from '@/types/models'

// 声明父组件必须传入 status，TS 会自动校验只能传 4 种合法状态
const props = defineProps<{
  status: TicketStatus
}>()

const statusConfig = computed(() => {
  const map: Record<TicketStatus, { label: string; bg: string; color: string }> = {
    open: { label: '待处理', bg: '#fef2f2', color: '#dc2626' },
    in_progress: { label: '处理中', bg: '#eff6ff', color: '#2563eb' },
    waiting_confirm: { label: '待确认', bg: '#fffbeb', color: '#d97706' },
    closed: { label: '已关闭', bg: '#ecfdf5', color: '#059669' },
  }
  return map[props.status]
})
</script>

<template>
  <span
    class="status-tag"
    :style="{ backgroundColor: statusConfig.bg, color: statusConfig.color }"
  >
    {{ statusConfig.label }}
  </span>
</template>

<style scoped>
.status-tag {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
}
</style>