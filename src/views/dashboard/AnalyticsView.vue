<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { FileText, Wallet, TrendingUp, Clock } from 'lucide-vue-next'
import { useOpsOrdersStore } from '@/stores/opsOrders'
import { formatEGP } from '@/utils/formatters'
import { statusMeta } from '@/utils/orderMeta'
import { hueDotColor } from '@/utils/badgeHues'

const ops = useOpsOrdersStore()

onMounted(() => {
  if (ops.state === 'idle') ops.load()
})

function isToday(iso: string): boolean {
  const d = new Date(iso)
  const now = new Date()
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()
}

const todaysOrders = computed(() => ops.orders.filter((o) => isToday(o.createdAt)))
const todaysActive = computed(() => todaysOrders.value.filter((o) => o.status !== 'cancelled'))

const revenue = computed(() => todaysActive.value.reduce((sum, o) => sum + o.total, 0))
const avgTicket = computed(() => (todaysActive.value.length ? revenue.value / todaysActive.value.length : 0))
const inProgress = computed(() => ops.orders.filter((o) => ['pending', 'preparing', 'ready'].includes(o.status)).length)

const stats = computed(() => [
  { label: "Today's orders", value: String(todaysOrders.value.length), icon: FileText },
  { label: "Today's revenue", value: formatEGP(revenue.value), icon: Wallet },
  { label: 'Avg. ticket value', value: formatEGP(avgTicket.value), icon: TrendingUp },
  { label: 'Orders in progress', value: String(inProgress.value), icon: Clock },
])

