<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Home,
  ClipboardList,
  BarChart3,
  Zap,
  Sun,
  Moon,
  LogOut,
  Menu as MenuIcon,
} from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { initials } from '@/utils/visual'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const ui = useUiStore()

// Desktop (lg+): sidebar is always visible, `collapsed` shrinks it to icons.
// Below lg: sidebar is off-canvas, `mobileOpen` slides it in as an overlay.
const collapsed = ref(false)
const mobileOpen = ref(false)

function isDesktop() {
  return typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches
}
function toggleSidebar() {
  if (isDesktop()) collapsed.value = !collapsed.value
  else mobileOpen.value = !mobileOpen.value
}
function navigate(name: string) {
  router.push({ name })
  mobileOpen.value = false
}

const navItems = [
  { name: 'dashboard-orders', label: 'Orders', icon: Home },
  { name: 'dashboard-menu', label: 'Menu', icon: ClipboardList },
  { name: 'dashboard-analytics', label: 'Analytics', icon: BarChart3 },
]

function isActive(name: string) {
  return route.name === name
}

function logout() {
  auth.logout()
  router.push('/login')
}

const pageMeta = computed(() => {
  const titles: Record<string, { title: string; subtitle: string }> = {
    'dashboard-orders': { title: 'Live Orders', subtitle: 'Track and advance orders in real time' },
    'dashboard-menu': { title: 'Menu Management', subtitle: 'Products, availability and categories' },
    'dashboard-analytics': { title: "Analytics", subtitle: "Today's performance at a glance" },
  }
  return titles[route.name as string] ?? { title: '', subtitle: '' }
})
</script>

<template>
  <div dir="ltr" lang="en" class="flex h-screen overflow-hidden" :style="{ background: 'var(--fdx-bg-secondary)' }">
    <!-- Mobile/tablet backdrop -->
    <div v-if="mobileOpen" class="fixed inset-0 z-40 bg-black/40 lg:hidden" @click="mobileOpen = false" />

    <!-- Sidebar -->
    <div
      class="fixed inset-y-0 left-0 z-50 flex flex-col transition-transform duration-200 lg:static lg:z-auto lg:translate-x-0 lg:transition-[width]"
      :class="mobileOpen ? 'translate-x-0' : '-translate-x-full'"
      :style="{
        width: collapsed ? '76px' : '256px',
        background: 'var(--fdx-bg-primary)',
        boxShadow: 'inset -1px 0 0 var(--fdx-border-secondary)',
      }"
    >
      <div class="flex h-16 items-center gap-2.5 px-[18px]">
        <div
          class="flex size-[34px] shrink-0 items-center justify-center rounded-lg text-[17px] font-bold text-white"
          :style="{ background: 'var(--fdx-bg-brand-solid)' }"
        >
          F
        </div>
        <span v-if="!collapsed" class="text-base font-bold" :style="{ color: 'var(--fdx-text-primary)' }">
          Foolix Ops
        </span>
      </div>

      <div class="flex flex-1 flex-col gap-1 p-3">
        <button
          v-for="item in navItems"
          :key="item.name"
          type="button"
          class="flex h-[42px] cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-semibold"
          :style="
            isActive(item.name)
              ? { background: 'var(--fdx-bg-brand-primary)', color: 'var(--fdx-text-brand-strong)' }
              : { color: 'var(--fdx-text-secondary)' }
          "
          @click="navigate(item.name)"
        >
          <component :is="item.icon" class="size-4 shrink-0" />
          <span v-if="!collapsed" class="flex-1 text-left">{{ item.label }}</span>
        </button>

        <div class="mx-1 my-2 h-px" :style="{ background: 'var(--fdx-border-secondary)' }" />

        <button
          type="button"
          class="flex h-[42px] cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-semibold"
          :style="{ color: 'var(--fdx-text-secondary)' }"
          @click="navigate('dashboard-kitchen')"
        >
          <Zap class="size-4 shrink-0" />
          <span v-if="!collapsed">Kitchen Display</span>
        </button>
      </div>

      <div class="flex flex-col gap-1 p-3">
        <button
          type="button"
          class="flex h-[42px] cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-semibold"
          :style="{ color: 'var(--fdx-text-secondary)' }"
          @click="ui.toggleTheme"
        >
          <Sun v-if="ui.theme === 'dark'" class="size-4 shrink-0" />
          <Moon v-else class="size-4 shrink-0" />
          <span v-if="!collapsed">{{ ui.theme === 'dark' ? 'Light mode' : 'Dark mode' }}</span>
        </button>
        <button
          type="button"
          class="flex h-[42px] cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-semibold"
          :style="{ color: 'var(--fdx-text-secondary)' }"
          @click="logout"
        >
          <LogOut class="size-4 shrink-0" />
          <span v-if="!collapsed">Log out</span>
        </button>
      </div>
    </div>

    <!-- Main -->
    <div class="flex min-w-0 flex-1 flex-col">
      <div
        class="flex h-16 shrink-0 items-center justify-between gap-2 px-4 sm:px-6"
        :style="{ background: 'var(--fdx-bg-primary)', boxShadow: 'inset 0 -1px 0 var(--fdx-border-secondary)' }"
      >
        <div class="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
          <button
            type="button"
            class="flex size-9 shrink-0 items-center justify-center rounded-lg"
            :style="{ color: 'var(--fdx-text-secondary)', boxShadow: 'inset 0 0 0 1px var(--fdx-border-primary)' }"
            aria-label="Toggle sidebar"
            @click="toggleSidebar"
          >
            <MenuIcon class="size-3.5" />
          </button>
          <div class="min-w-0">
            <div class="truncate text-base font-semibold sm:text-lg" :style="{ color: 'var(--fdx-text-primary)' }">{{ pageMeta.title }}</div>
            <div class="hidden truncate text-xs sm:block" :style="{ color: 'var(--fdx-text-tertiary)' }">{{ pageMeta.subtitle }}</div>
          </div>
        </div>

        <div class="hidden shrink-0 items-center gap-2 pl-1 sm:flex">
          <div class="fdx-avatar">{{ initials(auth.user?.name ?? 'Ops') }}</div>
          <div>
            <div class="text-[13px] leading-[15px] font-semibold" :style="{ color: 'var(--fdx-text-primary)' }">
              {{ auth.user?.name ?? 'Operations' }}
            </div>
            <div class="text-[11px]" :style="{ color: 'var(--fdx-text-quaternary)' }">Operations</div>
          </div>
        </div>
        <div class="fdx-avatar shrink-0 sm:hidden">{{ initials(auth.user?.name ?? 'Ops') }}</div>
      </div>

      <div class="min-h-0 flex-1 overflow-y-auto">
        <router-view />
      </div>
    </div>
  </div>
</template>
