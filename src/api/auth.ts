import request from '@/utils/request'
import type { LoginPayload, LoginResult } from '@/types/models'

export function loginApi(payload: LoginPayload) {
  return request.post<never, LoginResult>('/auth/login', payload)
}