const topProducts = computed(() => {
  const tally = new Map<string, number>()
  todaysActive.value.forEach((o) => o.items.forEach((i) => tally.set(i.name, (tally.get(i.name) ?? 0) + i.qty)))
  const sorted = [...tally.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
  const max = sorted.length ? sorted[0][1] : 1
  return sorted.map(([name, qty]) => ({ name, qty, pct: Math.round((qty / max) * 100) }))
})

const STATUS_ORDER = ['pending', 'preparing', 'ready', 'completed', 'cancelled'] as const
const byStatus = computed(() => {
  const total = todaysOrders.value.length || 1
  return STATUS_ORDER.map((status) => {
    const count = todaysOrders.value.filter((o) => o.status === status).length
    return { status, meta: statusMeta(status), count, pct: Math.round((count / total) * 100) }
  }).filter((s) => s.count > 0)
})

const hourBuckets = computed(() => {
  const now = Date.now()
  const buckets = []
  for (let b = 7; b >= 0; b--) {
    const lo = b * 15 * 60000
    const hi = (b + 1) * 15 * 60000
    const count = ops.orders.filter((o) => {
      const age = now - new Date(o.createdAt).getTime()
      return age >= lo && age < hi
    }).length
    buckets.push({ label: b === 0 ? 'now' : `${b * 15}m`, count })
  }
  const max = Math.max(1, ...buckets.map((b) => b.count))
  return buckets.map((b) => ({ ...b, heightPct: Math.max(4, Math.round((b.count / max) * 100)) }))
})

function dotColor(hue: string): string {
  return hueDotColor(hue as Parameters<typeof hueDotColor>[0])
}

const today = new Date()
const todayLabel = today.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
</script>

<template>
  <div class="p-4 sm:p-6">
    <div class="mb-4 text-[13px]" :style="{ color: 'var(--fdx-text-tertiary)' }">Today · {{ todayLabel }}</div>

    <div v-if="ops.state === 'loading'" class="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <div v-for="i in 4" :key="i" class="h-[100px] animate-pulse rounded-xl" :style="{ background: 'var(--fdx-bg-tertiary)' }" />
    </div>

    <template v-else>
      <div class="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div v-for="s in stats" :key="s.label" class="rounded-xl p-[18px_20px]" :style="{ background: 'var(--fdx-bg-primary)', boxShadow: 'inset 0 0 0 1px var(--fdx-border-secondary)', padding: '18px 20px' }">
          <div class="mb-3 flex items-center justify-between">
            <span class="text-[13px] font-medium" :style="{ color: 'var(--fdx-text-tertiary)' }">{{ s.label }}</span>
            <div class="flex size-9 items-center justify-center rounded-[9px]" :style="{ background: 'var(--fdx-bg-brand-primary)', color: 'var(--fdx-text-brand)' }">
              <component :is="s.icon" class="size-4" />
            </div>
          </div>
          <div class="text-[28px] font-bold tracking-tight" :style="{ color: 'var(--fdx-text-primary)' }">{{ s.value }}</div>
        </div>
      </div>

      <div class="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div class="rounded-xl p-5" :style="{ background: 'var(--fdx-bg-primary)', boxShadow: 'inset 0 0 0 1px var(--fdx-border-secondary)' }">
          <div class="mb-4 text-[15px] font-semibold" :style="{ color: 'var(--fdx-text-primary)' }">Top products</div>
          <div v-if="topProducts.length === 0" class="text-sm" :style="{ color: 'var(--fdx-text-quaternary)' }">No sales yet today.</div>
          <div v-else class="flex flex-col gap-3.5">
            <div v-for="p in topProducts" :key="p.name">
              <div class="mb-1.5 flex justify-between text-[13px]">
                <span class="font-medium" :style="{ color: 'var(--fdx-text-secondary)' }">{{ p.name }}</span>
                <span :style="{ color: 'var(--fdx-text-tertiary)' }">{{ p.qty }} sold</span>
              </div>
              <div class="h-2 overflow-hidden rounded-full" :style="{ background: 'var(--fdx-bg-tertiary)' }">
                <div class="h-full rounded-full" :style="{ width: p.pct + '%', background: 'var(--fdx-bg-brand-solid)' }" />
              </div>
            </div>
          </div>
        </div>

        <div class="rounded-xl p-5" :style="{ background: 'var(--fdx-bg-primary)', boxShadow: 'inset 0 0 0 1px var(--fdx-border-secondary)' }">
          <div class="mb-4 text-[15px] font-semibold" :style="{ color: 'var(--fdx-text-primary)' }">Orders by status</div>
          <div v-if="byStatus.length === 0" class="text-sm" :style="{ color: 'var(--fdx-text-quaternary)' }">No orders yet today.</div>
          <template v-else>
            <div class="mb-[18px] flex h-3.5 overflow-hidden rounded-full">
              <div v-for="s in byStatus" :key="s.status" :style="{ width: s.pct + '%', background: dotColor(s.meta.hue) }" />
            </div>
            <div class="flex flex-col gap-2.5">
              <div v-for="s in byStatus" :key="s.status" class="flex items-center gap-2 text-[13px]">
                <span class="size-[9px] rounded-full" :style="{ background: dotColor(s.meta.hue) }" />
                <span class="flex-1" :style="{ color: 'var(--fdx-text-secondary)' }">{{ s.meta.label }}</span>
                <span :style="{ color: 'var(--fdx-text-tertiary)' }">{{ s.count }} · {{ s.pct }}%</span>
              </div>
            </div>
          </template>
        </div>
      </div>

      <div class="rounded-xl p-5" :style="{ background: 'var(--fdx-bg-primary)', boxShadow: 'inset 0 0 0 1px var(--fdx-border-secondary)' }">
        <div class="mb-[18px] text-[15px] font-semibold" :style="{ color: 'var(--fdx-text-primary)' }">Orders over the last 2 hours</div>
        <div class="flex h-[140px] items-end gap-1.5 overflow-x-auto sm:gap-3">
          <div v-for="b in hourBuckets" :key="b.label" class="flex h-full flex-1 flex-col items-center justify-end gap-2">
            <span class="text-xs font-semibold" :style="{ color: 'var(--fdx-text-tertiary)' }">{{ b.count }}</span>
            <div
              class="w-full max-w-[44px] rounded-t-lg"
              :style="{ height: b.heightPct + '%', background: 'var(--fdx-bg-brand-primary)', boxShadow: 'inset 0 0 0 1px var(--fdx-border-brand)' }"
            />
            <span class="text-[11px]" :style="{ color: 'var(--fdx-text-quaternary)' }">{{ b.label }}</span>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
