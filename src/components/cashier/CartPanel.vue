<script setup lang="ts">
import { computed, ref } from 'vue'
import { Send, Loader2, User, Phone, MapPin } from 'lucide-vue-next'
import { useCartStore } from '@/stores/cart'
import { useToastStore } from '@/stores/toast'
import { useTerminalOrdersStore } from '@/stores/terminalOrders'
import { useCashierI18n } from '@/composables/useCashierI18n'
import { createOrder } from '@/api/orders'
import type { CartLine, Order, OrderType } from '@/types/models'
import { formatEGP } from '@/utils/formatters'
import CartLineItem from '@/components/cashier/CartLineItem.vue'

const emit = defineEmits<{ editLine: [line: CartLine]; placed: [order: Order] }>()

const cart = useCartStore()
const toast = useToastStore()
const terminalOrders = useTerminalOrdersStore()
const { t } = useCashierI18n()

const isSubmitting = ref(false)

const orderTypeTabs = computed((): { value: OrderType; label: string }[] => [
  { value: 'dine_in', label: t('dineIn') },
  { value: 'takeaway', label: t('takeaway') },
  { value: 'delivery', label: t('delivery') },
])

const validationError = computed(() => {
  if (cart.isEmpty) return ''
  if (cart.orderType === 'dine_in' && !cart.table.trim()) return t('enterTable')
  if (cart.orderType === 'delivery') {
    if (!cart.customer.name.trim()) return t('enterCustomerName')
    if (!cart.customer.phone.trim()) return t('enterCustomerPhone')
  }
  return ''
})

const placeLabel = computed(() => {
  if (isSubmitting.value) return t('placing')
  if (cart.isEmpty) return t('placeOrder')
  return `${t('placeOrder')} · ${formatEGP(cart.total)}`
})

function clearCart() {
  if (cart.isEmpty) return
  if (!window.confirm('Clear the whole cart?')) return
  cart.clearLines()
  toast.push('Cart cleared', 'info')
}

