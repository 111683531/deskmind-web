// 1. 通用接口响应与分页泛型（所有后端接口统一复用）
export interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

export interface PaginatedData<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

// 2. 用户与 RBAC 角色权限
export type UserRole = 'admin' | 'agent' | 'staff'

export interface UserInfo {
  id: number
  username: string
  email: string
  role: UserRole
  createdAt: string
}

export interface LoginPayload {
  username: string
  password: string
}

export interface LoginResult {
  accessToken: string
  refreshToken?: string
  user: UserInfo
}

// 3. 企业知识库文档与 RAG 引用源
export type DocIndexStatus = 'pending' | 'indexing' | 'ready' | 'failed'

export interface KnowledgeDoc {
  id: number
  title: string
  fileType: 'pdf' | 'docx' | 'md'
  fileSizeKb: number
  chunkCount: number
  status: DocIndexStatus
  uploadedBy: string
  updatedAt: string
}

export interface DocCitation {
  docId: number
  docTitle: string
  chunkIndex: number
  snippet: string
  score: number
}

// 4. 智能工单状态机
export type TicketStatus = 'open' | 'in_progress' | 'waiting_confirm' | 'closed'
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface TicketItem {
  id: number
  ticketNo: string
  title: string
  customerName: string
  status: TicketStatus
  priority: TicketPriority
  assigneeName?: string
  aiDraftReply?: string
  createdAt: string
  updatedAt: string
}

// 筛选参数（全部可选）
export interface TicketQueryParams {
  keyword?: string
  status?: TicketStatus | ''
  priority?: TicketPriority | ''
  page: number
  pageSize: number
}

// 工具类型实战：更新工单时只允许改状态、优先级、指派人，且都是可选字段
export type TicketUpdatePayload = Partial<
  Pick<TicketItem, 'status' | 'priority' | 'assigneeName' | 'aiDraftReply'>
>

// 5. 模型热切换配置（支持本地 Ollama / 云端 OpenAI 兼容 API）
export type ModelProvider = 'ollama' | 'openai_compatible'

export interface ModelConfig {
  provider: ModelProvider
  baseUrl: string
  modelName: string
  apiKey?: string
  temperature: number
}