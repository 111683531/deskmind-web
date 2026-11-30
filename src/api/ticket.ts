import type { PaginatedData, TicketItem, TicketQueryParams, TicketStatus } from '@/types/models'
import type { NewTicketPayload } from '@/components/CreateTicketModal.vue'

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// 第 1 周内存模拟数据库；第 2 周替换为 request.get / post / patch
const mockDb: TicketItem[] = [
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
    status: 'waiting_confirm',
    priority: 'medium',
    assigneeName: '李客服',
    createdAt: '2026-11-29 16:40',
    updatedAt: '2026-11-29 18:00',
  },
  {
    id: 4,
    ticketNo: 'TK-2026-004',
    title: '企微 Webhook 告警消息未触发推送',
    customerName: '刘总',
    status: 'closed',
    priority: 'low',
    assigneeName: '陈技术',
    createdAt: '2026-11-28 14:10',
    updatedAt: '2026-11-28 17:30',
  },
]

export async function fetchTickets(params: TicketQueryParams): Promise<PaginatedData<TicketItem>> {
  await delay(250)
  const kw = (params.keyword || '').trim().toLowerCase()

  const filtered = mockDb.filter((item) => {
    const matchStatus = !params.status || item.status === params.status
    const matchKw =
      !kw ||
      item.title.toLowerCase().includes(kw) ||
      item.ticketNo.toLowerCase().includes(kw) ||
      item.customerName.toLowerCase().includes(kw)
    return matchStatus && matchKw
  })

  const start = (params.page - 1) * params.pageSize
  return {
    items: filtered.slice(start, start + params.pageSize),
    total: filtered.length,
    page: params.page,
    pageSize: params.pageSize,
  }
}

export async function createTicket(payload: NewTicketPayload): Promise<TicketItem> {
  await delay(250)
  const nextId = mockDb.length + 1
  const now = new Date().toLocaleString('zh-CN', { hour12: false })
  const created: TicketItem = {
    id: nextId,
    ticketNo: `TK-2026-${String(nextId).padStart(3, '0')}`,
    title: payload.title,
    customerName: payload.customerName,
    status: 'open',
    priority: payload.priority,
    createdAt: now,
    updatedAt: now,
  }
  mockDb.unshift(created)
  return created
}

export async function updateTicketStatus(id: number, status: TicketStatus): Promise<void> {
  await delay(200)
  const target = mockDb.find((item) => item.id === id)
  if (!target) throw new Error('工单不存在')
  target.status = status
  target.updatedAt = new Date().toLocaleString('zh-CN', { hour12: false })
}