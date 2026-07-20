<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Check, RotateCcw } from 'lucide-vue-next'
import { useCatalogStore } from '@/stores/catalog'
import { useCartStore } from '@/stores/cart'
import { useToastStore } from '@/stores/toast'
import { useCashierI18n } from '@/composables/useCashierI18n'
import type { CartLine, Order, SelectedModifier } from '@/types/models'
import CashierTopBar from '@/components/cashier/CashierTopBar.vue'
import ProductCard from '@/components/cashier/ProductCard.vue'
import CartPanel from '@/components/cashier/CartPanel.vue'
import ItemDetailModal from '@/components/cashier/ItemDetailModal.vue'
import OrderConfirmModal from '@/components/cashier/OrderConfirmModal.vue'

const router = useRouter()
const catalog = useCatalogStore()
const cart = useCartStore()
const toast = useToastStore()
const { locale, dir, lang, t } = useCashierI18n()

onMounted(() => catalog.load())

const selectedCategoryId = ref<number | 'all'>('all')
const search = ref('')
const availableOnly = ref(false)

const categoryTabs = computed(() => [
  { id: 'all' as const, label: t('all'), count: catalog.countsByCategory.get('all') ?? 0 },
  ...catalog.categories.map((c) => ({
    id: c.id,
    label: locale.value === 'ar' ? c.nameAr : c.name,
    count: catalog.countsByCategory.get(c.id) ?? 0,
  })),
])

const filteredProducts = computed(() =>
  catalog.products.filter((p) => {
    if (selectedCategoryId.value !== 'all' && p.categoryId !== selectedCategoryId.value) return false
    if (availableOnly.value && !p.available) return false
    if (search.value.trim() && !p.name.toLowerCase().includes(search.value.trim().toLowerCase())) return false
    return true
  }),
)

function categoryName(categoryId: number): string {
  const cat = catalog.categoriesById.get(categoryId)
  if (!cat) return ''
  return locale.value === 'ar' ? cat.nameAr : cat.name
}

function addToCart(productId: number) {
  const product = catalog.productById(productId)
  if (!product) return
  cart.addProduct(product)
  const name = locale.value === 'ar' ? product.nameAr : product.name
  toast.push(`${name} added to cart`)
}

function resetFilters() {
  selectedCategoryId.value = 'all'
  search.value = ''
  availableOnly.value = false
}

// --- edit line modal ---
const editingLine = ref<CartLine | null>(null)
const editingProduct = computed(() =>
  editingLine.value ? catalog.productById(editingLine.value.productId) : undefined,
)

function openEdit(line: CartLine) {
  if (!catalog.productById(line.productId)) {
    toast.push('This item is no longer on the menu.', 'error')
    return
  }
  editingLine.value = line
}
function closeEdit() {
  editingLine.value = null
}
function saveEdit(payload: { modifierIds: number[]; qty: number; note: string }) {
  const product = editingProduct.value
  if (!editingLine.value || !product) return
  const modifiers: SelectedModifier[] = product.modifiers
    .filter((m) => payload.modifierIds.includes(m.id))
    .map((m) => ({ modifierId: m.id, name: m.name, price: m.price }))
  cart.updateLine(editingLine.value.lineId, { modifiers, qty: payload.qty, note: payload.note })
  closeEdit()
}

// --- order confirmation ---
const confirmedOrder = ref<Order | null>(null)
function onPlaced(order: Order) {
  confirmedOrder.value = order
}
function startNewOrder() {
  cart.resetForNewOrder()
  confirmedOrder.value = null
}
function printReceipt() {
  if (!confirmedOrder.value) return
  router.push(`/cashier/receipt/${confirmedOrder.value.id}`)
}
</script>

<template>
  <div
    :dir="dir"
    :lang="lang"
    class="flex h-screen flex-col overflow-hidden"
    :style="{ background: 'var(--fdx-bg-secondary)' }"
  >
    <CashierTopBar />

    <div class="flex min-h-0 flex-1">
      <div class="flex min-w-0 flex-1 flex-col">
        <div class="flex shrink-0 flex-col gap-3 px-5 pt-4 pb-3">
          <div class="flex items-center gap-3">
            <div class="max-w-[360px] flex-1">
              <label class="fdx-field">
                <span class="fdx-input fdx-input--md">
                  <span class="fdx-input__icon"><Search class="size-full" /></span>
                  <input v-model="search" type="text" :placeholder="t('searchPlaceholder')" class="fdx-input__control" />
                </span>
              </label>
            </div>
            <button
              type="button"
              class="fdx-btn fdx-btn--md"
              :class="availableOnly ? '' : 'fdx-btn--secondary'"
              :style="availableOnly ? { background: 'var(--fdx-bg-brand-primary)', color: 'var(--fdx-text-brand)', boxShadow: 'inset 0 0 0 1px var(--fdx-border-brand)' } : undefined"
              @click="availableOnly = !availableOnly"
            >
              <Check class="size-3.5" />
              {{ t('availableOnly') }}
            </button>
          </div>

          <div class="flex gap-2 overflow-x-auto pb-0.5">
            <button
              v-for="tab in categoryTabs"
              :key="tab.id"
              type="button"
              class="fdx-chip"
              :class="{ 'fdx-chip--active': selectedCategoryId === tab.id }"
              @click="selectedCategoryId = tab.id"
            >
              {{ tab.label }}
              <span class="text-xs font-medium opacity-70">{{ tab.count }}</span>
            </button>
          </div>
        </div>

        <div class="min-h-0 flex-1 overflow-y-auto px-5 pt-1 pb-5">
          <div v-if="catalog.state === 'loading'" class="grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-3.5">
            <div
              v-for="i in 8"
              :key="i"
              class="h-[178px] animate-pulse rounded-xl"
              :style="{ background: 'var(--fdx-bg-tertiary)' }"
            />
          </div>

          <div v-else-if="catalog.state === 'error'" class="flex h-full flex-col items-center justify-center gap-3 text-center">
            <p class="text-sm font-medium" :style="{ color: 'var(--fdx-text-secondary)' }">{{ catalog.error || t('menuLoadError') }}</p>
            <button type="button" class="fdx-btn fdx-btn--secondary fdx-btn--md" @click="catalog.load(true)">
              <RotateCcw class="size-3.5" />
              {{ t('retry') }}
            </button>
          </div>

          <div v-else-if="filteredProducts.length === 0" class="flex h-full flex-col items-center justify-center gap-3 text-center">
            <p class="text-sm font-medium" :style="{ color: 'var(--fdx-text-secondary)' }">{{ t('noItemsMatch') }}</p>
            <button type="button" class="fdx-btn fdx-btn--secondary fdx-btn--md" @click="resetFilters">
              {{ t('clearFilters') }}
            </button>
          </div>

          <div v-else class="grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-3.5">
            <ProductCard
              v-for="product in filteredProducts"
              :key="product.id"
              :product="product"
              :category-name="categoryName(product.categoryId)"
              :locale="locale"
              @add="addToCart(product.id)"
            />
          </div>
        </div>
      </div>

      <CartPanel @edit-line="openEdit" @placed="onPlaced" />
    </div>

    <ItemDetailModal
      v-if="editingLine && editingProduct"
      :line="editingLine"
      :product="editingProduct"
      :category-name="categoryName(editingProduct.categoryId)"
      @close="closeEdit"
      @save="saveEdit"
    />

    <OrderConfirmModal
      v-if="confirmedOrder"
      :order="confirmedOrder"
      @start-new="startNewOrder"
      @print="printReceipt"
    />
  </div>
</template>
