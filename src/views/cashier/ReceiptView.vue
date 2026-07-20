<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Printer } from 'lucide-vue-next'
import { useTerminalOrdersStore } from '@/stores/terminalOrders'
import { useAuthStore } from '@/stores/auth'
import { fetchOrder } from '@/api/orders'
import type { Order } from '@/types/models'
import { formatEGP, formatDateTime } from '@/utils/formatters'
import { typeLabel } from '@/utils/orderMeta'

const route = useRoute()
const router = useRouter()
const terminalOrders = useTerminalOrdersStore()
const auth = useAuthStore()

const order = ref<Order | null>(null)
const loadError = ref('')

onMounted(async () => {
  const id = Number(route.params.id)
  const local = terminalOrders.getById(id)
  if (local) {
    order.value = local
    return
  }
  try {
    order.value = await fetchOrder(id)
  } catch (err) {
    loadError.value = err instanceof Error ? err.message : 'Could not load this order.'
  }
})

function print() {
  window.print()
}
</script>

<template>
  <div class="min-h-screen" :style="{ background: 'var(--fdx-bg-secondary)' }">
    <div class="mx-auto max-w-md px-6 py-6">
      <div class="no-print mb-6 flex items-center justify-between">
        <button
          type="button"
          class="flex cursor-pointer items-center gap-1.5 text-sm font-medium"
          :style="{ color: 'var(--fdx-text-brand)' }"
          @click="router.back()"
        >
          <ArrowLeft class="size-4" />
          Back
        </button>
        <button v-if="order" type="button" class="fdx-btn fdx-btn--primary fdx-btn--md" @click="print">
          <Printer class="size-3.5" />
          Print receipt
        </button>
      </div>

      <div v-if="loadError" class="fdx-card text-center">
        <p class="text-sm" :style="{ color: 'var(--fdx-text-error)' }">{{ loadError }}</p>
      </div>

      <div v-else-if="!order" class="fdx-card text-center">
        <p class="text-sm" :style="{ color: 'var(--fdx-text-tertiary)' }">Loading receipt…</p>
      </div>

      <div v-else id="receipt" class="fdx-card">
        <div class="mb-4 text-center">
          <div class="text-xl font-bold" :style="{ color: 'var(--fdx-text-primary)' }">Foolix</div>
          <div class="text-[13px] font-medium" :style="{ color: 'var(--fdx-text-brand)' }">
            Foul &amp; Ta3meya · Tahrir Branch
          </div>
          <div class="text-xs" :style="{ color: 'var(--fdx-text-quaternary)' }">
            14 Tahrir St., Cairo · 02 2792 0000
          </div>
        </div>

        <div class="my-3 border-t border-dashed" :style="{ borderColor: 'var(--fdx-border-secondary)' }" />

        <div class="flex flex-col gap-1 text-sm">
          <div class="flex justify-between">
            <span :style="{ color: 'var(--fdx-text-tertiary)' }">Order</span>
            <span class="font-medium" :style="{ color: 'var(--fdx-text-primary)' }">#{{ order.number }}</span>
          </div>
          <div class="flex justify-between">
            <span :style="{ color: 'var(--fdx-text-tertiary)' }">Date</span>
            <span class="font-medium" :style="{ color: 'var(--fdx-text-primary)' }">{{ formatDateTime(order.createdAt) }}</span>
          </div>
          <div class="flex justify-between">
            <span :style="{ color: 'var(--fdx-text-tertiary)' }">Type</span>
            <span class="font-medium" :style="{ color: 'var(--fdx-text-primary)' }">{{ typeLabel(order.type) }}</span>
          </div>
          <div class="flex justify-between">
            <span :style="{ color: 'var(--fdx-text-tertiary)' }">Cashier</span>
            <span class="font-medium" :style="{ color: 'var(--fdx-text-primary)' }">{{ auth.user?.name ?? '—' }}</span>
          </div>
        </div>

        <div class="my-3 border-t border-dashed" :style="{ borderColor: 'var(--fdx-border-secondary)' }" />

        <div class="flex flex-col gap-1.5 text-sm">
          <div v-for="item in order.items" :key="item.productId + item.name" class="flex justify-between">
            <span :style="{ color: 'var(--fdx-text-secondary)' }">{{ item.qty }}× {{ item.name }}</span>
            <span class="font-medium" :style="{ color: 'var(--fdx-text-primary)' }">{{ formatEGP(item.lineTotal) }}</span>
          </div>
        </div>

        <div class="my-3 border-t border-dashed" :style="{ borderColor: 'var(--fdx-border-secondary)' }" />

        <div class="flex flex-col gap-1 text-sm">
          <div class="flex justify-between">
            <span :style="{ color: 'var(--fdx-text-tertiary)' }">Subtotal</span>
            <span :style="{ color: 'var(--fdx-text-secondary)' }">{{ formatEGP(order.subtotal) }}</span>
          </div>
          <div class="flex justify-between">
            <span :style="{ color: 'var(--fdx-text-tertiary)' }">VAT (14%)</span>
            <span :style="{ color: 'var(--fdx-text-secondary)' }">{{ formatEGP(order.tax) }}</span>
          </div>
          <div class="flex justify-between text-base font-bold" :style="{ color: 'var(--fdx-text-primary)' }">
            <span>Total</span>
            <span>{{ formatEGP(order.total) }}</span>
          </div>
        </div>

        <p class="mt-5 text-center text-xs" :style="{ color: 'var(--fdx-text-quaternary)' }">
          شكراً لزيارتكم · Thank you, see you soon!
        </p>
      </div>
    </div>
  </div>
</template>

<style>
@media print {
  .no-print {
    display: none !important;
  }
  body * {
    visibility: hidden;
  }
  #receipt,
  #receipt * {
    visibility: visible;
  }
  #receipt {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    box-shadow: none !important;
  }
}
</style>
