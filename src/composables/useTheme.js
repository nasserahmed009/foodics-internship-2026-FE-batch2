import { computed } from 'vue'
import { useUiStore } from '../stores/ui'

export function useTheme() {
  const store = useUiStore()

  const theme = computed(() => store.theme)
  const toggleTheme = () => {
    store.setTheme(store.theme === 'dark' ? 'light' : 'dark')
  }

  return { theme, toggleTheme }
}
