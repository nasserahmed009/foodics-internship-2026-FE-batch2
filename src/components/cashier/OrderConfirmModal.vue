<script setup lang="ts">
import { CheckCircle2, Plus, Printer } from 'lucide-vue-next'
import type { Order } from '@/types/models'
import { formatEGP } from '@/utils/formatters'
import { statusMeta, typeLabel } from '@/utils/orderMeta'
import { useCashierI18n } from '@/composables/useCashierI18n'
import BaseModal from '@/components/ui/BaseModal.vue'

const props = defineProps<{ order: Order }>()
const emit = defineEmits<{ startNew: []; print: [] }>()

const meta = statusMeta(props.order.status)
const { t } = useCashierI18n()
</script>

<template>
  <BaseModal max-width="420px">
    <div class="flex flex-col items-center px-6 pt-8 pb-3 text-center">
      <CheckCircle2 class="mb-4 size-14" :style="{ color: 'var(--fdx-bg-success-primary)' }" />
      <div class="mb-1 text-sm" :style="{ color: 'var(--fdx-text-tertiary)' }">{{ t('orderPlaced') }}</div>
      <div class="mb-3 text-2xl font-bold" :style="{ color: 'var(--fdx-text-primary)' }">#{{ order.number }}</div>

      <div class="mb-5 flex items-center gap-2">
        <span
          class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
          :style="{ background: 'var(--fdx-bg-tertiary)', color: 'var(--fdx-text-secondary)' }"
        >
          <span class="size-1.5 rounded-full" :style="{ background: meta.dot }" />
          {{ meta.label }}
        </span>
        <span
          class="rounded-full px-2.5 py-1 text-xs font-semibold"
          :style="{ background: 'var(--fdx-bg-tertiary)', color: 'var(--fdx-text-secondary)' }"
        >
          {{ typeLabel(order.type) }}
        </span>
      </div>
    </div>

    <div class="px-6 pb-6">
      <div class="mb-4 rounded-xl p-3.5" :style="{ background: 'var(--fdx-bg-tertiary)' }">
        <div
          v-for="item in order.items"
          :key="item.productId + item.name"
          class="flex items-center justify-between py-1 text-sm"
        >
          <span :style="{ color: 'var(--fdx-text-secondary)' }">{{ item.qty }}× {{ item.name }}</span>
          <span class="font-medium" :style="{ color: 'var(--fdx-text-primary)' }">{{ formatEGP(item.lineTotal) }}</span>
        </div>
        <div class="my-2 h-px" :style="{ background: 'var(--fdx-border-secondary)' }" />
        <div class="flex justify-between py-0.5 text-sm" :style="{ color: 'var(--fdx-text-tertiary)' }">
          <span>{{ t('subtotal') }}</span>
          <span>{{ formatEGP(order.subtotal) }}</span>
        </div>
        <div class="flex justify-between py-0.5 text-sm" :style="{ color: 'var(--fdx-text-tertiary)' }">
          <span>{{ t('vat') }}</span>
          <span>{{ formatEGP(order.tax) }}</span>
        </div>
        <div
          class="mt-1.5 flex justify-between pt-1.5 text-[15px] font-semibold"
          :style="{ color: 'var(--fdx-text-primary)', boxShadow: 'inset 0 1px 0 var(--fdx-border-secondary)' }"
        >
          <span>{{ t('total') }}</span>
          <span>{{ formatEGP(order.total) }}</span>
        </div>
      </div>

      <div class="flex flex-col gap-2.5">
        <button type="button" class="fdx-btn fdx-btn--primary fdx-btn--lg fdx-btn--full" @click="emit('startNew')">
          <Plus class="size-[18px]" />
          {{ t('startNewOrder') }}
        </button>
        <button type="button" class="fdx-btn fdx-btn--secondary fdx-btn--lg fdx-btn--full" @click="emit('print')">
          <Printer class="size-[18px]" />
          {{ t('printReceipt') }}
        </button>
      </div>
    </div>
  </BaseModal>
</template>
