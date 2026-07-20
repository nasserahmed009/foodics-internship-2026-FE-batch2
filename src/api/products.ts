import { apiClient } from '@/api/client'
import type { Product } from '@/types/models'

export async function fetchProducts(): Promise<Product[]> {
  const { data } = await apiClient.get<Product[]>('/products')
  return data
}
