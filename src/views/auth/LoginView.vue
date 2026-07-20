<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { BarChart3, CreditCard, Mail, Eye, EyeOff, LogIn, Star, Zap, Globe } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import type { Role } from '@/types/models'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const router = useRouter()
const auth = useAuthStore()
const ui = useUiStore()

const selectedRole = ref<Role>('cashier')
const email = ref('mostafa@foolix.eg')
const password = ref('')
const showPassword = ref(false)
const isSubmitting = ref(false)
const formError = ref('')

const roleTabs: { value: Role; label: string; icon: typeof CreditCard }[] = [
  { value: 'cashier', label: 'Cashier', icon: CreditCard },
  { value: 'admin', label: 'Operations', icon: BarChart3 },
]

const submitLabel = computed(() =>
  selectedRole.value === 'cashier' ? 'Continue as Cashier' : 'Continue as Operations',
)

async function handleSubmit() {
  formError.value = ''

  if (!email.value.trim() || !password.value) {
    formError.value = 'Enter your email and password to continue.'
    return
  }

  isSubmitting.value = true
  try {
    const user = await auth.login(email.value.trim(), password.value)
    await router.push(user.role === 'admin' ? '/dashboard' : '/cashier')
  } catch (err) {
    formError.value = err instanceof Error ? err.message : 'Invalid email or password.'
  } finally {
    isSubmitting.value = false
  }
}

interface PreviewItem {
  label: string
  icon: typeof Star
  action: () => void
}

const previewItems: PreviewItem[] = [
  { label: 'Cashier — Dark mode', icon: Star, action: () => (ui.theme = 'dark') },
  { label: 'Dashboard — Dark mode', icon: Star, action: () => (ui.theme = 'dark') },
  { label: 'Cashier — العربية (RTL)', icon: Globe, action: () => (ui.locale = 'en') },
  { label: 'Dashboard — العربية (RTL)', icon: Globe, action: () => (ui.locale = 'en') },
  { label: 'Kitchen Display', icon: Zap, action: () => (ui.theme = ui.theme) },
]
</script>

<template>
  <div
    class="flex min-h-screen flex-col items-center justify-center px-6 py-10"
    :style="{ background: 'var(--fdx-bg-secondary)' }"
  >
    <div class="w-full max-w-[420px]">
      <!-- Brand bar -->
      <div class="mb-12 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div
            class="flex size-11 items-center justify-center rounded-xl text-[22px] font-bold text-white"
            :style="{ background: 'var(--fdx-bg-brand-solid)' }"
          >
            F
          </div>
          <div>
            <div
              class="text-xl font-bold tracking-[-0.02em]"
              :style="{ color: 'var(--fdx-text-primary)' }"
            >
              Foolix
            </div>
            <div class="text-[13px]" :style="{ color: 'var(--fdx-text-tertiary)' }">
              Foul &amp; Ta3meya ordering platform
            </div>
          </div>
        </div>

        <button
          type="button"
          class="fdx-btn fdx-btn--secondary fdx-btn--md"
          @click="ui.toggleTheme"
        >
          <Star class="size-3.5" aria-hidden="true" />
          {{ ui.theme === 'dark' ? 'Dark' : 'Light' }}
        </button>
      </div>

      <!-- Heading -->
      <div class="mb-[22px]">
        <div
          class="mb-1 text-2xl leading-8 font-semibold tracking-[-0.02em]"
          :style="{ color: 'var(--fdx-text-primary)' }"
        >
          Sign in to Foolix
        </div>
        <p class="text-[15px]" :style="{ color: 'var(--fdx-text-tertiary)' }">
          You'll be taken to your workspace based on your role.
        </p>
      </div>

      <!-- Auth card -->
      <div class="fdx-card">
        <form class="contents" @submit.prevent="handleSubmit">
          <div class="mb-2 text-[13px] font-medium" :style="{ color: 'var(--fdx-text-secondary)' }">
            I'm signing in as
          </div>
          <div class="fdx-segmented mb-5">
            <button
              v-for="tab in roleTabs"
              :key="tab.value"
              type="button"
              class="fdx-segmented__tab"
              :class="{ 'fdx-segmented__tab--active': selectedRole === tab.value }"
              @click="selectedRole = tab.value"
            >
              <component :is="tab.icon" class="size-4" />
              {{ tab.label }}
            </button>
          </div>

          <div class="mb-3.5">
            <BaseInput
              id="email"
              v-model="email"
              label="Email"
              type="email"
              placeholder="you@foolix.eg"
            >
              <template #icon>
                <Mail class="size-full" />
              </template>
            </BaseInput>
          </div>

          <div class="mb-[18px]">
            <BaseInput
              id="password"
              v-model="password"
              label="Password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="••••••••"
            >
              <template #trailing>
                <button
                  type="button"
                  class="flex size-full items-center justify-center"
                  :aria-label="showPassword ? 'Hide password' : 'Show password'"
                  @click="showPassword = !showPassword"
                >
                  <EyeOff v-if="showPassword" class="size-full" />
                  <Eye v-else class="size-full" />
                </button>
              </template>
            </BaseInput>
          </div>

          <p
            v-if="formError"
            class="-mt-2 mb-3.5 text-sm"
            :style="{ color: 'var(--fdx-bg-error-solid)' }"
            role="alert"
          >
            {{ formError }}
          </p>

          <BaseButton type="submit" variant="primary" size="lg" full-width :loading="isSubmitting">
            <LogIn v-if="!isSubmitting" class="size-5" />
            <span class="px-0.5">{{ submitLabel }}</span>
          </BaseButton>

          <div class="mt-3 text-center text-xs" :style="{ color: 'var(--fdx-text-quaternary)' }">
            Mock auth · any password works. Role decides where you land.
          </div>
        </form>
      </div>

      <!-- Preview section -->
      <div class="mt-10 pt-7" :style="{ borderTop: '1px solid var(--fdx-border-secondary)' }">
        <div
          class="mb-3.5 text-[13px] font-semibold uppercase tracking-[0.04em]"
          :style="{ color: 'var(--fdx-text-tertiary)' }"
        >
          Preview any screen — no sign-in
        </div>
        <div class="flex flex-wrap gap-2.5">
          <button
            v-for="item in previewItems"
            :key="item.label"
            type="button"
            class="fdx-btn fdx-btn--secondary fdx-btn--md"
            @click="item.action"
          >
            <component :is="item.icon" class="size-3.5" />
            {{ item.label }}
          </button>
        </div>

        <div class="mt-[18px] text-[13px]" :style="{ color: 'var(--fdx-text-quaternary)' }">
          Mock data · 14% VAT · prices in EGP · order numbers are 4-digit. Payments, real auth,
          inventory and multi-branch are out of scope.
        </div>
      </div>
    </div>
  </div>
</template>
