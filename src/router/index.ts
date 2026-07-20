import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import type { Role } from '@/types/models'

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    role?: Role
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('../../src/views/auth/LoginView.vue'),
  },
  // {
  //   path: '/cashier',
  //   name: 'cashier',
  //   // Placeholder until the cashier POS view is built.
  //   component: () => import('../../src/views/auth/CashierView.vue'),
  //   meta: { requiresAuth: true, role: 'cashier' },
  // },
  // {
  //   path: '/dashboard',
  //   name: 'dashboard',
  //   // Placeholder until the operations dashboard is built.
  //   component: () => import('../../src/views/auth/DashboardView.vue'),
  //   meta: { requiresAuth: true, role: 'admin' },
  // },
  {
    path: '/',
    redirect: '/login',
  },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login' }
  }

  if (to.meta.role && auth.role !== to.meta.role) {
    // Signed in, wrong role — send them to their own workspace instead of a dead end.
    return { name: auth.role === 'admin' ? 'dashboard' : 'cashier' }
  }

  return true
})
