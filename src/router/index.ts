import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import MainLayout from '@/layout/MainLayout.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
    meta: { title: '登录', requiresAuth: false },
  },
  {
    path: '/',
    component: MainLayout,
    redirect: '/tickets',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'tickets',
        name: 'Tickets',
        component: () => import('@/views/TicketListView.vue'),
        meta: { title: '智能工单', requiresAuth: true },
      },
      {
        path: 'knowledge',
        name: 'Knowledge',
        component: () => import('@/views/KnowledgeView.vue'),
        meta: { title: '企业知识库', requiresAuth: true },
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('@/views/SettingsView.vue'),
        meta: { title: '模型与系统配置', requiresAuth: true, roles: ['admin'] },
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  const requiresAuth = to.meta.requiresAuth !== false

  if (requiresAuth && !auth.isAuthenticated) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  if (to.path === '/login' && auth.isAuthenticated) {
    return { path: '/' }
  }

  // RBAC 页面级角色校验
  const allowedRoles = to.meta.roles as string[] | undefined
  if (allowedRoles && (!auth.userInfo || !allowedRoles.includes(auth.userInfo.role))) {
    ElMessage.error('无权限访问该页面')
    return { path: '/tickets' }
  }

  return true
})

export default router