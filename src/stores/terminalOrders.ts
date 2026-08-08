import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Order } from '@/types/models'

const STORAGE_KEY = 'foolix_terminal_orders'
const MAX_REMEMBERED = 50

function readStored(): Order[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function persist(orders: Order[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders.slice(0, MAX_REMEMBERED)))
  } catch {
    // Storage full or unavailable — history just won't survive a reload.
  }
}

export const useTerminalOrdersStore = defineStore('terminalOrders', () => {
  const orders = ref<Order[]>(readStored())

  function remember(order: Order) {
    orders.value = [order, ...orders.value.filter((o) => o.id !== order.id)]
    persist(orders.value)
  }

  function getById(id: number): Order | undefined {
    return orders.value.find((o) => o.id === id)
  }

  return { orders, remember, getById }
})
