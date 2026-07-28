import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { fetchOrders, updateOrderStatus } from '@/api/orders'
import type { Order, OrderStatus } from '@/types/models'

export type FetchState = 'idle' | 'loading' | 'ready' | 'error'

const POLL_INTERVAL_MS = 8000

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: 'preparing',
  preparing: 'ready',
  ready: 'completed',
}

export const useOpsOrdersStore = defineStore('opsOrders', () => {
  const orders = ref<Order[]>([])
  const state = ref<FetchState>('idle')
  const error = ref('')
  const lastUpdatedAt = ref<Date | null>(null)

  let pollHandle: ReturnType<typeof setInterval> | null = null
  let knownIds = new Set<number>()

  async function load(opts: { silent?: boolean } = {}) {
    if (!opts.silent) state.value = 'loading'
    try {
      const data = await fetchOrders()
      const previousKnown = knownIds
      knownIds = new Set(data.map((o) => o.id))
      const newCount = opts.silent
        ? data.filter((o) => !previousKnown.has(o.id)).length
        : 0
      orders.value = data
      lastUpdatedAt.value = new Date()
      state.value = 'ready'
      error.value = ''
      return newCount
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to load orders.'
      state.value = 'error'
      return 0
    }
  }

  function startPolling(onNewOrders?: (count: number) => void) {
    stopPolling()
    pollHandle = setInterval(async () => {
      const newCount = await load({ silent: true })
      if (newCount > 0) onNewOrders?.(newCount)
    }, POLL_INTERVAL_MS)
  }

  function stopPolling() {
    if (pollHandle) {
      clearInterval(pollHandle)
      pollHandle = null
    }
  }

  function nextStatus(status: OrderStatus): OrderStatus | undefined {
    return NEXT_STATUS[status]
  }

  /** Optimistic status transition — updates the UI immediately, reverts on API failure. */
  async function setStatus(id: number, status: OrderStatus) {
    const order = orders.value.find((o) => o.id === id)
    if (!order) throw new Error('Order not found.')
    const previous = order.status
    order.status = status
    try {
      const updated = await updateOrderStatus(id, status)
      Object.assign(order, updated)
      return order
    } catch (err) {
      order.status = previous
      throw err
    }
  }

  const kitchenTickets = computed(() =>
    orders.value
      .filter((o) => o.status === 'pending' || o.status === 'preparing')
      .slice()
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
  )

  return {
    orders,
    state,
    error,
    lastUpdatedAt,
    load,
    startPolling,
    stopPolling,
    nextStatus,
    setStatus,
    kitchenTickets,
  }
})
