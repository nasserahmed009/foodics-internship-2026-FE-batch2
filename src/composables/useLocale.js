import { computed } from 'vue'
import { useUiStore } from '../stores/ui'

export function useLocale() {
  const store = useUiStore()

  const locale = computed(() => store.locale)
  const direction = computed(() => store.direction)
  const setLocale = (value) => store.setLocale(value)

  return { locale, direction, setLocale }
}
