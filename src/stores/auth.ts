import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface User {
  id: string
  phone: string
  nickname: string
  avatar?: string
  createdAt: string
}

export interface RegisterData {
  phone: string
  password: string
  nickname: string
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string>('')
  const isGuest = ref<boolean>(false)
  const isAuthenticated = computed(() => !!(user.value || isGuest.value))

  // 模拟API调用 - 实际项目中需要替换为真实的API调用
  const login = async (phone: string, password: string): Promise<void> => {
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // 简单的验证逻辑
    if (!phone || !password) {
      throw new Error('手机号和密码不能为空')
    }
    
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      throw new Error('请输入正确的手机号')
    }
    
    if (password.length < 6) {
      throw new Error('密码长度不能少于6位')
    }
    
    // 模拟登录成功
    const mockUser: User = {
      id: 'user_' + Date.now(),
      phone,
      nickname: '用户' + phone.slice(-4),
      createdAt: new Date().toISOString()
    }
    
    const mockToken = 'mock_token_' + Date.now()
    
    user.value = mockUser
    token.value = mockToken
    isGuest.value = false
    
    // 保存到localStorage
    localStorage.setItem('auth_token', mockToken)
    localStorage.setItem('user_info', JSON.stringify(mockUser))
  }

  const register = async (data: RegisterData): Promise<void> => {
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // 验证逻辑
    if (!data.phone || !data.password || !data.nickname) {
      throw new Error('请填写完整信息')
    }
    
    if (!/^1[3-9]\d{9}$/.test(data.phone)) {
      throw new Error('请输入正确的手机号')
    }
    
    if (data.password.length < 6) {
      throw new Error('密码长度不能少于6位')
    }
    
    if (data.nickname.length < 2 || data.nickname.length > 20) {
      throw new Error('昵称长度应在2-20个字符之间')
    }
    
    // 模拟注册成功
    // 实际项目中这里应该调用注册API
    console.log('注册成功:', data)
  }

  const logout = (): void => {
    user.value = null
    token.value = ''
    isGuest.value = false
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user_info')
  }

  const setGuestMode = (): void => {
    isGuest.value = true
    user.value = {
      id: 'guest_' + Date.now(),
      phone: '',
      nickname: '游客',
      createdAt: new Date().toISOString()
    }
  }

  // 初始化时检查本地存储
  const initAuth = (): void => {
    const savedToken = localStorage.getItem('auth_token')
    const savedUser = localStorage.getItem('user_info')
    
    if (savedToken && savedUser) {
      try {
        token.value = savedToken
        user.value = JSON.parse(savedUser)
        isGuest.value = false
      } catch (error) {
        console.error('解析用户信息失败:', error)
        logout()
      }
    }
  }

  return {
    user,
    token,
    isGuest,
    isAuthenticated,
    login,
    register,
    logout,
    setGuestMode,
    initAuth
  }
})