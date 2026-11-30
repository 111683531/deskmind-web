<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { TicketItem, TicketStatus } from '@/types/models'
import TicketStatusTag from '@/components/TicketStatusTag.vue'

// 1. 筛选条件（响应式 ref）
const keyword = ref('')
const selectedStatus = ref<TicketStatus | ''>('')
const currentPage = ref(1)

// 2. 模拟工单数据
const tickets = ref<TicketItem[]>([
  {
    id: 1,
    ticketNo: 'TK-2026-001',
    title: '上传 PDF 手册后知识库一直显示 indexing',
    customerName: '张工',
    status: 'open',
    priority: 'high',
    assigneeName: '李客服',
    createdAt: '2026-11-30 09:20',
    updatedAt: '2026-11-30 09:25',
  },
  {
    id: 2,
    ticketNo: 'TK-2026-002',
    title: '内网 Ollama 切换 Qwen 模型后回答超时',
    customerName: '王经理',
    status: 'in_progress',
    priority: 'urgent',
    assigneeName: '陈技术',
    createdAt: '2026-11-30 10:05',
    updatedAt: '2026-11-30 10:12',
  },
  {
    id: 3,
    ticketNo: 'TK-2026-003',
    title: '导出 11 月工单响应时长报表权限不足',
    customerName: '赵主管',
    status: 'closed',
    priority: 'medium',
    assigneeName: '李客服',
    createdAt: '2026-11-29 16:40',
    updatedAt: '2026-11-29 18:00',
  },
])

// 3. computed：根据关键词和状态实时过滤列表
const filteredTickets = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  return tickets.value.filter((item) => {
    const matchStatus = !selectedStatus.value || item.status === selectedStatus.value
    const matchKeyword =
      !kw ||
      item.title.toLowerCase().includes(kw) ||
      item.ticketNo.toLowerCase().includes(kw) ||
      item.customerName.toLowerCase().includes(kw)
    return matchStatus && matchKeyword
  })
})

// 4. watch：只要筛选条件一变，就把页码重置回第 1 页（后台列表高频细节）
watch([keyword, selectedStatus], () => {
  currentPage.value = 1
})
</script>

<template>
  <div class="ticket-page">
    <h2>智能工单列表（共 {{ filteredTickets.length }} 条）</h2>

    <div class="filter-bar">
      <input v-model="keyword" placeholder="搜索工单号 / 标题 / 客户名..." class="input" />
      <select v-model="selectedStatus" class="select">
        <option value="">全部状态</option>
        <option value="open">待处理</option>
        <option value="in_progress">处理中</option>
        <option value="waiting_confirm">待确认</option>
        <option value="closed">已关闭</option>
      </select>
    </div>

    <table class="ticket-table">
      <thead>
        <tr>
          <th>工单号</th>
          <th>问题标题</th>
          <th>客户</th>
          <th>状态</th>
          <th>更新时间</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in filteredTickets" :key="item.id">
          <td>{{ item.ticketNo }}</td>
          <td>{{ item.title }}</td>
          <td>{{ item.customerName }}</td>
          <td><TicketStatusTag :status="item.status" /></td>
          <td>{{ item.updatedAt }}</td>
        </tr>
        <tr v-if="filteredTickets.length === 0">
          <td colspan="5" style="text-align: center; color: #6b7280">没有匹配的工单</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.ticket-page { max-width: 960px; margin: 32px auto; font-family: sans-serif; }
.filter-bar { display: flex; gap: 12px; margin: 16px 0; }
.input, .select { padding: 8px 12px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px; }
.input { flex: 1; }
.ticket-table { width: 100%; border-collapse: collapse; text-align: left; }
.ticket-table th, .ticket-table td { padding: 12px; border-bottom: 1px solid #e5e7eb; font-size: 14px; }
</style>