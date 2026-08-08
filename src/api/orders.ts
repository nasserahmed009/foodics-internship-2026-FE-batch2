import { apiClient } from '@/api/client'
import type { Customer, Order, OrderStatus, OrderType } from '@/types/models'

export interface CreateOrderItemPayload {
  productId: number
  name: string
  qty: number
  unitPrice: number
  modifiers: { name: string; price: number }[]
}

export interface CreateOrderPayload {
  type: OrderType
  table?: number
  customer?: Customer
  notes?: string
  items: CreateOrderItemPayload[]
}

export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  const { data } = await apiClient.post<Order>('/orders', payload)
  return data
}

export async function fetchOrder(id: number): Promise<Order> {
  const { data } = await apiClient.get<Order>(`/orders/${id}`)
  return data
}

export async function fetchOrders(): Promise<Order[]> {
  const { data } = await apiClient.get<Order[]>('/orders', {
    params: { _sort: 'createdAt', _order: 'desc' },
  })
  return data
}

export async function updateOrderStatus(id: number, status: OrderStatus): Promise<Order> {
  const { data } = await apiClient.patch<Order>(`/orders/${id}`, { status })
  return data
}
