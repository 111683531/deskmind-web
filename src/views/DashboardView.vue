<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { fetchDashboardStats, type DashboardStats } from '@/api/dashboard'
import TicketStatusTag from '@/components/TicketStatusTag.vue'

const loading = ref(false)
const stats = ref<DashboardStats>({
  totalTickets: 0,
  openTickets: 0,
  inProgressTickets: 0,
  waitingConfirmTickets: 0,
  closedTickets: 0,
  avgResponseMinutes: 0,
  aiResolveRate: 0,
  totalAiCalls: 0,
  totalTokens: 0,
  totalDocs: 0,
  totalChunks: 0,
  recentTickets: [],
  recentAudits: [],
})

const pct = (part: number) =>
  stats.value.totalTickets > 0 ? Math.round((part / stats.value.totalTickets) * 100) : 0

async function loadStats() {
  loading.value = true
  try {
    stats.value = await fetchDashboardStats()
  } finally {
    loading.value = false
  }
}

onMounted(loadStats)
</script>

<template>
  <div v-loading="loading" class="dash-wrap">
    <div class="top-bar">
      <div class="top-hint">
        知识库规模：<strong>{{ stats.totalDocs }}</strong> 份文档 / <strong>{{ stats.totalChunks }}</strong> 个向量切片
      </div>
      <el-button size="small" type="primary" plain @click="loadStats">刷新实时数据</el-button>
    </div>

    <div class="kpi-grid">
      <el-card shadow="never">
        <div class="kpi-label">总工单数（待处理 {{ stats.openTickets }}）</div>
        <div class="kpi-val">{{ stats.totalTickets }}</div>
      </el-card>
      <el-card shadow="never">
        <div class="kpi-label">平均工单响应时长</div>
        <div class="kpi-val text-blue">{{ stats.avgResponseMinutes }} <span class="kpi-unit">分钟</span></div>
      </el-card>
      <el-card shadow="never">
        <div class="kpi-label">AI 知识库解决率（{{ stats.totalAiCalls }} 次问答）</div>
        <div class="kpi-val text-green">{{ stats.aiResolveRate }}%</div>
      </el-card>
      <el-card shadow="never">
        <div class="kpi-label">累计 Token 消耗</div>
        <div class="kpi-val text-amber">{{ stats.totalTokens.toLocaleString() }}</div>
      </el-card>
    </div>

    <div class="panel-grid">
      <el-card shadow="never">
        <template #header><strong>工单 4 态分布与最新工单</strong></template>
        <div class="bar-item">
          <span>待处理（{{ stats.openTickets }}）</span>
          <el-progress :percentage="pct(stats.openTickets)" status="exception" />
        </div>
        <div class="bar-item">
          <span>处理中（{{ stats.inProgressTickets }}）</span>
          <el-progress :percentage="pct(stats.inProgressTickets)" />
        </div>
        <div class="bar-item">
          <span>待确认（{{ stats.waitingConfirmTickets }}）</span>
          <el-progress :percentage="pct(stats.waitingConfirmTickets)" status="warning" />
        </div>
        <div class="bar-item">
          <span>已关闭（{{ stats.closedTickets }}）</span>
          <el-progress :percentage="pct(stats.closedTickets)" status="success" />
        </div>

        <el-table :data="stats.recentTickets" size="small" style="margin-top: 16px">
          <el-table-column prop="ticketNo" label="单号" width="145" />
          <el-table-column prop="title" label="问题标题" show-overflow-tooltip />
          <el-table-column label="状态" width="90">
            <template #default="{ row }"><TicketStatusTag :status="row.status" /></template>
          </el-table-column>
        </el-table>
      </el-card>

      <el-card shadow="never">
        <template #header><strong>全链路操作审计日志（仅管理员可见）</strong></template>
        <div v-if="stats.recentAudits.length === 0" class="empty-audit">
          暂无审计记录或当前非管理员账号
        </div>
        <el-table v-else :data="stats.recentAudits" size="small">
          <el-table-column prop="actor" label="操作人" width="80" />
          <el-table-column prop="action" label="动作" width="145" />
          <el-table-column prop="target" label="目标" show-overflow-tooltip />
          <el-table-column prop="createdAt" label="时间" width="145" />
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<style scoped>
.top-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
.top-hint { font-size: 13.5px; color: #4b5563; }
.kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 16px; }
.kpi-label { font-size: 13px; color: #6b7280; }
.kpi-val { font-size: 28px; font-weight: 700; margin-top: 8px; color: #111827; }
.kpi-unit { font-size: 14px; font-weight: 400; color: #6b7280; }
.text-blue { color: #2563eb; }
.text-green { color: #059669; }
.text-amber { color: #d97706; }
.panel-grid { display: grid; grid-template-columns: 1fr 1.1fr; gap: 16px; align-items: start; }
.bar-item { margin-bottom: 12px; font-size: 13px; color: #374151; }
.empty-audit { color: #6b7280; font-size: 13px; text-align: center; padding: 36px 0; }
@media (max-width: 960px) {
  .kpi-grid { grid-template-columns: repeat(2, 1fr); }
  .panel-grid { grid-template-columns: 1fr; }
}
</style>