<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { RotateCcw, LayoutGrid, List } from 'lucide-vue-next'
import { useOpsOrdersStore } from '@/stores/opsOrders'
import { useToastStore } from '@/stores/toast'
import type { Order, OrderStatus, OrderType } from '@/types/models'
import { formatEGP } from '@/utils/formatters'
import { statusMeta, typeLabel, timeAgo } from '@/utils/orderMeta'
import { hueDotColor } from '@/utils/badgeHues'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import OrderDetailPanel from '@/components/dashboard/OrderDetailPanel.vue'

const ops = useOpsOrdersStore()
const toast = useToastStore()

onMounted(async () => {
  await ops.load()
  ops.startPolling((count) => {
    toast.push(`${count} new order${count > 1 ? 's' : ''} received`, 'info')
  })
})
onUnmounted(() => ops.stopPolling())

const statusFilter = ref<OrderStatus | 'all'>('all')
const typeFilter = ref<OrderType | 'all'>('all')
const sort = ref<'newest' | 'oldest'>('newest')
const search = ref('')
const view = ref<'table' | 'kanban'>('table')
const page = ref(1)
const pageSize = 7

const statusTabs: { value: OrderStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'ready', label: 'Ready' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

const filtered = computed(() => {
  let list = ops.orders.filter((o) => {
    if (statusFilter.value !== 'all' && o.status !== statusFilter.value) return false
    if (typeFilter.value !== 'all' && o.type !== typeFilter.value) return false
    if (search.value.trim() && !String(o.number).includes(search.value.trim().replace('#', ''))) return false
    return true
  })
  list = list.slice().sort((a, b) => {
    const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    return sort.value === 'newest' ? -diff : diff
  })
  return list
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)))
const currentPage = computed(() => Math.min(page.value, totalPages.value))
const pageRows = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filtered.value.slice(start, start + pageSize)
})
const pageInfo = computed(() => {
  if (filtered.value.length === 0) return 'Showing 0 of 0'
  const start = (currentPage.value - 1) * pageSize + 1
  const end = Math.min(currentPage.value * pageSize, filtered.value.length)
  return `Showing ${start}–${end} of ${filtered.value.length}`
})

const KANBAN_COLS: OrderStatus[] = ['pending', 'preparing', 'ready', 'completed']
const kanbanColumns = computed(() =>
  KANBAN_COLS.map((status) => ({
    status,
    meta: statusMeta(status),
    cards: filtered.value.filter((o) => o.status === status),
  })),
)

function destinationOf(o: Order): string {
  if (o.table != null) return `Table ${o.table}`
  if (o.customer) return o.customer.name
  return '—'
}
function itemCount(o: Order): number {
  return o.items.reduce((sum, i) => sum + i.qty, 0)
}

function dotColor(hue: string): string {
  return hueDotColor(hue as Parameters<typeof hueDotColor>[0])
}

const selectedOrder = ref<Order | null>(null)
function openOrder(o: Order) {
  selectedOrder.value = o
}
</script>

