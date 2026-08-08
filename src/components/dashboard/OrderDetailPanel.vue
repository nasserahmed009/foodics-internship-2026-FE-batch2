<script setup lang="ts">
import { computed, ref } from 'vue'
import { X } from 'lucide-vue-next'
import type { Order, OrderStatus } from '@/types/models'
import { useOpsOrdersStore } from '@/stores/opsOrders'
import { useToastStore } from '@/stores/toast'
import { formatEGP } from '@/utils/formatters'
import { statusMeta, typeLabel, timeAgo } from '@/utils/orderMeta'
import { hueDotColor } from '@/utils/badgeHues'
import BaseBadge from '@/components/ui/BaseBadge.vue'

const props = defineProps<{ order: Order }>()
const emit = defineEmits<{ close: [] }>()

const ops = useOpsOrdersStore()
const toast = useToastStore()

const isAdvancing = ref(false)
const isCancelling = ref(false)

const meta = computed(() => statusMeta(props.order.status))
const next = computed(() => ops.nextStatus(props.order.status))
const canCancel = computed(() => props.order.status !== 'completed' && props.order.status !== 'cancelled')

const STEPS: OrderStatus[] = ['pending', 'preparing', 'ready', 'completed']
const timeline = computed(() => {
  if (props.order.status === 'cancelled') {
    return [{ label: 'Order cancelled', hue: 'error' as const, active: true }]
  }
  const idx = STEPS.indexOf(props.order.status)
  return STEPS.map((s, i) => ({
    label: statusMeta(s).label,
    hue: statusMeta(s).hue,
    active: i <= idx,
  }))
})

async function advance() {
  const target = next.value
  if (!target || isAdvancing.value) return
  isAdvancing.value = true
  try {
    await ops.setStatus(props.order.id, target)
    toast.push(`Order #${props.order.number} marked ${statusMeta(target).label.toLowerCase()}`)
  } catch (err) {
    toast.push(err instanceof Error ? err.message : 'Could not update the order.', 'error')
  } finally {
    isAdvancing.value = false
  }
}

async function cancel() {
  if (!window.confirm(`Cancel order #${props.order.number}? This cannot be undone.`)) return
  isCancelling.value = true
  try {
    await ops.setStatus(props.order.id, 'cancelled')
    toast.push(`Order #${props.order.number} cancelled`, 'error')
    emit('close')
  } catch (err) {
    toast.push(err instanceof Error ? err.message : 'Could not cancel the order.', 'error')
  } finally {
    isCancelling.value = false
  }
}
</script>

