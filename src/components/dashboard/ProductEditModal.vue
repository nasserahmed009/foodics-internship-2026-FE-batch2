<script setup lang="ts">
import { ref } from 'vue'
import { X } from 'lucide-vue-next'
import type { Product } from '@/types/models'
import { useCatalogStore } from '@/stores/catalog'
import { useToastStore } from '@/stores/toast'
import BaseModal from '@/components/ui/BaseModal.vue'

const props = defineProps<{ product: Product }>()
const emit = defineEmits<{ close: [] }>()

const catalog = useCatalogStore()
const toast = useToastStore()

const name = ref(props.product.name)
const price = ref(String(props.product.price))
const available = ref(props.product.available)
const error = ref('')
const isSaving = ref(false)

function categoryName(): string {
  return catalog.categoriesById.get(props.product.categoryId)?.name ?? ''
}

async function save() {
  error.value = ''
  if (!name.value.trim()) {
    error.value = 'Product name is required.'
    return
  }
  const parsedPrice = parseFloat(price.value)
  if (!(parsedPrice > 0)) {
    error.value = 'Price must be greater than 0.'
    return
  }
  isSaving.value = true
  try {
    await catalog.patchProduct(props.product.id, {
      name: name.value.trim(),
      price: parsedPrice,
      available: available.value,
    })
    toast.push('Product saved')
    emit('close')
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Could not save the product.'
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <BaseModal max-width="440px">
    <div class="flex items-center justify-between px-6 pt-6 pb-2">
      <div class="text-lg font-semibold" :style="{ color: 'var(--fdx-text-primary)' }">Edit product</div>
      <button type="button" class="flex size-8 items-center justify-center rounded-full" :style="{ color: 'var(--fdx-text-secondary)' }" @click="emit('close')">
        <X class="size-4" />
      </button>
    </div>

    <div class="flex flex-col gap-4 p-6 pt-4">
      <label class="fdx-field">
        <span class="fdx-field__label">Name</span>
        <span class="fdx-input fdx-input--md">
          <input v-model="name" type="text" class="fdx-input__control" />
        </span>
      </label>

      <label class="fdx-field">
        <span class="fdx-field__label">Category</span>
        <span
          class="fdx-input fdx-input--md flex items-center px-3.5 text-sm"
          :style="{ color: 'var(--fdx-text-quaternary)', cursor: 'not-allowed' }"
        >
          {{ categoryName() }}
        </span>
        <span class="mt-1 block text-xs" :style="{ color: 'var(--fdx-text-quaternary)' }">
          Not editable — the API only accepts name, price and availability.
        </span>
      </label>

      <label class="fdx-field">
        <span class="fdx-field__label">Price (EGP)</span>
        <span class="fdx-input fdx-input--md">
          <input v-model="price" type="number" min="0" step="0.5" class="fdx-input__control" />
        </span>
      </label>

      <div class="flex items-center justify-between">
        <span class="text-sm font-medium" :style="{ color: 'var(--fdx-text-secondary)' }">Available on menu</span>
        <label class="fdx-toggle">
          <input type="checkbox" v-model="available" />
          <span class="fdx-toggle__track"><span class="fdx-toggle__thumb" /></span>
        </label>
      </div>

      <p v-if="error" class="text-sm" :style="{ color: 'var(--fdx-text-error)' }">{{ error }}</p>

      <div class="mt-2 flex gap-2.5">
        <button type="button" class="fdx-btn fdx-btn--secondary fdx-btn--lg flex-1" @click="emit('close')">Cancel</button>
        <button type="button" class="fdx-btn fdx-btn--primary fdx-btn--lg flex-1" :disabled="isSaving" @click="save">
          {{ isSaving ? 'Saving…' : 'Save changes' }}
        </button>
      </div>
    </div>
  </BaseModal>
</template>
