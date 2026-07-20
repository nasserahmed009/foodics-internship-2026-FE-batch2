import type { OrderStatus, OrderType } from '@/types/models'

const STATUS_META: Record<OrderStatus, { label: string; dot: string }> = {
  pending: { label: 'Pending', dot: '#F79009' },
  preparing: { label: 'Preparing', dot: '#2E90FA' },
  ready: { label: 'Ready', dot: '#17B26A' },
  completed: { label: 'Completed', dot: '#98A2B3' },
  cancelled: { label: 'Cancelled', dot: '#F04438' },
}

const TYPE_LABEL: Record<OrderType, string> = {
  dine_in: 'Dine-in',
  takeaway: 'Takeaway',
  delivery: 'Delivery',
}

export function statusMeta(status: OrderStatus) {
  return STATUS_META[status] ?? { label: status, dot: '#98A2B3' }
}

export function typeLabel(type: OrderType): string {
  return TYPE_LABEL[type] ?? type
}

export function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime()
  const min = Math.max(0, Math.floor(diffMs / 60000))
  if (min < 1) return 'just now'
  if (min < 60) return `${min}m ago`
  const h = Math.floor(min / 60)
  return `${h}h ${min % 60}m ago`
}
