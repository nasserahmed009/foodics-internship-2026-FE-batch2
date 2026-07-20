<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, RotateCcw, FileText, Star } from 'lucide-vue-next'
import { useTerminalOrdersStore } from '@/stores/terminalOrders'
import { useCatalogStore } from '@/stores/catalog'
import { useCartStore } from '@/stores/cart'
import { useToastStore } from '@/stores/toast'
import { useUiStore } from '@/stores/ui'
import type { Order } from '@/types/models'
import { formatEGP } from '@/utils/formatters'
import { typeLabel, timeAgo } from '@/utils/orderMeta'

const router = useRouter()
const terminalOrders = useTerminalOrdersStore()
const catalog = useCatalogStore()
const cart = useCartStore()
const toast = useToastStore()
const ui = useUiStore()

onMounted(() => catalog.load())

function itemsSummary(order: Order): string {
  return order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')
}

function recall(order: Order) {
  cart.loadFromOrder(order, catalog.productById)
  toast.push(`Order #${order.number} recalled into cart`)
  router.push('/cashier')
}

function openReceipt(order: Order) {
  router.push(`/cashier/receipt/${order.id}`)
}
</script>

<template>
  <div class="min-h-screen" :style="{ background: 'var(--fdx-bg-secondary)' }">
    <div class="mx-auto max-w-3xl px-6 py-6">
      <div class="mb-6 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button
            type="button"
            class="flex size-9 items-center justify-center rounded-lg"
            :style="{ color: 'var(--fdx-text-secondary)', boxShadow: 'inset 0 0 0 1px var(--fdx-border-primary)' }"
            aria-label="Back"
            @click="router.push('/cashier')"
          >
            <ArrowLeft class="size-4" />
          </button>
          <div>
            <div class="text-lg font-semibold" :style="{ color: 'var(--fdx-text-primary)' }">Order history</div>
            <div class="text-xs" :style="{ color: 'var(--fdx-text-tertiary)' }">
              Orders placed from this terminal
            </div>
          </div>
        </div>
        <button
          type="button"
          class="flex size-9 items-center justify-center rounded-lg"
          :style="{ color: 'var(--fdx-text-secondary)', boxShadow: 'inset 0 0 0 1px var(--fdx-border-primary)' }"
          :aria-label="ui.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
          @click="ui.toggleTheme"
        >
          <Star class="size-3.5" />
        </button>
      </div>

      <div v-if="terminalOrders.orders.length === 0" class="fdx-card text-center">
        <p class="text-sm" :style="{ color: 'var(--fdx-text-tertiary)' }">
          No orders placed from this terminal yet.
        </p>
      </div>

      <div v-else class="flex flex-col gap-3">
        <div v-for="order in terminalOrders.orders" :key="order.id" class="fdx-card">
          <div class="mb-2 flex items-start justify-between gap-3">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-semibold" :style="{ color: 'var(--fdx-text-primary)' }">#{{ order.number }}</span>
              <span
                class="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                :style="{ background: 'var(--fdx-bg-brand-primary)', color: 'var(--fdx-text-brand)' }"
              >
                {{ typeLabel(order.type) }}
              </span>
              <span class="text-xs" :style="{ color: 'var(--fdx-text-quaternary)' }">{{ timeAgo(order.createdAt) }}</span>
            </div>
            <span class="shrink-0 font-semibold" :style="{ color: 'var(--fdx-text-primary)' }">
              {{ formatEGP(order.total) }}
            </span>
          </div>
          <p class="mb-3 text-sm" :style="{ color: 'var(--fdx-text-secondary)' }">{{ itemsSummary(order) }}</p>
          <div class="flex gap-2">
            <button type="button" class="fdx-btn fdx-btn--secondary fdx-btn--md" @click="recall(order)">
              <RotateCcw class="size-3.5" />
              Recall order
            </button>
            <button type="button" class="fdx-btn fdx-btn--secondary fdx-btn--md" @click="openReceipt(order)">
              <FileText class="size-3.5" />
              Receipt
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
