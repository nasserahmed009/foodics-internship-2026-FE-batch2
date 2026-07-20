<script setup lang="ts">
import { computed, ref } from 'vue'
import { Plus } from 'lucide-vue-next'
import type { Product } from '@/types/models'
import { formatEGP } from '@/utils/formatters'
import { categoryColor, initials } from '@/utils/visual'

const props = defineProps<{
  product: Product
  categoryName: string
  locale?: 'en' | 'ar'
}>()
const emit = defineEmits<{ add: [] }>()

const [tileBg, tileFg] = categoryColor(props.product.categoryId)
const imgFailed = ref(false)
const displayName = computed(() => (props.locale === 'ar' ? props.product.nameAr : props.product.name))
</script>

<template>
  <div
    class="relative overflow-hidden rounded-xl transition-shadow"
    :class="product.available ? 'cursor-pointer' : 'cursor-not-allowed'"
    :style="{
      background: 'var(--fdx-bg-primary)',
      boxShadow: 'inset 0 0 0 1px var(--fdx-border-secondary)',
      opacity: product.available ? 1 : 0.55,
    }"
    @click="product.available && emit('add')"
  >
    <div
      class="relative flex h-[110px] items-center justify-center"
      :style="{ backgroundColor: tileBg }"
    >
      <img
        v-if="!imgFailed"
        :src="product.imageUrl"
        :alt="displayName"
        loading="lazy"
        class="absolute inset-0 size-full object-cover"
        @error="imgFailed = true"
      />
      <span v-else class="text-2xl font-bold" :style="{ color: tileFg }">{{ initials(displayName) }}</span>

      <span
        class="absolute top-2 left-2 rounded-full px-[7px] py-0.5 text-[10px] font-bold tracking-[0.05em] uppercase"
        :style="{ color: '#344054', background: 'rgba(255,255,255,0.88)' }"
      >
        {{ categoryName }}
      </span>

      <div
        v-if="!product.available"
        class="absolute inset-0 flex items-center justify-center"
        :style="{ background: 'rgba(12,17,29,0.45)' }"
      >
        <span
          class="rounded-full px-2.5 py-[3px] text-[11px] font-semibold text-white"
          :style="{ background: 'rgba(0,0,0,0.55)' }"
        >
          Unavailable
        </span>
      </div>
    </div>

    <div class="p-3">
      <div
        class="mb-1 line-clamp-1 text-sm font-semibold leading-[18px]"
        :style="{ color: 'var(--fdx-text-primary)' }"
      >
        {{ displayName }}
      </div>
      <div class="flex items-center justify-between">
        <span class="text-sm font-semibold" :style="{ color: 'var(--fdx-text-brand)' }">
          {{ formatEGP(product.price) }}
        </span>
        <button
          v-if="product.available"
          type="button"
          class="flex size-7 items-center justify-center rounded-lg text-white"
          :style="{ background: 'var(--fdx-bg-brand-solid)' }"
          :aria-label="`Add ${displayName} to cart`"
          @click.stop="emit('add')"
        >
          <Plus class="size-[15px]" />
        </button>
      </div>
    </div>
  </div>
</template>
