import { computed } from 'vue'
import { useUiStore } from '@/stores/ui'
import { cashierStrings, type CashierStringKey } from '@/i18n/cashier'

/** Scopes Arabic/RTL to whatever view calls this — it never touches the
 *  document globally, so pages that don't use it (e.g. Login) are
 *  unaffected by the cashier/dashboard language preference. */
export function useCashierI18n() {
  const ui = useUiStore()

  const dir = computed(() => (ui.locale === 'ar' ? 'rtl' : 'ltr'))
  const lang = computed(() => ui.locale)

  function t(key: CashierStringKey): string {
    return cashierStrings[ui.locale][key]
  }

  return { locale: computed(() => ui.locale), dir, lang, t }
}
