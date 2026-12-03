import request from '@/utils/request'

export interface KbDocItem {
  id: number
  title: string
  fileType: string
  fileSizeKb: number
  chunkCount: number
  status: string
  uploadedBy: string
  createdAt: string
}

export function fetchKbDocs() {
  return request.get<never, KbDocItem[]>('/knowledge/docs')
}

export function uploadKbDoc(file: File) {
  const formData = new FormData()
  formData.append('file', file)
  return request.post<never, { id: number; title: string; chunkCount: number }>('/knowledge/upload', formData)
}

export function deleteKbDoc(id: number) {
  return request.delete<never, void>(`/knowledge/docs/${id}`)
}