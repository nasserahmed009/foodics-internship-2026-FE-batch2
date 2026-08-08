<script setup lang="ts">
import { Loader2 } from 'lucide-vue-next'

withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary'
    size?: 'md' | 'lg'
    type?: 'button' | 'submit'
    loading?: boolean
    disabled?: boolean
    fullWidth?: boolean
  }>(),
  {
    variant: 'primary',
    size: 'md',
    type: 'button',
    loading: false,
    disabled: false,
    fullWidth: false,
  },
)
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    class="fdx-btn"
    :class="[
      variant === 'primary' ? 'fdx-btn--primary' : 'fdx-btn--secondary',
      size === 'lg' ? 'fdx-btn--lg' : 'fdx-btn--md',
      fullWidth ? 'fdx-btn--full' : '',
    ]"
  >
    <Loader2 v-if="loading" class="size-[18px] animate-spin" aria-hidden="true" />
    <slot />
  </button>
</template>
