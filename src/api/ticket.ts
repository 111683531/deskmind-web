import request from '@/utils/request'
import type { PaginatedData, TicketItem, TicketQueryParams, TicketStatus } from '@/types/models'
import type { NewTicketPayload } from '@/components/CreateTicketModal.vue'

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

export function createTicket(payload: NewTicketPayload & { aiDraftReply?: string }) {
  return request.post<never, TicketItem>('/tickets', payload)
}

export function updateTicketStatus(id: number, status: TicketStatus) {
  return request.patch<never, TicketItem>(`/tickets/${id}/status`, { status })
}

export function generateAiDraft(id: number) {
  return request.post<never, TicketItem>(`/tickets/${id}/ai-draft`)
}

export function takeoverTicket(id: number, finalReply: string) {
  return request.post<never, TicketItem>(`/tickets/${id}/takeover`, { finalReply })
}

export function deleteTicket(id: number) {
  return request.delete<never, void>(`/tickets/${id}`)
}