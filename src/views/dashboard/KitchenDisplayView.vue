<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { X } from 'lucide-vue-next'
import { useOpsOrdersStore } from '@/stores/opsOrders'
import { useToastStore } from '@/stores/toast'
import { typeLabel } from '@/utils/orderMeta'

const router = useRouter()
const ops = useOpsOrdersStore()
const toast = useToastStore()

const nowTick = ref(Date.now())
let clock: ReturnType<typeof setInterval> | null = null

onMounted(async () => {
  await ops.load()
  ops.startPolling()
  clock = setInterval(() => (nowTick.value = Date.now()), 15000)
})
onUnmounted(() => {
  ops.stopPolling()
  if (clock) clearInterval(clock)
})

function minutesAgo(iso: string): number {
  void nowTick.value
  return Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000))
}
function elapsedLabel(min: number): string {
  if (min < 1) return 'just now'
  if (min < 60) return `${min}m ago`
  return `${Math.floor(min / 60)}h ${min % 60}m ago`
}
function accentColor(min: number): string {
  if (min >= 12) return '#F04438'
  if (min >= 6) return '#F79009'
  return '#17B26A'
}

const tickets = computed(() =>
  ops.kitchenTickets.map((o) => ({
    order: o,
    meta: o.table != null ? `Dine-in · Table ${o.table}` : typeLabel(o.type),
    minutes: minutesAgo(o.createdAt),
  })),
)

const pending = new Set<number>()
async function advance(id: number, isPending: boolean) {
  if (pending.has(id)) return
  pending.add(id)
  try {
    await ops.setStatus(id, isPending ? 'preparing' : 'ready')
  } catch (err) {
    toast.push(err instanceof Error ? err.message : 'Could not update the order.', 'error')
  } finally {
    pending.delete(id)
  }
}
</script>

<template>
  <div class="flex min-h-screen flex-col" :style="{ background: '#0C111D', color: '#F5F5F6' }">
    <div class="flex h-16 shrink-0 items-center justify-between px-4 sm:px-7" :style="{ boxShadow: 'inset 0 -1px 0 #1F242F' }">
      <div class="flex items-center gap-3.5">
        <div class="flex size-[38px] items-center justify-center rounded-[9px] text-[19px] font-bold text-white" :style="{ background: 'var(--fdx-bg-brand-solid)' }">
          F
        </div>
        <div>
          <div class="text-lg font-bold">Kitchen Display</div>
          <div class="text-[13px]" style="color: #94969c">Active tickets · auto-refreshing</div>
        </div>
      </div>
      <div class="flex items-center gap-[18px]">
        <div class="inline-flex items-center gap-2 text-sm" style="color: #94969c">
          <span class="size-2 rounded-full" style="background: #17b26a; box-shadow: 0 0 0 4px rgba(23,178,106,0.2)" />
          {{ tickets.length }} active
        </div>
        <button
          type="button"
          class="flex h-[38px] cursor-pointer items-center gap-2 rounded-lg px-3.5 text-sm font-semibold"
          style="box-shadow: inset 0 0 0 1px #333741; color: #cecfd2"
          @click="router.push({ name: 'dashboard-orders' })"
        >
          <X class="size-3.5" /> Exit
        </button>
      </div>
    </div>

    <div class="flex-1 p-4 sm:p-7">
      <div v-if="tickets.length === 0" class="flex h-full items-center justify-center text-lg" style="color: #61646c">
        No active tickets — the kitchen is caught up.
      </div>

      <div v-else class="grid gap-[18px]" style="grid-template-columns: repeat(auto-fill, minmax(260px, 1fr))">
        <div
          v-for="t in tickets"
          :key="t.order.id"
          class="overflow-hidden rounded-[14px]"
          :style="{ background: '#161B26', boxShadow: 'inset 0 0 0 1px #1F242F', borderTop: `5px solid ${accentColor(t.minutes)}` }"
        >
          <div class="flex items-center justify-between px-[18px] py-4" style="box-shadow: inset 0 -1px 0 #1F242F">
            <div>
              <div class="text-2xl font-extrabold">#{{ t.order.number }}</div>
              <div class="mt-0.5 text-[13px]" style="color: #94969c">{{ t.meta }}</div>
            </div>
            <div class="text-right">
              <div class="text-xl font-bold" :style="{ color: accentColor(t.minutes) }">{{ elapsedLabel(t.minutes) }}</div>
              <div class="text-xs capitalize" style="color: #94969c">{{ t.order.status }}</div>
            </div>
          </div>

          <div class="flex flex-col gap-3 px-[18px] py-3.5">
            <div v-for="(item, idx) in t.order.items" :key="idx" class="flex gap-2.5">
              <span class="min-w-9 text-lg font-extrabold">{{ item.qty }}×</span>
              <div>
                <div class="text-lg font-semibold leading-[22px]">{{ item.name }}</div>
                <div v-if="item.modifiers.length" class="text-sm" style="color: #94969c">
                  {{ item.modifiers.map((m) => m.name).join(', ') }}
                </div>
              </div>
            </div>
          </div>

          <div class="px-[18px] py-3.5">
            <button
              type="button"
              class="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] text-base font-bold"
              :style="{ background: accentColor(t.minutes), color: '#0C111D' }"
              @click="advance(t.order.id, t.order.status === 'pending')"
            >
              {{ t.order.status === 'pending' ? 'Start' : 'Mark ready' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
