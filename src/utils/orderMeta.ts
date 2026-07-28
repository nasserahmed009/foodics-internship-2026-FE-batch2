import type { OrderStatus, OrderType, Role } from '@/types/models'
import type { BadgeHue } from '@/utils/badgeHues'

// Status → hue mapping straight from the Fdx design system doc:
// pending=warning · preparing=blue · ready=success · completed=gray · cancelled=error
const STATUS_META: Record<OrderStatus, { label: string; hue: BadgeHue }> = {
  pending: { label: 'Pending', hue: 'warning' },
  preparing: { label: 'Preparing', hue: 'blue' },
  ready: { label: 'Ready', hue: 'success' },
  completed: { label: 'Completed', hue: 'gray' },
  cancelled: { label: 'Cancelled', hue: 'error' },
}

// Role → hue mapping, also from the doc: cashier=success · admin=brand
const ROLE_META: Record<Role, { label: string; hue: BadgeHue }> = {
  cashier: { label: 'Cashier', hue: 'success' },
  admin: { label: 'Operations', hue: 'brand' },
}

const TYPE_LABEL: Record<OrderType, string> = {
  dine_in: 'Dine-in',
  takeaway: 'Takeaway',
  delivery: 'Delivery',
}

export function statusMeta(status: OrderStatus) {
  return STATUS_META[status] ?? { label: status, hue: 'gray' as BadgeHue }
}

export function roleMeta(role: Role) {
  return ROLE_META[role] ?? { label: role, hue: 'gray' as BadgeHue }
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