<template>
  <div class="fixed inset-0 z-[60] flex justify-end" :style="{ background: 'rgba(12,17,29,0.45)' }" @mousedown.self="emit('close')">
    <div
      class="flex h-full w-full max-w-md flex-col overflow-y-auto"
      :style="{ background: 'var(--fdx-bg-primary)', boxShadow: 'var(--fdx-shadow-xl)' }"
    >
      <div class="flex shrink-0 items-center justify-between px-6 py-5" :style="{ boxShadow: 'inset 0 -1px 0 var(--fdx-border-secondary)' }">
        <div>
          <div class="text-xl font-bold" :style="{ color: 'var(--fdx-text-primary)' }">#{{ order.number }}</div>
          <div class="mt-1 flex items-center gap-2">
            <BaseBadge :hue="meta.hue" dot size="sm">{{ meta.label }}</BaseBadge>
            <BaseBadge hue="gray" size="sm">{{ typeLabel(order.type) }}</BaseBadge>
          </div>
        </div>
        <button
          type="button"
          class="flex size-8 items-center justify-center rounded-full"
          :style="{ color: 'var(--fdx-text-secondary)' }"
          aria-label="Close"
          @click="emit('close')"
        >
          <X class="size-4" />
        </button>
      </div>

      <div class="flex flex-col gap-6 p-6">
        <div class="text-xs" :style="{ color: 'var(--fdx-text-quaternary)' }">
          Created {{ timeAgo(order.createdAt) }}
        </div>

        <div v-if="order.table != null || order.customer" class="rounded-xl p-3.5 text-sm" :style="{ background: 'var(--fdx-bg-tertiary)' }">
          <div v-if="order.table != null" :style="{ color: 'var(--fdx-text-secondary)' }">Table {{ order.table }}</div>
          <template v-else-if="order.customer">
            <div class="font-medium" :style="{ color: 'var(--fdx-text-primary)' }">{{ order.customer.name }}</div>
            <div :style="{ color: 'var(--fdx-text-secondary)' }">{{ order.customer.phone }}</div>
            <div v-if="order.customer.address" :style="{ color: 'var(--fdx-text-secondary)' }">{{ order.customer.address }}</div>
          </template>
        </div>

        <div v-if="order.notes" class="rounded-xl p-3.5 text-sm" :style="{ background: 'var(--fdx-bg-tertiary)', color: 'var(--fdx-text-secondary)' }">
          {{ order.notes }}
        </div>

        <!-- Status timeline -->
        <div class="flex flex-col gap-2.5">
          <div v-for="step in timeline" :key="step.label" class="flex items-center gap-2.5">
            <span
              class="size-3 shrink-0 rounded-full"
              :style="{ background: step.active ? hueDotColor(step.hue) : 'var(--fdx-border-primary)' }"
            />
            <span class="text-[13px] font-medium" :style="{ color: step.active ? 'var(--fdx-text-primary)' : 'var(--fdx-text-quaternary)' }">
              {{ step.label }}
            </span>
          </div>
        </div>

        <!-- Items -->
        <div class="flex flex-col gap-3">
          <div v-for="(item, idx) in order.items" :key="idx" class="text-sm">
            <div class="flex justify-between">
              <span class="font-medium" :style="{ color: 'var(--fdx-text-primary)' }">{{ item.qty }}× {{ item.name }}</span>
              <span class="font-medium" :style="{ color: 'var(--fdx-text-primary)' }">{{ formatEGP(item.lineTotal) }}</span>
            </div>
            <div v-if="item.modifiers.length" class="text-xs" :style="{ color: 'var(--fdx-text-tertiary)' }">
              {{ item.modifiers.map((m) => m.name).join(' · ') }}
            </div>
          </div>
        </div>

        <div class="flex flex-col gap-1 border-t pt-3 text-sm" :style="{ borderColor: 'var(--fdx-border-secondary)' }">
          <div class="flex justify-between" :style="{ color: 'var(--fdx-text-tertiary)' }">
            <span>Subtotal</span><span>{{ formatEGP(order.subtotal) }}</span>
          </div>
          <div class="flex justify-between" :style="{ color: 'var(--fdx-text-tertiary)' }">
            <span>VAT (14%)</span><span>{{ formatEGP(order.tax) }}</span>
          </div>
          <div class="flex justify-between text-base font-bold" :style="{ color: 'var(--fdx-text-primary)' }">
            <span>Total</span><span>{{ formatEGP(order.total) }}</span>
          </div>
        </div>
      </div>

      <div class="mt-auto flex shrink-0 flex-col gap-2.5 p-6" :style="{ boxShadow: 'inset 0 1px 0 var(--fdx-border-secondary)' }">
        <button
          v-if="next"
          type="button"
          class="fdx-btn fdx-btn--primary fdx-btn--lg fdx-btn--full"
          :disabled="isAdvancing"
          @click="advance"
        >
          {{ isAdvancing ? 'Updating…' : `Mark ${statusMeta(next).label.toLowerCase()}` }}
        </button>
        <button
          v-if="canCancel"
          type="button"
          class="fdx-btn fdx-btn--secondary fdx-btn--lg fdx-btn--full"
          :style="{ color: 'var(--fdx-text-error)' }"
          :disabled="isCancelling"
          @click="cancel"
        >
          {{ isCancelling ? 'Cancelling…' : 'Cancel order' }}
        </button>
      </div>
    </div>
  </div>
</template>
