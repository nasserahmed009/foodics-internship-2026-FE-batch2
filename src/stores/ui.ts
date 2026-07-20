import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export type Theme = 'light' | 'dark'
export type Locale = 'en' | 'ar'

const THEME_KEY = 'foolix_theme'
const LOCALE_KEY = 'foolix_locale'

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark')
}

function applyLocale(locale: Locale) {
  document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr'
  document.documentElement.lang = locale
}

export const useUiStore = defineStore('ui', () => {
  const theme = ref<Theme>((localStorage.getItem(THEME_KEY) as Theme) ?? 'light')
  const locale = ref<Locale>((localStorage.getItem(LOCALE_KEY) as Locale) ?? 'en')

  applyTheme(theme.value)
  applyLocale(locale.value)

  watch(theme, (value) => {
    localStorage.setItem(THEME_KEY, value)
    applyTheme(value)
  })

  watch(locale, (value) => {
    localStorage.setItem(LOCALE_KEY, value)
    applyLocale(value)
  })

  function toggleTheme() {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
  }

  function toggleLocale() {
    locale.value = locale.value === 'en' ? 'ar' : 'en'
  }

  return { theme, locale, toggleTheme, toggleLocale }
})
