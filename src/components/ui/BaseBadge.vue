<script setup lang="ts">
import { computed } from 'vue'
import { BADGE_HUES, type BadgeHue } from '@/utils/badgeHues'

const props = withDefaults(
  defineProps<{
    hue?: BadgeHue
    shape?: 'pill' | 'badge'
    size?: 'sm' | 'md' | 'lg'
    dot?: boolean
  }>(),
  {
    hue: 'gray',
    shape: 'pill',
    size: 'md',
    dot: false,
  },
)

const colors = computed(() => BADGE_HUES[props.hue])

const sizeClasses = computed(() => {
  if (props.size === 'sm') return 'px-2 py-0.5 text-xs'
  if (props.size === 'lg') return 'px-3 py-1 text-sm'
  return 'px-2.5 py-0.5 text-sm'
})
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 font-medium"
    :class="[sizeClasses, shape === 'pill' ? 'rounded-full' : 'rounded-[6px]']"
    :style="{
      background: colors.bg,
      color: colors.text,
      boxShadow: `inset 0 0 0 1px ${colors.border}`,
    }"
  >
    <span v-if="dot" class="size-1.5 shrink-0 rounded-full" :style="{ background: colors.dot }" />
    <slot />
  </span>
</template>
