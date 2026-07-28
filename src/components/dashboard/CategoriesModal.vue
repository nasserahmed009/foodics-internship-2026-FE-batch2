<script setup lang="ts">
import { ref } from 'vue'
import { X, ChevronUp, ChevronDown, Trash2, Plus } from 'lucide-vue-next'
import { useCatalogStore } from '@/stores/catalog'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'

const emit = defineEmits<{ close: [] }>()
const catalog = useCatalogStore()

interface Row {
  id: number | string
  name: string
  count: number
}

// Local-only working copy — the API has no endpoints to create, rename,
// reorder, or delete categories, so nothing here is persisted server-side.
const rows = ref<Row[]>(
  catalog.categories.map((c) => ({
    id: c.id,
    name: c.name,
    count: catalog.products.filter((p) => p.categoryId === c.id).length,
  })),
)

function addCategory() {
  rows.value.push({ id: `local-${Date.now()}`, name: 'New category', count: 0 })
}
function moveUp(i: number) {
  if (i === 0) return
  ;[rows.value[i - 1], rows.value[i]] = [rows.value[i], rows.value[i - 1]]
}
function moveDown(i: number) {
  if (i === rows.value.length - 1) return
  ;[rows.value[i + 1], rows.value[i]] = [rows.value[i], rows.value[i + 1]]
}
function remove(i: number) {
  rows.value.splice(i, 1)
}
</script>

<template>
  <BaseModal max-width="480px">
    <div class="flex items-start justify-between px-6 pt-6 pb-2">
      <div>
        <div class="text-lg font-semibold" :style="{ color: 'var(--fdx-text-primary)' }">Manage categories</div>
        <div class="mt-0.5 flex items-center gap-1.5 text-xs" :style="{ color: 'var(--fdx-text-tertiary)' }">
          Add, rename and reorder ·
          <BaseBadge hue="blue" size="sm">Bonus</BaseBadge>
        </div>
      </div>
      <button type="button" class="flex size-8 items-center justify-center rounded-full" :style="{ color: 'var(--fdx-text-secondary)' }" @click="emit('close')">
        <X class="size-4" />
      </button>
    </div>

    <div class="max-h-[50vh] overflow-y-auto p-6 pt-3">
      <div class="flex flex-col gap-2.5">
        <div v-for="(row, i) in rows" :key="row.id" class="flex items-center gap-2.5">
          <label class="fdx-field flex-1">
            <span class="fdx-input fdx-input--sm">
              <input v-model="row.name" type="text" class="fdx-input__control" />
            </span>
          </label>
          <span class="w-16 shrink-0 text-xs" :style="{ color: 'var(--fdx-text-quaternary)' }">{{ row.count }} products</span>
          <button type="button" class="flex size-8 shrink-0 items-center justify-center rounded-lg" :style="{ color: 'var(--fdx-text-secondary)', boxShadow: 'inset 0 0 0 1px var(--fdx-border-primary)' }" :disabled="i === 0" @click="moveUp(i)">
            <ChevronUp class="size-3.5" />
          </button>
          <button type="button" class="flex size-8 shrink-0 items-center justify-center rounded-lg" :style="{ color: 'var(--fdx-text-secondary)', boxShadow: 'inset 0 0 0 1px var(--fdx-border-primary)' }" :disabled="i === rows.length - 1" @click="moveDown(i)">
            <ChevronDown class="size-3.5" />
          </button>
          <button type="button" class="flex size-8 shrink-0 items-center justify-center rounded-lg" :style="{ color: 'var(--fdx-text-error)', boxShadow: 'inset 0 0 0 1px var(--fdx-border-error)' }" @click="remove(i)">
            <Trash2 class="size-3.5" />
          </button>
        </div>
      </div>

      <button type="button" class="fdx-btn fdx-btn--secondary fdx-btn--md mt-4" @click="addCategory">
        <Plus class="size-3.5" /> Add category
      </button>
    </div>

    <div class="flex items-center justify-between gap-3 px-6 pb-6">
      <p class="text-xs" :style="{ color: 'var(--fdx-text-quaternary)' }">
        Not saved to the server — the mock API has no category-management endpoints.
      </p>
      <button type="button" class="fdx-btn fdx-btn--primary fdx-btn--md shrink-0" @click="emit('close')">Done</button>
    </div>
  </BaseModal>
</template>
