import request from '@/utils/request'

export type ModelProviderType = 'mock' | 'openai_compatible' | 'ollama'

export interface ModelSettingForm {
  provider: ModelProviderType
  baseUrl: string
  modelName: string
  apiKey: string
  temperature: number
  webhookUrl: string
}

export function getModelSetting() {
  return request.get<never, ModelSettingForm>('/settings/model')
}

export function updateModelSetting(payload: ModelSettingForm) {
  return request.put<never, ModelSettingForm>('/settings/model', payload)
}

export function testWebhookApi() {
  return request.post<never, { ok: boolean; message: string }>('/settings/webhook-test')
}