<template>
  <div class="p-4 sm:p-6">
    <div class="mb-4 flex flex-wrap items-center gap-3">
      <div class="flex flex-wrap gap-1.5">
        <button
          v-for="tab in statusTabs"
          :key="tab.value"
          type="button"
          class="h-[34px] cursor-pointer rounded-lg px-3 text-[13px] font-semibold"
          :style="
            statusFilter === tab.value
              ? { background: 'var(--fdx-bg-brand-solid)', color: '#fff' }
              : { background: 'var(--fdx-bg-primary)', color: 'var(--fdx-text-secondary)', boxShadow: 'inset 0 0 0 1px var(--fdx-border-primary)' }
          "
          @click="statusFilter = tab.value; page = 1"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="ml-auto flex flex-wrap items-center gap-2">
        <div class="w-full sm:w-[150px]">
          <label class="fdx-field">
            <span class="fdx-input fdx-input--sm">
              <input v-model="search" type="text" placeholder="Search #" class="fdx-input__control px-3" @input="page = 1" />
            </span>
          </label>
        </div>
        <div class="w-[calc(50%-4px)] sm:w-[130px]">
          <label class="fdx-select-wrap">
            <span class="fdx-select">
              <select v-model="typeFilter" @change="page = 1">
                <option value="all">All types</option>
                <option value="dine_in">Dine-in</option>
                <option value="takeaway">Takeaway</option>
                <option value="delivery">Delivery</option>
              </select>
              <span class="fdx-select__chevron">▾</span>
            </span>
          </label>
        </div>
        <div class="w-[calc(50%-4px)] sm:w-[140px]">
          <label class="fdx-select-wrap">
            <span class="fdx-select">
              <select v-model="sort">
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
              <span class="fdx-select__chevron">▾</span>
            </span>
          </label>
        </div>
        <div class="flex gap-0.5 rounded-lg p-[3px]" :style="{ background: 'var(--fdx-bg-tertiary)' }">
          <button
            type="button"
            class="flex h-[30px] cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[13px] font-semibold"
            :style="view === 'table' ? { background: 'var(--fdx-bg-primary)', color: 'var(--fdx-text-primary)', boxShadow: 'var(--fdx-shadow-sm)' } : { color: 'var(--fdx-text-tertiary)' }"
            @click="view = 'table'"
          >
            <List class="size-3.5" /> Table
          </button>
          <button
            type="button"
            class="flex h-[30px] cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[13px] font-semibold"
            :style="view === 'kanban' ? { background: 'var(--fdx-bg-primary)', color: 'var(--fdx-text-primary)', boxShadow: 'var(--fdx-shadow-sm)' } : { color: 'var(--fdx-text-tertiary)' }"
            @click="view = 'kanban'"
          >
            <LayoutGrid class="size-3.5" /> Board
          </button>
        </div>
      </div>
    </div>

    <div v-if="ops.state === 'loading'" class="fdx-table" :style="{ background: 'var(--fdx-bg-primary)', boxShadow: 'inset 0 0 0 1px var(--fdx-border-secondary)', borderRadius: '12px' }">
      <div v-for="i in 6" :key="i" class="h-14 animate-pulse border-b p-4" :style="{ borderColor: 'var(--fdx-border-secondary)' }">
        <div class="h-4 w-1/3 rounded" :style="{ background: 'var(--fdx-bg-tertiary)' }" />
      </div>
    </div>

    <div v-else-if="ops.state === 'error'" class="flex flex-col items-center gap-3 py-16 text-center">
      <p class="text-sm font-medium" :style="{ color: 'var(--fdx-text-secondary)' }">{{ ops.error }}</p>
      <button type="button" class="fdx-btn fdx-btn--secondary fdx-btn--md" @click="ops.load()">
        <RotateCcw class="size-3.5" /> Retry
      </button>
    </div>

    <div v-else-if="filtered.length === 0" class="flex flex-col items-center gap-2 py-16 text-center">
      <p class="text-sm font-medium" :style="{ color: 'var(--fdx-text-secondary)' }">No orders match these filters.</p>
    </div>

    <!-- Table view -->
    <div v-else-if="view === 'table'" class="overflow-x-auto rounded-xl" :style="{ background: 'var(--fdx-bg-primary)', boxShadow: 'inset 0 0 0 1px var(--fdx-border-secondary)' }">
      <div class="min-w-[760px]">
      <div
        class="flex items-center gap-4 rounded-t-xl px-5 py-2.5 text-xs font-semibold uppercase tracking-wide"
        :style="{ background: 'var(--fdx-bg-secondary)', color: 'var(--fdx-text-tertiary)' }"
      >
        <div class="w-16">Order</div>
        <div class="w-[110px]">Type</div>
        <div class="flex-1">Destination</div>
        <div class="w-[90px]">Items</div>
        <div class="w-[100px]">Total</div>
        <div class="w-[90px]">Time</div>
        <div class="w-[110px]">Status</div>
      </div>
      <button
        v-for="o in pageRows"
        :key="o.id"
        type="button"
        class="flex w-full cursor-pointer items-center gap-4 px-5 py-3.5 text-left"
        :style="{ boxShadow: 'inset 0 -1px 0 var(--fdx-border-secondary)' }"
        @click="openOrder(o)"
      >
        <div class="w-16 text-sm font-bold" :style="{ color: 'var(--fdx-text-primary)' }">#{{ o.number }}</div>
        <div class="w-[110px] text-[13px]" :style="{ color: 'var(--fdx-text-secondary)' }">{{ typeLabel(o.type) }}</div>
        <div class="flex-1 text-[13px]" :style="{ color: 'var(--fdx-text-secondary)' }">{{ destinationOf(o) }}</div>
        <div class="w-[90px] text-[13px]" :style="{ color: 'var(--fdx-text-tertiary)' }">{{ itemCount(o) }} items</div>
        <div class="w-[100px] text-sm font-semibold" :style="{ color: 'var(--fdx-text-primary)' }">{{ formatEGP(o.total) }}</div>
        <div class="w-[90px] text-[13px]" :style="{ color: 'var(--fdx-text-tertiary)' }">{{ timeAgo(o.createdAt) }}</div>
        <div class="w-[110px]">
          <BaseBadge :hue="statusMeta(o.status).hue" dot size="sm">{{ statusMeta(o.status).label }}</BaseBadge>
        </div>
      </button>

      <div class="flex items-center justify-between px-5 py-3">
        <span class="text-[13px]" :style="{ color: 'var(--fdx-text-tertiary)' }">{{ pageInfo }}</span>
        <div class="flex gap-2">
          <button
            type="button"
            class="fdx-btn fdx-btn--secondary fdx-btn--md"
            :disabled="currentPage <= 1"
            @click="page = currentPage - 1"
          >
            Previous
          </button>
          <button
            type="button"
            class="fdx-btn fdx-btn--secondary fdx-btn--md"
            :disabled="currentPage >= totalPages"
            @click="page = currentPage + 1"
          >
            Next
          </button>
        </div>
      </div>
      </div>
    </div>

    <!-- Kanban view -->
    <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div v-for="col in kanbanColumns" :key="col.status" class="flex flex-col gap-2.5">
        <div class="flex items-center gap-2 px-1">
          <span class="size-2 rounded-full" :style="{ background: dotColor(col.meta.hue) }" />
          <span class="text-sm font-semibold" :style="{ color: 'var(--fdx-text-primary)' }">{{ col.meta.label }}</span>
          <span class="text-xs" :style="{ color: 'var(--fdx-text-quaternary)' }">{{ col.cards.length }}</span>
        </div>
        <button
          v-for="o in col.cards"
          :key="o.id"
          type="button"
          class="cursor-pointer rounded-xl p-3.5 text-left"
          :style="{ background: 'var(--fdx-bg-primary)', boxShadow: 'inset 0 0 0 1px var(--fdx-border-secondary)' }"
          @click="openOrder(o)"
        >
          <div class="mb-1 flex items-center justify-between">
            <span class="text-sm font-bold" :style="{ color: 'var(--fdx-text-primary)' }">#{{ o.number }}</span>
            <span class="text-xs" :style="{ color: 'var(--fdx-text-quaternary)' }">{{ timeAgo(o.createdAt) }}</span>
          </div>
          <div class="mb-2 text-xs" :style="{ color: 'var(--fdx-text-tertiary)' }">
            {{ typeLabel(o.type) }}<template v-if="destinationOf(o) !== '—'"> · {{ destinationOf(o) }}</template>
          </div>
          <div class="flex items-center justify-between text-[13px]">
            <span :style="{ color: 'var(--fdx-text-tertiary)' }">{{ itemCount(o) }} items</span>
            <span class="font-semibold" :style="{ color: 'var(--fdx-text-primary)' }">{{ formatEGP(o.total) }}</span>
          </div>
        </button>
      </div>
    </div>

    <OrderDetailPanel v-if="selectedOrder" :order="selectedOrder" @close="selectedOrder = null" />
  </div>
</template>
