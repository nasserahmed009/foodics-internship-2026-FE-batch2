<script setup lang="ts">
import { Minus, Plus, Trash2 } from 'lucide-vue-next'
import type { CartLine } from '@/types/models'
import { useCartStore } from '@/stores/cart'
import { useCashierI18n } from '@/composables/useCashierI18n'
import { formatEGP } from '@/utils/formatters'

const props = defineProps<{ line: CartLine }>()
const emit = defineEmits<{ edit: [] }>()

const cart = useCartStore()
const { t } = useCashierI18n()
</script>

<template>
  <div class="mb-1.5 rounded-[10px] p-3 transition-colors" :style="{ }">
    <div class="flex gap-2.5">
      <div class="min-w-0 flex-1">
        <button
          type="button"
          class="mb-0.5 block cursor-pointer text-left text-sm font-semibold"
          :style="{ color: 'var(--fdx-text-primary)' }"
          @click="emit('edit')"
        >
          {{ line.name }}
        </button>
        <div
          v-if="line.modifiers.length"
          class="text-xs"
          :style="{ color: 'var(--fdx-text-tertiary)' }"
        >
          {{ line.modifiers.map((m) => m.name).join(' · ') }}
        </div>
        <div v-if="line.note" class="text-xs italic" :style="{ color: 'var(--fdx-text-tertiary)' }">
          “{{ line.note }}”
        </div>
        <div class="mt-0.5 text-xs" :style="{ color: 'var(--fdx-text-quaternary)' }">
          {{ formatEGP(cart.lineUnitPrice(line)) }} {{ t('each') }}
        </div>
      </div>
      <div class="flex flex-col items-end justify-between">
        <div class="text-sm font-semibold" :style="{ color: 'var(--fdx-text-primary)' }">
          {{ formatEGP(cart.lineTotal(line)) }}
        </div>
      </div>
    </div>

    <div class="mt-2 flex items-center justify-between">
      <div class="fdx-stepper">
        <button type="button" class="fdx-stepper__btn" aria-label="Decrease quantity" @click="cart.decLine(line.lineId)">
          <Minus class="size-[15px]" />
        </button>
        <div class="fdx-stepper__value">{{ line.qty }}</div>
        <button type="button" class="fdx-stepper__btn" aria-label="Increase quantity" @click="cart.incLine(line.lineId)">
          <Plus class="size-[15px]" />
        </button>
      </div>
      <button
        type="button"
        class="flex cursor-pointer items-center gap-1 text-xs"
        :style="{ color: 'var(--fdx-text-quaternary)' }"
        aria-label="Remove item"
        @click="cart.removeLine(line.lineId)"
      >
        <Trash2 class="size-[15px]" />
      </button>
    </div>
  </div>
</template>
