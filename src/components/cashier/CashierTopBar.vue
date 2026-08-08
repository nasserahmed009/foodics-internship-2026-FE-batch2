<script setup lang="ts">
import { useRouter } from 'vue-router'
import { History, Star } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useCashierI18n } from '@/composables/useCashierI18n'
import { initials } from '@/utils/visual'

const router = useRouter()
const auth = useAuthStore()
const ui = useUiStore()
const { t } = useCashierI18n()
</script>

<template>
  <div
    class="flex h-16 shrink-0 items-center justify-between gap-2 px-3 sm:px-5"
    :style="{ background: 'var(--fdx-bg-primary)', boxShadow: 'inset 0 -1px 0 var(--fdx-border-secondary)' }"
  >
    <div class="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
      <button
        type="button"
        class="flex size-9 shrink-0 items-center justify-center rounded-[9px] text-lg font-bold text-white"
        :style="{ background: 'var(--fdx-bg-brand-solid)' }"
        @click="router.push('/cashier')"
      >
        F
      </button>
      <div class="min-w-0">
        <div class="truncate text-[15px] font-semibold" :style="{ color: 'var(--fdx-text-primary)' }">Foolix POS</div>
        <div class="hidden truncate text-xs sm:block" :style="{ color: 'var(--fdx-text-tertiary)' }">{{ t('terminalLabel') }}</div>
      </div>
    </div>

    <div class="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
      <button type="button" class="fdx-btn fdx-btn--secondary fdx-btn--md" @click="router.push('/cashier/history')">
        <History class="size-3.5" />
        <span class="hidden sm:inline">{{ t('history') }}</span>
      </button>
      <button
        type="button"
        class="flex size-9 items-center justify-center rounded-lg"
        :style="{ color: 'var(--fdx-text-secondary)', boxShadow: 'inset 0 0 0 1px var(--fdx-border-primary)' }"
        :aria-label="ui.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
        @click="ui.toggleTheme"
      >
        <Star class="size-3.5" />
      </button>
      <div class="hidden items-center gap-2 pl-1.5 sm:flex">
        <div class="fdx-avatar">{{ initials(auth.user?.name ?? 'Cashier') }}</div>
        <div class="text-[13px] font-medium" :style="{ color: 'var(--fdx-text-secondary)' }">
          {{ auth.user?.name ?? 'Cashier' }}
        </div>
      </div>
    </div>
  </div>
</template>
