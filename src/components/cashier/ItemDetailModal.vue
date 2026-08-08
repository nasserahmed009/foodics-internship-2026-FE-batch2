<script setup lang="ts">
import { computed, ref } from 'vue'
import { Minus, Plus, X, Check } from 'lucide-vue-next'
import type { CartLine, Product } from '@/types/models'
import { formatEGP } from '@/utils/formatters'
import { categoryColor } from '@/utils/visual'
import { useCashierI18n } from '@/composables/useCashierI18n'
import BaseModal from '@/components/ui/BaseModal.vue'

const props = defineProps<{
  line: CartLine
  product: Product
  categoryName: string
}>()

const emit = defineEmits<{
  close: []
  save: [payload: { modifierIds: number[]; qty: number; note: string }]
}>()

const selectedIds = ref<Set<number>>(new Set(props.line.modifiers.map((m) => m.modifierId)))
const qty = ref(props.line.qty)
const note = ref(props.line.note)
const imgFailed = ref(false)
const { t, locale } = useCashierI18n()
const displayName = computed(() => (locale.value === 'ar' ? props.product.nameAr : props.product.name))

const [, tileFg] = categoryColor(props.product.categoryId)

function toggle(id: number) {
  const next = new Set(selectedIds.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  selectedIds.value = next
}

const unitPrice = computed(() => {
  const modTotal = props.product.modifiers
    .filter((m) => selectedIds.value.has(m.id))
    .reduce((sum, m) => sum + m.price, 0)
  return props.product.price + modTotal
})
const lineTotalPreview = computed(() => unitPrice.value * qty.value)

function save() {
  emit('save', { modifierIds: [...selectedIds.value], qty: qty.value, note: note.value })
}
</script>

<template>
  <BaseModal max-width="460px" @close="emit('close')">
    <div class="relative h-[150px] shrink-0 overflow-hidden" :style="{ background: 'var(--fdx-bg-tertiary)' }">
      <img
        v-if="!imgFailed"
        :src="product.imageUrl"
        :alt="displayName"
        class="absolute inset-0 size-full object-cover"
        @error="imgFailed = true"
      />
      <div v-else class="absolute inset-0 flex items-center justify-center text-3xl font-bold" :style="{ color: tileFg }">
        {{ displayName[0] }}
      </div>

      <span
        class="absolute top-2 left-2 rounded-full px-[7px] py-0.5 text-[10px] font-bold tracking-[0.05em] uppercase"
        :style="{ color: '#344054', background: 'rgba(255,255,255,0.88)' }"
      >
        {{ categoryName }}
      </span>

      <button
        type="button"
        class="absolute top-2 right-2 flex size-8 items-center justify-center rounded-full bg-white text-[#344054] shadow"
        aria-label="Close"
        @click="emit('close')"
      >
        <X class="size-4" />
      </button>
    </div>

    <div class="overflow-y-auto p-5">
      <div class="mb-1 flex items-start justify-between gap-3">
        <div class="text-lg font-semibold" :style="{ color: 'var(--fdx-text-primary)' }">{{ displayName }}</div>
        <div class="shrink-0 text-lg font-semibold" :style="{ color: 'var(--fdx-text-brand)' }">
          {{ formatEGP(product.price) }}
        </div>
      </div>
      <p class="mb-4 text-sm" :style="{ color: 'var(--fdx-text-tertiary)' }">{{ product.description }}</p>

      <div v-if="product.modifiers.length" class="mb-4">
        <div class="mb-2 text-[13px] font-medium" :style="{ color: 'var(--fdx-text-secondary)' }">{{ t('modifiers') }}</div>
        <div class="flex flex-col gap-1.5">
          <button
            v-for="mod in product.modifiers"
            :key="mod.id"
            type="button"
            class="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-left transition-colors"
            :style="{
              boxShadow: selectedIds.has(mod.id)
                ? 'inset 0 0 0 1.5px var(--fdx-border-brand)'
                : 'inset 0 0 0 1px var(--fdx-border-primary)',
              background: selectedIds.has(mod.id) ? 'var(--fdx-bg-brand-primary)' : 'var(--fdx-bg-primary)',
            }"
            @click="toggle(mod.id)"
          >
            <span class="flex items-center gap-2.5">
              <span
                class="flex size-[18px] items-center justify-center rounded-[6px]"
                :style="{
                  background: selectedIds.has(mod.id) ? 'var(--fdx-bg-brand-solid)' : 'transparent',
                  boxShadow: selectedIds.has(mod.id) ? 'none' : 'inset 0 0 0 1px var(--fdx-border-primary)',
                }"
              >
                <Check v-if="selectedIds.has(mod.id)" class="size-3 text-white" />
              </span>
              <span class="text-sm font-medium" :style="{ color: 'var(--fdx-text-primary)' }">{{ mod.name }}</span>
            </span>
            <span
              class="text-sm font-medium"
              :style="{ color: mod.price > 0 ? 'var(--fdx-text-brand)' : 'var(--fdx-text-quaternary)' }"
            >
              {{ mod.price > 0 ? '+' + formatEGP(mod.price) : t('free') }}
            </span>
          </button>
        </div>
      </div>

      <label class="fdx-field mb-5 block">
        <span class="fdx-field__label">{{ t('specialInstructions') }}</span>
        <span class="fdx-input fdx-input--md">
          <input
            v-model="note"
            type="text"
            :placeholder="t('specialInstructionsPlaceholder')"
            class="fdx-input__control"
          />
        </span>
      </label>

      <div class="flex items-center gap-3">
        <div class="fdx-stepper shrink-0">
          <button type="button" class="fdx-stepper__btn" aria-label="Decrease quantity" :disabled="qty <= 1" @click="qty = Math.max(1, qty - 1)">
            <Minus class="size-[15px]" />
          </button>
          <div class="fdx-stepper__value">{{ qty }}</div>
          <button type="button" class="fdx-stepper__btn" aria-label="Increase quantity" @click="qty += 1">
            <Plus class="size-[15px]" />
          </button>
        </div>
        <button type="button" class="fdx-btn fdx-btn--primary fdx-btn--lg flex-1" @click="save">
          {{ t('updateItem') }} · {{ formatEGP(lineTotalPreview) }}
        </button>
      </div>
    </div>
  </BaseModal>
</template>
