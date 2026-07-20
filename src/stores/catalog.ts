import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { fetchCategories } from '@/api/categories'
import { fetchProducts } from '@/api/products'
import type { Category, Product } from '@/types/models'

export type FetchState = 'idle' | 'loading' | 'ready' | 'error'

export const useCatalogStore = defineStore('catalog', () => {
  const categories = ref<Category[]>([])
  const products = ref<Product[]>([])
  const state = ref<FetchState>('idle')
  const error = ref('')

  const categoriesById = computed(() => {
    const map = new Map<number, Category>()
    categories.value.forEach((c) => map.set(c.id, c))
    return map
  })

  /** Product counts per category, plus a synthetic "all" bucket. */
  const countsByCategory = computed(() => {
    const counts = new Map<number | 'all', number>()
    counts.set('all', products.value.length)
    products.value.forEach((p) => {
      counts.set(p.categoryId, (counts.get(p.categoryId) ?? 0) + 1)
    })
    return counts
  })

  async function load(force = false) {
    if (state.value === 'ready' && !force) return
    state.value = 'loading'
    error.value = ''
    try {
      const [cats, prods] = await Promise.all([fetchCategories(), fetchProducts()])
      categories.value = [...cats].sort((a, b) => a.sortOrder - b.sortOrder)
      products.value = prods
      state.value = 'ready'
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to load the menu.'
      state.value = 'error'
    }
  }

  function productById(id: number): Product | undefined {
    return products.value.find((p) => p.id === id)
  }

  return { categories, products, state, error, categoriesById, countsByCategory, load, productById }
})
