export function useCurrency() {
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-EG', {
      style: 'currency',
      currency: 'EGP',
    }).format(value || 0)
  }

  return { formatCurrency }
}
