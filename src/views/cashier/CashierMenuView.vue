<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Check, RotateCcw } from 'lucide-vue-next'
import { useCatalogStore } from '@/stores/catalog'
import { useCartStore } from '@/stores/cart'
import { useToastStore } from '@/stores/toast'
import { useCashierI18n } from '@/composables/useCashierI18n'
import type { CartLine, Order, Product, SelectedModifier } from '@/types/models'
import { formatEGP } from '@/utils/formatters'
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

const selectedCategoryId = ref<number | 'all'>('all')
const search = ref('')
const availableOnly = ref(false)

// --- server-side product search ---
// Category, availability, and the search text are combined into a single
// GET /products request (categoryId/available/q), so the three filters are
// genuinely dependent on each other rather than three separate client-side
// passes that could drift out of sync.
const displayProducts = ref<Product[]>([])
const productsState = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
const productsError = ref('')
let searchDebounce: ReturnType<typeof setTimeout> | null = null
let requestToken = 0

async function runSearch() {
  const token = ++requestToken
  productsState.value = 'loading'
  try {
    const results = await catalog.searchProducts({
      categoryId: selectedCategoryId.value === 'all' ? undefined : selectedCategoryId.value,
      available: availableOnly.value ? true : undefined,
      q: search.value,
    })
    if (token !== requestToken) return // a newer request has since started
    displayProducts.value = results
    productsState.value = 'ready'
  } catch (err) {
    if (token !== requestToken) return
    productsError.value = err instanceof Error ? err.message : 'Could not load the menu.'
    productsState.value = 'error'
  }
}

// Category/availability changes re-fetch immediately; typing debounces.
watch([selectedCategoryId, availableOnly], runSearch)
watch(search, () => {
  if (searchDebounce) clearTimeout(searchDebounce)
  searchDebounce = setTimeout(runSearch, 350)
})

onMounted(async () => {
  await catalog.load() // categories + full catalog (used for counts/lookups)
  await runSearch() // initial product grid
})
onBeforeUnmount(() => {
  if (searchDebounce) clearTimeout(searchDebounce)
})

const categoryTabs = computed(() => [
  { id: 'all' as const, label: t('all'), count: catalog.countsByCategory.get('all') ?? 0 },
  ...catalog.categories.map((c) => ({
    id: c.id,
    label: locale.value === 'ar' ? c.nameAr : c.name,
    count: catalog.countsByCategory.get(c.id) ?? 0,
  })),
])

function categoryName(categoryId: number): string {
  const cat = catalog.categoriesById.get(categoryId)
  if (!cat) return ''
  return locale.value === 'ar' ? cat.nameAr : cat.name
}

function addToCart(productId: number) {
  const product = catalog.productById(productId) ?? displayProducts.value.find((p) => p.id === productId)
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
  cartOpen.value = false
}
function startNewOrder() {
  cart.resetForNewOrder()
  confirmedOrder.value = null
}
function printReceipt() {
  if (!confirmedOrder.value) return
  router.push(`/cashier/receipt/${confirmedOrder.value.id}`)
}

// --- responsive cart drawer (below lg, the cart panel is off-canvas) ---
const cartOpen = ref(false)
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
        <div class="flex shrink-0 flex-col gap-3 px-4 pt-4 pb-3 sm:px-5">
          <div class="flex flex-wrap items-center gap-3">
            <div class="max-w-full flex-1 sm:max-w-[360px]">
              <label class="fdx-field">
                <span class="fdx-input fdx-input--md">
                  <span class="fdx-input__icon"><Search class="size-full" /></span>
                  <input v-model="search" type="text" :placeholder="t('searchPlaceholder')" class="fdx-input__control" />
                </span>
              </label>
            </div>
            <button
              type="button"
              class="fdx-btn fdx-btn--md shrink-0"
              :class="availableOnly ? '' : 'fdx-btn--secondary'"
              :style="availableOnly ? { background: 'var(--fdx-bg-brand-primary)', color: 'var(--fdx-text-brand)', boxShadow: 'inset 0 0 0 1px var(--fdx-border-brand)' } : undefined"
              @click="availableOnly = !availableOnly"
            >
              <Check class="size-3.5" />
              {{ t('availableOnly') }}
            </button>
          </div>

          <div class="-mx-4 flex gap-2 overflow-x-auto px-4 pb-0.5 sm:-mx-5 sm:px-5">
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

        <div class="min-h-0 flex-1 overflow-y-auto px-4 pt-1 pb-24 sm:px-5 sm:pb-5 lg:pb-5">
          <div v-if="productsState === 'loading' && displayProducts.length === 0" class="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(190px,1fr))] sm:gap-3.5">
            <div
              v-for="i in 8"
              :key="i"
              class="h-[178px] animate-pulse rounded-xl"
              :style="{ background: 'var(--fdx-bg-tertiary)' }"
            />
          </div>

          <div v-else-if="productsState === 'error'" class="flex h-full flex-col items-center justify-center gap-3 text-center">
            <p class="text-sm font-medium" :style="{ color: 'var(--fdx-text-secondary)' }">{{ productsError || t('menuLoadError') }}</p>
            <button type="button" class="fdx-btn fdx-btn--secondary fdx-btn--md" @click="runSearch">
              <RotateCcw class="size-3.5" />
              {{ t('retry') }}
            </button>
          </div>

          <div v-else-if="displayProducts.length === 0" class="flex h-full flex-col items-center justify-center gap-3 text-center">
            <p class="text-sm font-medium" :style="{ color: 'var(--fdx-text-secondary)' }">{{ t('noItemsMatch') }}</p>
            <button type="button" class="fdx-btn fdx-btn--secondary fdx-btn--md" @click="resetFilters">
              {{ t('clearFilters') }}
            </button>
          </div>

          <div v-else class="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(190px,1fr))] sm:gap-3.5" :class="{ 'opacity-60': productsState === 'loading' }">
            <ProductCard
              v-for="product in displayProducts"
              :key="product.id"
              :product="product"
              :category-name="categoryName(product.categoryId)"
              :locale="locale"
              @add="addToCart(product.id)"
            />
          </div>
        </div>
      </div>

      <CartPanel :open="cartOpen" @edit-line="openEdit" @placed="onPlaced" @close="cartOpen = false" />
    </div>

    <!-- Mobile/tablet: floating trigger to open the cart drawer -->
    <button
      v-if="!cart.isEmpty"
      type="button"
      class="fdx-btn fdx-btn--primary fdx-btn--lg fixed inset-x-4 bottom-4 z-40 justify-between lg:hidden"
      @click="cartOpen = true"
    >
      <span>{{ t('currentOrder') }} · {{ cart.itemCount }}</span>
      <span>{{ formatEGP(cart.total) }}</span>
    </button>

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
