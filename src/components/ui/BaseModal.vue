<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'

withDefaults(defineProps<{ maxWidth?: string }>(), { maxWidth: '420px' })
const emit = defineEmits<{ close: [] }>()

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
}
onMounted(() => document.addEventListener('keydown', onKeydown))
onUnmounted(() => document.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="fdx-modal-overlay" @mousedown.self="emit('close')">
    <div class="fdx-modal" :style="{ maxWidth }" role="dialog" aria-modal="true">
      <slot />
    </div>
  </div>
</template>
