import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/LoginView.vue')
    },
    {
      path: '/',
      name: 'Home',
      component: () => import('@/views/HomeView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/profile',
      name: 'Profile',
      component: () => import('@/views/ProfileView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/settings',
      name: 'Settings',
      component: () => import('@/views/SettingsView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/room/create',
      name: 'CreateRoom',
      component: () => import('@/views/CreateRoomView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/room/:roomId',
      name: 'Room',
      component: () => import('@/views/RoomView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/game/:roomId',
      name: 'Game',
      component: () => import('@/views/GameView.vue'),
      meta: { requiresAuth: true }
    }
  ]
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 在路由守卫中不能直接调用 useAuthStore()，因为这会创建新的实例
  // 认证状态的初始化应该在 App.vue 或 main.ts 中进行
  
  // 从 localStorage 直接检查认证状态
  const token = localStorage.getItem('auth_token')
  const userInfo = localStorage.getItem('user_info')
  const isAuthenticated = !!(token && userInfo)
  
  if (to.meta.requiresAuth && !isAuthenticated) {
    // 如果需要认证但用户未登录，重定向到登录页
    next('/login')
  } else if (to.path === '/login' && isAuthenticated) {
    // 如果已登录但访问登录页，重定向到首页
    next('/')
  } else {
    next()
  }
})

export default router