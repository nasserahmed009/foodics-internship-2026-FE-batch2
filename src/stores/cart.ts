import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import type { CartLine, Customer, Order, OrderType, Product, SelectedModifier } from '@/types/models'

const TAX_RATE = 0.14
const STORAGE_KEY = 'foolix_cart'

function makeLineId() {
  return 'L' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

interface PersistedCart {
  lines: CartLine[]
  orderType: OrderType
  table: string
  customer: Customer
  notes: string
}

function readPersisted(): PersistedCart | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || !Array.isArray(parsed.lines)) return null
    return parsed as PersistedCart
  } catch {
    return null
  }
}

export const useCartStore = defineStore('cart', () => {
  const persisted = readPersisted()

  const lines = ref<CartLine[]>(persisted?.lines ?? [])
  const orderType = ref<OrderType>(persisted?.orderType ?? 'dine_in')
  const table = ref(persisted?.table ?? '')
  const customer = ref<Customer>(persisted?.customer ?? { name: '', phone: '', address: '' })
  /** General order notes, entered directly in the cart panel. */
  const notes = ref(persisted?.notes ?? '')

  // Survives a page refresh — a cashier mid-order shouldn't lose it to an
  // accidental reload. Cleared explicitly on resetForNewOrder().
  // flush: 'sync' matters here — the default (batched/async) flush queues
  // the write for the next microtask, so a refresh fired immediately after
  // typing or tapping "add" could beat the write to localStorage and the
  // cart would silently come back empty. Sync flush writes it inline with
  // the mutation itself, before control ever returns to the browser.
  watch(
    [lines, orderType, table, customer, notes],
    () => {
      try {
        const snapshot: PersistedCart = {
          lines: lines.value,
          orderType: orderType.value,
          table: table.value,
          customer: customer.value,
          notes: notes.value,
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot))
      } catch {
        // Storage full/unavailable — cart just won't survive a reload.
      }
    },
    { deep: true, flush: 'sync' },
  )

  const lineCount = computed(() => lines.value.length)
  const itemCount = computed(() => lines.value.reduce((sum, l) => sum + l.qty, 0))

  function lineUnitPrice(line: CartLine): number {
    return line.unitPrice + line.modifiers.reduce((sum, m) => sum + m.price, 0)
  }
  function lineTotal(line: CartLine): number {
    return lineUnitPrice(line) * line.qty
  }

  const subtotal = computed(() => lines.value.reduce((sum, l) => sum + lineTotal(l), 0))
  const vat = computed(() => subtotal.value * TAX_RATE)
  const total = computed(() => subtotal.value + vat.value)

  const isEmpty = computed(() => lines.value.length === 0)

  /** Quick-add from the product grid: merges into an existing plain (no
   *  modifiers, no note) line for the same product, otherwise creates one. */
  function addProduct(product: Product) {
    const existing = lines.value.find(
      (l) => l.productId === product.id && l.modifiers.length === 0 && !l.note,
    )
    if (existing) {
      existing.qty += 1
      return
    }
    lines.value.push({
      lineId: makeLineId(),
      productId: product.id,
      name: product.name,
      imageUrl: product.imageUrl,
      unitPrice: product.price,
      modifiers: [],
      qty: 1,
      note: '',
    })
  }

  function updateLine(lineId: string, changes: { modifiers?: SelectedModifier[]; qty?: number; note?: string }) {
    const line = lines.value.find((l) => l.lineId === lineId)
    if (!line) return
    if (changes.modifiers !== undefined) line.modifiers = changes.modifiers
    if (changes.qty !== undefined) line.qty = Math.max(1, changes.qty)
    if (changes.note !== undefined) line.note = changes.note
  }

  function incLine(lineId: string) {
    const line = lines.value.find((l) => l.lineId === lineId)
    if (line) line.qty += 1
  }
  function decLine(lineId: string) {
    const line = lines.value.find((l) => l.lineId === lineId)
    if (!line) return
    if (line.qty <= 1) {
      removeLine(lineId)
    } else {
      line.qty -= 1
    }
  }
  function removeLine(lineId: string) {
    lines.value = lines.value.filter((l) => l.lineId !== lineId)
  }
  function clearLines() {
    lines.value = []
  }

  /** Folds per-line special instructions into the single order-level notes
   *  string, since the API only supports one `notes` field per order. */
  function buildOrderNotes(): string {
    const parts: string[] = []
    if (notes.value.trim()) parts.push(notes.value.trim())
    lines.value
      .filter((l) => l.note.trim())
      .forEach((l) => parts.push(`${l.name}: ${l.note.trim()}`))
    return parts.join(' | ')
  }

  function resetForNewOrder() {
    lines.value = []
    orderType.value = 'dine_in'
    table.value = ''
    customer.value = { name: '', phone: '', address: '' }
    notes.value = ''
  }

  /** Rebuilds the cart from a past order, e.g. for "Recall order". Looks up
   *  each product for a fresh image/price where still available. */
  function loadFromOrder(order: Order, lookupProduct: (id: number) => Product | undefined) {
    lines.value = order.items.map((item) => {
      const product = lookupProduct(item.productId)
      const modTotal = item.modifiers.reduce((sum, m) => sum + m.price, 0)
      return {
        lineId: makeLineId(),
        productId: item.productId,
        name: item.name,
        imageUrl: product?.imageUrl ?? '',
        unitPrice: product?.price ?? item.unitPrice - modTotal,
        modifiers: item.modifiers.map((m, idx) => ({
          modifierId: product?.modifiers.find((pm) => pm.name === m.name)?.id ?? idx,
          name: m.name,
          price: m.price,
        })),
        qty: item.qty,
        note: '',
      }
    })
    orderType.value = order.type
    table.value = order.table != null ? String(order.table) : ''
    customer.value = order.customer ? { ...order.customer } : { name: '', phone: '', address: '' }
    notes.value = ''
  }

  return {
    lines,
    orderType,
    table,
    customer,
    notes,
    lineCount,
    itemCount,
    isEmpty,
    subtotal,
    vat,
    total,
    lineUnitPrice,
    lineTotal,
    addProduct,
    updateLine,
    incLine,
    decLine,
    removeLine,
    clearLines,
    buildOrderNotes,
    resetForNewOrder,
    loadFromOrder,
  }
})
