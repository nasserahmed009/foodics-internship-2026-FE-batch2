<script setup lang="ts">
import { CheckCircle2, AlertCircle, Info } from 'lucide-vue-next'
import { useToastStore } from '@/stores/toast'

const toast = useToastStore()

function bg(kind: string) {
  if (kind === 'error') return 'var(--fdx-bg-error-solid)'
  if (kind === 'info') return 'var(--fdx-text-primary)'
  return 'var(--fdx-bg-success-primary)'
}
</script>

<template>
  <div
    class="pointer-events-none fixed bottom-6 left-1/2 z-[80] flex -translate-x-1/2 flex-col items-center gap-2.5"
  >
    <TransitionGroup name="fdx-toast">
      <div
        v-for="t in toast.toasts"
        :key="t.id"
        class="fdx-toast"
        :style="{ background: bg(t.kind) }"
      >
        <CheckCircle2 v-if="t.kind === 'success'" class="size-4 shrink-0" />
        <AlertCircle v-else-if="t.kind === 'error'" class="size-4 shrink-0" />
        <Info v-else class="size-4 shrink-0" />
        {{ t.message }}
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.fdx-toast-enter-active,
.fdx-toast-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}
.fdx-toast-enter-from,
.fdx-toast-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>
