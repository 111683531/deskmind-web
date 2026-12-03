<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { TicketItem, TicketStatus } from '@/types/models'
import { createTicket, deleteTicket, fetchTickets, updateTicketStatus } from '@/api/ticket'
import { useAuthStore } from '@/stores/auth'
import TicketStatusTag from '@/components/TicketStatusTag.vue'
import CreateTicketModal, { type NewTicketPayload } from '@/components/CreateTicketModal.vue'

const authStore = useAuthStore()
const isAdmin = computed(() => authStore.userInfo?.role === 'admin')

const loading = ref(false)
const showCreateModal = ref(false)
const tableData = ref<TicketItem[]>([])
const total = ref(0)

const query = reactive({
  keyword: '',
  status: '' as TicketStatus | '',
  page: 1,
  pageSize: 10,
})

async function loadData() {
  loading.value = true
  try {
    const res = await fetchTickets({ ...query })
    tableData.value = res.items
    total.value = res.total
  } catch (err: unknown) {
    ElMessage.error(err instanceof Error ? err.message : '加载工单失败')
  } finally {
    loading.value = false
  }
}

watch(
  () => [query.keyword, query.status],
  () => {
    query.page = 1
    loadData()
  }
)

onMounted(loadData)

async function handleCreate(payload: NewTicketPayload) {
  try {
    await createTicket(payload)
    ElMessage.success('工单已创建')
    showCreateModal.value = false
    query.page = 1
    await loadData()
  } catch (err: unknown) {
    ElMessage.error(err instanceof Error ? err.message : '创建失败')
  }
}

async function handleChangeStatus(row: TicketItem, nextStatus: TicketStatus) {
  try {
    await updateTicketStatus(row.id, nextStatus)
    ElMessage.success('状态已更新')
    await loadData()
  } catch (err: unknown) {
    ElMessage.error(err instanceof Error ? err.message : '更新失败')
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
    if (err !== 'cancel') {
      ElMessage.error(err instanceof Error ? err.message : '删除失败')
    }
  }
}
</script>

<template>
  <el-card shadow="never">
    <div class="toolbar">
      <div class="filters">
        <el-input
          v-model="query.keyword"
          placeholder="搜索工单号 / 标题 / 客户名"
          clearable
          style="width: 260px"
        />
        <el-select v-model="query.status" placeholder="全部状态" clearable style="width: 150px">
          <el-option label="待处理" value="open" />
          <el-option label="处理中" value="in_progress" />
          <el-option label="待确认" value="waiting_confirm" />
          <el-option label="已关闭" value="closed" />
        </el-select>
      </div>

      <el-button type="primary" @click="showCreateModal = true">+ 新建工单</el-button>
    </div>

    <el-table v-loading="loading" :data="tableData" stripe style="width: 100%">
      <el-table-column prop="ticketNo" label="工单号" width="165" />
      <el-table-column prop="title" label="问题标题" min-width="240" show-overflow-tooltip />
      <el-table-column prop="customerName" label="客户" width="100" />
      <el-table-column label="状态" width="110">
        <template #default="{ row }">
          <TicketStatusTag :status="row.status" />
        </template>
      </el-table-column>
      <el-table-column prop="updatedAt" label="更新时间" width="165" />
      <el-table-column label="操作" width="210" fixed="right">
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
            type="success"
            link
            @click="handleChangeStatus(row, 'closed')"
          >
            关闭
          </el-button>
          <el-button v-if="isAdmin" type="danger" link @click="handleDelete(row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-wrap">
      <el-pagination
        v-model:current-page="query.page"
        v-model:page-size="query.pageSize"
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
  </el-card>
</template>

<style scoped>
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.filters {
  display: flex;
  gap: 12px;
}
.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>