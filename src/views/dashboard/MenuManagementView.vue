<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Search, RotateCcw, FolderOpen, Plus } from 'lucide-vue-next'
import { useCatalogStore } from '@/stores/catalog'
import { useToastStore } from '@/stores/toast'
import type { Product } from '@/types/models'
import { formatEGP } from '@/utils/formatters'
import { categoryColor, initials } from '@/utils/visual'
import ProductEditModal from '@/components/dashboard/ProductEditModal.vue'
import CategoriesModal from '@/components/dashboard/CategoriesModal.vue'

const catalog = useCatalogStore()
const toast = useToastStore()

onMounted(() => catalog.load())

const search = ref('')
const categoryId = ref<number | 'all'>('all')

const filtered = computed(() =>
  catalog.products.filter((p) => {
    if (categoryId.value !== 'all' && p.categoryId !== categoryId.value) return false
    if (search.value.trim() && !p.name.toLowerCase().includes(search.value.trim().toLowerCase())) return false
    return true
  }),
)

function categoryName(id: number): string {
  return catalog.categoriesById.get(id)?.name ?? ''
}

const pendingToggle = ref<Set<number>>(new Set())
async function toggleAvailability(p: Product) {
  pendingToggle.value.add(p.id)
  try {
    await catalog.patchProduct(p.id, { available: !p.available })
    toast.push(`${p.name} ${p.available ? 'set available' : 'hidden from menu'}`, p.available ? 'success' : 'info')
  } catch (err) {
    toast.push(err instanceof Error ? err.message : 'Could not update availability.', 'error')
  } finally {
    pendingToggle.value.delete(p.id)
  }
}

const editingProduct = ref<Product | null>(null)
const categoriesModalOpen = ref(false)
</script>

<template>
  <div class="p-4 sm:p-6">
    <div class="mb-4 flex flex-wrap items-center gap-3">
      <div class="w-full sm:w-60">
        <label class="fdx-field">
          <span class="fdx-input fdx-input--sm">
            <span class="fdx-input__icon"><Search class="size-full" /></span>
            <input v-model="search" type="text" placeholder="Search products…" class="fdx-input__control" />
          </span>
        </label>
      </div>
      <div class="w-full sm:w-[180px]">
        <label class="fdx-select-wrap">
          <span class="fdx-select">
            <select v-model="categoryId">
              <option value="all">All categories</option>
              <option v-for="c in catalog.categories" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
            <span class="fdx-select__chevron">▾</span>
          </span>
        </label>
      </div>

      <div class="flex w-full items-center gap-2.5 sm:ml-auto sm:w-auto">
        <button type="button" class="fdx-btn fdx-btn--secondary fdx-btn--md" @click="categoriesModalOpen = true">
          <FolderOpen class="size-3.5" /> Categories
        </button>
        <button
          type="button"
          class="fdx-btn fdx-btn--primary fdx-btn--md"
          title="Not supported by the mock API — there's no product-creation endpoint."
          disabled
        >
          <Plus class="size-3.5" /> New product
        </button>
      </div>
    </div>

    <div v-if="catalog.state === 'loading'" class="rounded-xl" :style="{ background: 'var(--fdx-bg-primary)', boxShadow: 'inset 0 0 0 1px var(--fdx-border-secondary)' }">
      <div v-for="i in 5" :key="i" class="flex h-16 animate-pulse items-center gap-3 border-b px-5" :style="{ borderColor: 'var(--fdx-border-secondary)' }">
        <div class="size-10 rounded-lg" :style="{ background: 'var(--fdx-bg-tertiary)' }" />
        <div class="h-4 w-1/3 rounded" :style="{ background: 'var(--fdx-bg-tertiary)' }" />
      </div>
    </div>

    <div v-else-if="catalog.state === 'error'" class="flex flex-col items-center gap-3 py-16 text-center">
      <p class="text-sm font-medium" :style="{ color: 'var(--fdx-text-secondary)' }">{{ catalog.error }}</p>
      <button type="button" class="fdx-btn fdx-btn--secondary fdx-btn--md" @click="catalog.load(true)">
        <RotateCcw class="size-3.5" /> Retry
      </button>
    </div>

    <div v-else-if="filtered.length === 0" class="flex flex-col items-center gap-2 py-16 text-center">
      <p class="text-sm font-medium" :style="{ color: 'var(--fdx-text-secondary)' }">No products match your search.</p>
    </div>

    <div v-else class="overflow-x-auto rounded-xl" :style="{ background: 'var(--fdx-bg-primary)', boxShadow: 'inset 0 0 0 1px var(--fdx-border-secondary)' }">
      <div class="min-w-[640px]">
      <div
        class="flex items-center gap-4 rounded-t-xl px-5 py-2.5 text-xs font-semibold uppercase tracking-wide"
        :style="{ background: 'var(--fdx-bg-secondary)', color: 'var(--fdx-text-tertiary)' }"
      >
        <div class="flex-1">Product</div>
        <div class="w-[140px]">Category</div>
        <div class="w-[100px]">Price</div>
        <div class="w-[130px]">Availability</div>
        <div class="w-[60px] text-right">Edit</div>
      </div>

      <div
        v-for="p in filtered"
        :key="p.id"
        class="flex items-center gap-4 px-5 py-3"
        :style="{ boxShadow: 'inset 0 -1px 0 var(--fdx-border-secondary)' }"
      >
        <div class="flex min-w-0 flex-1 items-center gap-3">
          <div
            class="flex size-10 shrink-0 items-center justify-center rounded-lg text-[13px] font-bold"
            :style="{ background: categoryColor(p.categoryId)[0], color: categoryColor(p.categoryId)[1] }"
          >
            {{ initials(p.name) }}
          </div>
          <span class="truncate text-sm font-semibold" :style="{ color: 'var(--fdx-text-primary)' }">{{ p.name }}</span>
        </div>
        <div class="w-[140px] text-[13px]" :style="{ color: 'var(--fdx-text-tertiary)' }">{{ categoryName(p.categoryId) }}</div>
        <div class="w-[100px] text-sm font-semibold" :style="{ color: 'var(--fdx-text-primary)' }">{{ formatEGP(p.price) }}</div>
        <div class="flex w-[130px] items-center gap-2.5">
          <label class="fdx-toggle">
            <input
              type="checkbox"
              :checked="p.available"
              :disabled="pendingToggle.has(p.id)"
              @change="toggleAvailability(p)"
            />
            <span class="fdx-toggle__track"><span class="fdx-toggle__thumb" /></span>
          </label>
          <span class="text-[13px] font-medium" :style="{ color: p.available ? 'var(--fdx-success-solid)' : 'var(--fdx-text-quaternary)' }">
            {{ p.available ? 'Available' : 'Hidden' }}
          </span>
        </div>
        <div class="flex w-[60px] justify-end">
          <button
            type="button"
            class="flex size-[34px] items-center justify-center rounded-lg"
            :style="{ color: 'var(--fdx-text-secondary)', boxShadow: 'inset 0 0 0 1px var(--fdx-border-primary)' }"
            :aria-label="`Edit ${p.name}`"
            @click="editingProduct = p"
          >
            ✎
          </button>
        </div>
      </div>
      </div>
    </div>

    <ProductEditModal v-if="editingProduct" :product="editingProduct" @close="editingProduct = null" />
    <CategoriesModal v-if="categoriesModalOpen" @close="categoriesModalOpen = false" />
  </div>
</template>
