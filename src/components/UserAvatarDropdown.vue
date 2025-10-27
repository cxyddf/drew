<template>
  <div class="user-dropdown-container" ref="userDropdownRef">
    <div class="user-dropdown" @click="toggleUserMenu" :class="{ active: showUserMenu }">
      <el-avatar :size="avatarSize" :src="user?.avatar" class="user-avatar">
        {{ user?.nickname?.charAt(0) }}
      </el-avatar>
      <span v-if="showName" class="user-name">{{ user?.nickname }}</span>
      <el-icon class="dropdown-arrow" :class="{ rotated: showUserMenu }">
        <ArrowDown />
      </el-icon>
    </div>
    
    <!-- 自定义下拉菜单 -->
    <transition name="dropdown-fade">
      <div v-show="showUserMenu" class="user-menu" @click.stop>
        <div class="menu-item" @click="handleUserAction('profile')">
          <el-icon class="menu-icon"><User /></el-icon>
          <span>个人中心</span>
        </div>
        <div class="menu-item" @click="handleUserAction('settings')">
          <el-icon class="menu-icon"><Setting /></el-icon>
          <span>设置</span>
        </div>
        <div class="menu-divider"></div>
        <div class="menu-item logout-item" @click="handleUserAction('logout')">
          <el-icon class="menu-icon"><SwitchButton /></el-icon>
          <span>退出登录</span>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowDown, User, Setting, SwitchButton } from '@element-plus/icons-vue'
import { useAuthStore, type User as UserType } from '@/stores/auth'

interface Props {
  user?: UserType | null
  avatarSize?: number
  showName?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  avatarSize: 36,
  showName: true
})

const router = useRouter()
const authStore = useAuthStore()
const showUserMenu = ref(false)
const userDropdownRef = ref<HTMLElement>()

// 在组件挂载时添加全局点击事件监听器
onMounted(() => {
  document.addEventListener('click', handleOutsideClick)
})

// 组件卸载时移除事件监听器
onUnmounted(() => {
  document.removeEventListener('click', handleOutsideClick)
})

// 切换用户菜单显示状态
const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value
}

// 处理点击页面其他区域
const handleOutsideClick = (event: Event) => {
  if (userDropdownRef.value && !userDropdownRef.value.contains(event.target as Node)) {
    showUserMenu.value = false
  }
}

// 处理用户操作
const handleUserAction = async (action: string) => {
  showUserMenu.value = false // 关闭菜单
  
  if (action === 'logout') {
    try {
      await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      
      authStore.logout()
      ElMessage.success('已退出登录')
      router.push('/login')
    } catch {
      // 用户取消退出
    }
  } else if (action === 'profile') {
    router.push('/profile')
  } else if (action === 'settings') {
    router.push('/settings')
  }
}
</script>

<style scoped>
.user-dropdown-container {
  position: relative;
}

.user-dropdown {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #ffffff;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  user-select: none;
}

.user-dropdown:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.3);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.user-dropdown.active {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(64, 158, 255, 0.5);
  box-shadow: 0 4px 16px rgba(64, 158, 255, 0.3);
}

.user-avatar {
  background: linear-gradient(45deg, #4CAF50, #2196F3);
  font-weight: 600;
  color: #ffffff;
  border: 2px solid rgba(255, 255, 255, 0.3);
  transition: all 0.3s ease;
}

.user-dropdown:hover .user-avatar {
  border-color: rgba(255, 255, 255, 0.6);
  transform: scale(1.05);
}

.user-name {
  font-size: 14px;
  font-weight: 600;
  color: #ffffff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}

.dropdown-arrow {
  color: #ffffff;
  font-size: 12px;
  transition: transform 0.3s ease;
}

.dropdown-arrow.rotated {
  transform: rotate(180deg);
}

/* 自定义下拉菜单样式 */
.user-menu {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px;
  background: rgba(30, 30, 30, 0.98);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  backdrop-filter: blur(20px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
  min-width: 160px;
  overflow: hidden;
  z-index: 1000;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  color: #ffffff;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-item:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateX(4px);
}

.menu-item.logout-item:hover {
  background: rgba(245, 108, 108, 0.1);
  color: #f56c6c;
}

.menu-icon {
  font-size: 16px;
  color: #409eff;
  transition: color 0.2s ease;
}

.logout-item .menu-icon {
  color: #f56c6c;
}

.menu-divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.1);
  margin: 4px 0;
}

/* 下拉菜单动画 */
.dropdown-fade-enter-active,
.dropdown-fade-leave-active {
  transition: all 0.2s ease;
}

.dropdown-fade-enter-from {
  opacity: 0;
  transform: translateY(-8px) scale(0.95);
}

.dropdown-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.95);
}
</style>
