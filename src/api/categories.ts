import { apiClient } from '@/api/client'
import type { Category } from '@/types/models'

export async function fetchCategories(): Promise<Category[]> {
  const { data } = await apiClient.get<Category[]>('/categories')
  return data
}
