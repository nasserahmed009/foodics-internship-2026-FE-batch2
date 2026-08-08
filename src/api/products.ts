import { apiClient } from '@/api/client'
import type { Product } from '@/types/models'

export interface ProductFilters {
  categoryId?: number
  available?: boolean
  q?: string
}

export async function fetchProducts(filters: ProductFilters = {}): Promise<Product[]> {
  const { data } = await apiClient.get<Product[]>('/products', {
    params: {
      categoryId: filters.categoryId,
      available: filters.available,
      q: filters.q?.trim() || undefined,
    },
  })
  return data
}

/** Only name/price/available are documented as accepted PATCH fields —
 *  category, description, and modifiers aren't editable via this API. */
export interface UpdateProductPayload {
  name?: string
  price?: number
  available?: boolean
}

export async function updateProduct(id: number, payload: UpdateProductPayload): Promise<Product> {
  const { data } = await apiClient.patch<Product>(`/products/${id}`, payload)
  return data
}
