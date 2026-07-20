<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue: string
    label: string
    type?: string
    placeholder?: string
    autocomplete?: string
    id: string
    error?: string
  }>(),
  {
    type: 'text',
  },
)

defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>

<template>
  <label class="fdx-field" :for="id">
    <span class="fdx-field__label">{{ label }}</span>
    <span
      class="fdx-input"
      :style="error ? { boxShadow: `inset 0 0 0 1px var(--fdx-bg-error-solid)` } : undefined"
    >
      <span v-if="$slots.icon" class="fdx-input__icon" aria-hidden="true">
        <slot name="icon" />
      </span>
      <input
        :id="id"
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :aria-invalid="Boolean(error)"
        :aria-describedby="error ? `${id}-error` : undefined"
        class="fdx-input__control"
        @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />
      <span v-if="$slots.trailing" class="fdx-input__trailing">
        <slot name="trailing" />
      </span>
    </span>
    <p
      v-if="error"
      :id="`${id}-error`"
      class="mt-1.5 text-sm"
      :style="{ color: 'var(--fdx-bg-error-solid)' }"
    >
      {{ error }}
    </p>
  </label>
</template>