async function placeOrder() {
  if (cart.isEmpty || validationError.value || isSubmitting.value) return
  isSubmitting.value = true
  try {
    const order = await createOrder({
      type: cart.orderType,
      table: cart.orderType === 'dine_in' ? Number(cart.table) : undefined,
      customer:
        cart.orderType === 'delivery'
          ? {
              name: cart.customer.name.trim(),
              phone: cart.customer.phone.trim(),
              address: cart.customer.address?.trim() || undefined,
            }
          : undefined,
      notes: cart.buildOrderNotes(),
      items: cart.lines.map((l) => ({
        productId: l.productId,
        name: l.name,
        qty: l.qty,
        unitPrice: l.unitPrice,
        modifiers: l.modifiers.map((m) => ({ name: m.name, price: m.price })),
      })),
    })
    terminalOrders.remember(order)
    toast.push(`Order #${order.number} placed`)
    emit('placed', order)
  } catch (err) {
    toast.push(err instanceof Error ? err.message : 'Could not place the order.', 'error')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div
    class="flex w-96 shrink-0 flex-col"
    :style="{
      background: 'var(--fdx-bg-primary)',
      boxShadow: 'inset 1px 0 0 var(--fdx-border-secondary)',
    }"
  >
    <div
      class="flex shrink-0 items-center justify-between px-5 py-4"
      :style="{ boxShadow: 'inset 0 -1px 0 var(--fdx-border-secondary)' }"
    >
      <div class="flex items-center gap-2">
        <span class="text-base font-semibold" :style="{ color: 'var(--fdx-text-primary)' }">{{
          t('currentOrder')
        }}</span>
        <span v-if="cart.lineCount" class="fdx-badge">{{ cart.itemCount }}</span>
      </div>
      <button
        v-if="!cart.isEmpty"
        type="button"
        class="cursor-pointer text-[13px] font-medium"
        :style="{ color: 'var(--fdx-text-error)' }"
        @click="clearCart"
      >
        {{ t('clear') }}
      </button>
    </div>

    <div
      class="shrink-0 px-5 py-3.5"
      :style="{ boxShadow: 'inset 0 -1px 0 var(--fdx-border-secondary)' }"
    >
      <div class="fdx-segmented mb-3">
        <button
          v-for="tab in orderTypeTabs"
          :key="tab.value"
          type="button"
          class="fdx-segmented__tab"
          :class="{ 'fdx-segmented__tab--active': cart.orderType === tab.value }"
          @click="cart.orderType = tab.value"
        >
          {{ tab.label }}
        </button>
      </div>

      <div v-if="cart.orderType === 'dine_in'">
        <label class="fdx-field">
          <span class="fdx-input fdx-input--sm">
            <input
              v-model="cart.table"
              type="text"
              inputmode="numeric"
              :placeholder="t('tableNumber')"
              class="fdx-input__control"
            />
          </span>
        </label>
      </div>

      <div v-else-if="cart.orderType === 'delivery'" class="flex flex-col gap-2">
        <label class="fdx-field">
          <span class="fdx-input fdx-input--sm">
            <User class="fdx-input__icon" :size="18" />
            <input
              v-model="cart.customer.name"
              type="text"
              :placeholder="t('customerName')"
              class="fdx-input__control"
            />
          </span>
        </label>
        <label class="fdx-field">
          <span class="fdx-input fdx-input--sm">
            <Phone class="fdx-input__icon" :size="18" />
            <input
              v-model="cart.customer.phone"
              type="tel"
              :placeholder="t('phone')"
              class="fdx-input__control"
            />
          </span>
        </label>
        <label class="fdx-field">
          <span class="fdx-input fdx-input--sm">
            <MapPin class="fdx-input__icon" :size="18" />
            <input
              v-model="cart.customer.address"
              type="text"
              :placeholder="t('address')"
              class="fdx-input__control"
            />
          </span>
        </label>
      </div>
    </div>

    <div class="min-h-0 flex-1 overflow-y-auto">
      <div
        v-if="cart.isEmpty"
        class="flex h-full flex-col items-center justify-center gap-1 px-6 text-center"
      >
        <p class="text-sm font-medium" :style="{ color: 'var(--fdx-text-secondary)' }">
          {{ t('noItemsYet') }}
        </p>
        <p class="text-xs" :style="{ color: 'var(--fdx-text-quaternary)' }">{{ t('tapToAdd') }}</p>
      </div>

      <div v-else class="p-3">
        <CartLineItem
          v-for="line in cart.lines"
          :key="line.lineId"
          :line="line"
          @edit="emit('editLine', line)"
        />

        <div class="px-1 pt-1 pb-2.5">
          <label class="fdx-field">
            <span class="fdx-input fdx-input--sm">
              <input
                v-model="cart.notes"
                type="text"
                :placeholder="t('orderNotes')"
                class="fdx-input__control"
              />
            </span>
          </label>
        </div>
      </div>
    </div>

    <div
      class="shrink-0 px-5 py-4"
      :style="{ boxShadow: 'inset 0 1px 0 var(--fdx-border-secondary)' }"
    >
      <div
        class="mb-1.5 flex justify-between text-[13px]"
        :style="{ color: 'var(--fdx-text-tertiary)' }"
      >
        <span>{{ t('subtotal') }}</span>
        <span class="font-medium" :style="{ color: 'var(--fdx-text-secondary)' }">{{
          formatEGP(cart.subtotal)
        }}</span>
      </div>
      <div
        class="mb-1.5 flex justify-between text-[13px]"
        :style="{ color: 'var(--fdx-text-tertiary)' }"
      >
        <span>{{ t('vat') }}</span>
        <span class="font-medium" :style="{ color: 'var(--fdx-text-secondary)' }">{{
          formatEGP(cart.vat)
        }}</span>
      </div>
      <div
        class="my-2.5 flex justify-between pt-2.5 text-base font-bold"
        :style="{
          color: 'var(--fdx-text-primary)',
          boxShadow: 'inset 0 1px 0 var(--fdx-border-secondary)',
        }"
      >
        <span>{{ t('total') }}</span>
        <span>{{ formatEGP(cart.total) }}</span>
      </div>

      <p v-if="validationError" class="mb-2 text-xs" :style="{ color: 'var(--fdx-text-error)' }">
        {{ validationError }}
      </p>

      <button
        type="button"
        class="fdx-btn fdx-btn--primary fdx-btn--lg fdx-btn--full"
        :disabled="cart.isEmpty || Boolean(validationError) || isSubmitting"
        @click="placeOrder"
      >
        <Loader2 v-if="isSubmitting" class="size-[18px] animate-spin" />
        <Send v-else class="size-[18px]" />
        {{ placeLabel }}
      </button>
    </div>
  </div>
</template>
