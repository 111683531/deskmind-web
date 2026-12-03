import request from '@/utils/request'
import type { TicketStatus } from '@/types/models'

export interface DashboardStats {
  totalTickets: number
  openTickets: number
  inProgressTickets: number
  waitingConfirmTickets: number
  closedTickets: number
  avgResponseMinutes: number
  aiResolveRate: number
  totalAiCalls: number
  totalTokens: number
  totalDocs: number
  totalChunks: number
  recentTickets: {
    id: number
    ticketNo: string
    title: string
    customerName: string
    status: TicketStatus
    updatedAt: string
  }[]
  recentAudits: {
    id: number
    actor: string
    action: string
    target: string
    ip: string
    createdAt: string
  }[]
}

export function fetchDashboardStats() {
  return request.get<never, DashboardStats>('/dashboard/stats')
}