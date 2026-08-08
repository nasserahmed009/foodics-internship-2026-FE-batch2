import { useAuthStore } from '../stores/auth'

export function useAuth() {
  const store = useAuthStore()
  return {
    user: () => store.user,
    role: () => store.role,
    login: (payload) => store.login(payload),
    logout: () => store.logout(),
  }
}
