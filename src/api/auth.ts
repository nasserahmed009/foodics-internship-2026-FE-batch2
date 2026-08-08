import { apiClient } from '@/api/client'
import type { LoginResponse } from '@/types/models'

export interface LoginPayload {
  email: string
  password: string
}

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>('/login', payload)
  return data
}
