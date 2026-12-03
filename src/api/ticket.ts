import request from '@/utils/request'
import type { PaginatedData, TicketItem, TicketQueryParams, TicketStatus } from '@/types/models'
import type { NewTicketPayload } from '@/components/CreateTicketModal.vue'

// 1. 拉取工单分页列表（把空字符串转为 undefined，避免触发 FastAPI 422 校验报错）
export function fetchTickets(params: TicketQueryParams) {
  return request.get<never, PaginatedData<TicketItem>>('/tickets', {
    params: {
      page: params.page,
      pageSize: params.pageSize,
      keyword: params.keyword?.trim() || undefined,
      status: params.status || undefined,
    },
  })
}

// 2. 新建工单
export function createTicket(payload: NewTicketPayload) {
  return request.post<never, TicketItem>('/tickets', payload)
}

// 3. 修改工单状态
export function updateTicketStatus(id: number, status: TicketStatus) {
  return request.patch<never, TicketItem>(`/tickets/${id}/status`, { status })
}
// 4. 删除工单（仅 admin 角色可调用）
export function deleteTicket(id: number) {
  return request.delete<never, void>(`/tickets/${id}`)
}