<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { TicketItem, TicketStatus } from '@/types/models'
import {
  createTicket,
  deleteTicket,
  fetchTickets,
  generateAiDraft,
  takeoverTicket,
  updateTicketStatus,
} from '@/api/ticket'
import { useAuthStore } from '@/stores/auth'
import TicketStatusTag from '@/components/TicketStatusTag.vue'
import CreateTicketModal, { type NewTicketPayload } from '@/components/CreateTicketModal.vue'

const authStore = useAuthStore()
const isAdmin = computed(() => authStore.userInfo?.role === 'admin')

const loading = ref(false)
const showCreateModal = ref(false)
const tableData = ref<TicketItem[]>([])
const total = ref(0)

const keyword = ref('')
const statusFilter = ref<TicketStatus | ''>('')
const page = ref(1)
const pageSize = ref(10)

// AI 草拟 & 人工一键接管审核弹窗状态
const reviewVisible = ref(false)
const draftGenerating = ref(false)
const takeoverSubmitting = ref(false)
const activeTicket = ref<TicketItem | null>(null)
const replyText = ref('')

async function loadData() {
  loading.value = true
  try {
    const res = await fetchTickets({
      keyword: keyword.value,
      status: statusFilter.value,
      page: page.value,
      pageSize: pageSize.value,
    })
    tableData.value = res.items
    total.value = res.total
  } finally {
    loading.value = false
  }
}

watch([keyword, statusFilter], () => {
  page.value = 1
  loadData()
})

onMounted(loadData)

async function handleCreate(payload: NewTicketPayload) {
  await createTicket(payload)
  ElMessage.success('工单已创建')
  showCreateModal.value = false
  page.value = 1
  await loadData()
}

async function handleChangeStatus(row: TicketItem, nextStatus: TicketStatus) {
  await updateTicketStatus(row.id, nextStatus)
  ElMessage.success('状态已流转')
  await loadData()
}

function openReviewDialog(row: TicketItem) {
  activeTicket.value = row
  replyText.value = row.aiDraftReply || ''
  reviewVisible.value = true
}

async function handleGenerateDraft() {
  if (!activeTicket.value) return
  draftGenerating.value = true
  try {
    const updated = await generateAiDraft(activeTicket.value.id)
    activeTicket.value = updated
    replyText.value = updated.aiDraftReply || ''
    ElMessage.success('AI 回复草稿已生成，请审核微调')
    await loadData()
  } finally {
    draftGenerating.value = false
  }
}

async function handleHumanTakeover() {
  if (!activeTicket.value) return
  if (!replyText.value.trim()) {
    ElMessage.warning('请先让 AI 草拟或手动输入回复内容')
    return
  }
  takeoverSubmitting.value = true
  try {
    await takeoverTicket(activeTicket.value.id, replyText.value)
    ElMessage.success('已人工接管审核，工单推进至「待确认」')
    reviewVisible.value = false
    await loadData()
  } finally {
    takeoverSubmitting.value = false
  }
}

async function handleDelete(row: TicketItem) {
  try {
    await ElMessageBox.confirm(`确认永久删除工单 ${row.ticketNo} 吗？`, '危险操作', {
      type: 'warning',
      confirmButtonText: '确认删除',
      cancelButtonText: '取消',
    })
    await deleteTicket(row.id)
    ElMessage.success('工单已删除')
    await loadData()
  } catch (err: unknown) {
    if (err !== 'cancel') ElMessage.error('删除失败')
  }
}
</script>

<template>
  <el-card shadow="never">
    <div class="toolbar">
      <div class="filters">
        <el-input v-model="keyword" placeholder="搜索工单号 / 标题 / 客户名" clearable style="width: 260px" />
        <el-select v-model="statusFilter" placeholder="全部状态" clearable style="width: 150px">
          <el-option label="待处理" value="open" />
          <el-option label="处理中" value="in_progress" />
          <el-option label="待确认" value="waiting_confirm" />
          <el-option label="已关闭" value="closed" />
        </el-select>
      </div>
      <el-button type="primary" @click="showCreateModal = true">+ 新建工单</el-button>
    </div>

    <el-table v-loading="loading" :data="tableData" stripe style="width: 100%">
      <el-table-column prop="ticketNo" label="工单号" width="160" />
      <el-table-column prop="title" label="问题标题" min-width="220" show-overflow-tooltip />
      <el-table-column prop="customerName" label="客户" width="95" />
      <el-table-column label="处理人" width="95">
        <template #default="{ row }">{{ row.assigneeName || '未分配' }}</template>
      </el-table-column>
      <el-table-column label="状态" width="105">
        <template #default="{ row }"><TicketStatusTag :status="row.status" /></template>
      </el-table-column>
      <el-table-column prop="updatedAt" label="更新时间" width="155" />
      <el-table-column label="操作" width="280" fixed="right">
        <template #default="{ row }">
          <el-button
            v-if="row.status === 'open'"
            type="primary"
            link
            @click="handleChangeStatus(row, 'in_progress')"
          >
            开始处理
          </el-button>
          <el-button
            v-if="row.status !== 'closed'"
            type="warning"
            link
            @click="openReviewDialog(row)"
          >
            审核/接管
          </el-button>
          <el-button
            v-if="row.status === 'waiting_confirm' || row.status === 'in_progress'"
            type="success"
            link
            @click="handleChangeStatus(row, 'closed')"
          >
            确认关闭
          </el-button>
          <el-button v-if="isAdmin" type="danger" link @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-wrap">
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        layout="total, prev, pager, next"
        @current-change="loadData"
      />
    </div>

    <CreateTicketModal
      :visible="showCreateModal"
      @close="showCreateModal = false"
      @submit="handleCreate"
    />

    <!-- AI 草拟 & 人工接管审核弹窗 -->
    <el-dialog
      v-model="reviewVisible"
      :title="`工单审核与人工接管（${activeTicket?.ticketNo || ''}）`"
      width="600px"
    >
      <div class="review-meta">
        <div><strong>客户：</strong>{{ activeTicket?.customerName }}</div>
        <div><strong>问题：</strong>{{ activeTicket?.title }}</div>
      </div>

      <div class="review-actions">
        <el-button type="warning" plain :loading="draftGenerating" @click="handleGenerateDraft">
          AI 自动草拟回复
        </el-button>
        <span class="review-tip">基于企业知识库检索生成，可人工修改后再提交</span>
      </div>

      <el-input
        v-model="replyText"
        type="textarea"
        :rows="7"
        placeholder="点击上方「AI 自动草拟回复」，或直接手动输入给客户的答复..."
      />

      <template #footer>
        <el-button @click="reviewVisible = false">取消</el-button>
        <el-button type="primary" :loading="takeoverSubmitting" @click="handleHumanTakeover">
          人工接管并提交待确认
        </el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<style scoped>
.toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.filters { display: flex; gap: 12px; }
.pagination-wrap { display: flex; justify-content: flex-end; margin-top: 16px; }
.review-meta { background: #f9fafb; padding: 10px 12px; border-radius: 6px; margin-bottom: 12px; font-size: 13.5px; line-height: 1.7; }
.review-actions { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.review-tip { font-size: 12.5px; color: #6b7280; }
</style>