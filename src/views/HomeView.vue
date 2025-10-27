<template>
  <div class="home">
    <!-- 顶部导航栏 -->
    <div class="header">
      <div class="header-content">
        <div class="logo">
          <h2>画中谜·序笔疑云</h2>
        </div>
        <div class="user-info" v-if="authStore.user">
          <el-button 
            type="primary" 
            size="small" 
            @click="$router.push('/settings')"
            class="settings-btn"
          >
            <el-icon><Setting /></el-icon>
            设置
          </el-button>
          <UserAvatarDropdown :user="authStore.user" />
        </div>
      </div>
    </div>

    <div class="hero-section">
      <div class="hero-content">
        <h1 class="game-title">画中谜·序笔疑云</h1>
        <p class="game-description">顺序作画社交推理游戏</p>
        
        <div class="action-buttons">
          <el-button 
            type="primary" 
            size="large" 
            @click="$router.push('/room/create')"
            class="start-btn"
          >
            <el-icon><Plus /></el-icon>
            创建房间
          </el-button>
          
          <el-button 
            size="large" 
            @click="showJoinDialog = true"
            class="join-btn"
          >
            <el-icon><Connection /></el-icon>
            加入房间
          </el-button>
        </div>
      </div>
    </div>

    <div class="features-section">
      <div class="container">
        <h2>游戏特色</h2>
        <div class="features-grid">
          <div class="feature-card">
            <el-icon class="feature-icon"><EditPen /></el-icon>
            <h3>顺序作画</h3>
            <p>每位玩家依次为同一主题作画，卧底需要在不知道主题的情况下模仿</p>
          </div>
          
          <div class="feature-card">
            <el-icon class="feature-icon"><User /></el-icon>
            <h3>社交推理</h3>
            <p>通过观察绘画过程和讨论，找出隐藏的卧底玩家</p>
          </div>
          
          <div class="feature-card">
            <el-icon class="feature-icon"><Timer /></el-icon>
            <h3>限时挑战</h3>
            <p>每轮30秒作画时间，考验玩家的观察力和反应速度</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 加入房间对话框 -->
    <el-dialog v-model="showJoinDialog" title="加入房间" width="400px">
      <el-form :model="joinForm" label-width="80px">
        <el-form-item label="房间ID">
          <el-input v-model="joinForm.roomId" placeholder="请输入房间ID" />
        </el-form-item>
        <el-form-item label="玩家名">
          <el-input v-model="joinForm.playerName" placeholder="请输入你的名字" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="showJoinDialog = false">取消</el-button>
        <el-button type="primary" @click="handleJoinRoom">加入</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus, Connection, EditPen, User, Timer, Setting } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import UserAvatarDropdown from '@/components/UserAvatarDropdown.vue'

const router = useRouter()
const authStore = useAuthStore()
const showJoinDialog = ref(false)
const joinForm = ref({
  roomId: '',
  playerName: ''
})

// 在组件挂载时初始化认证状态
onMounted(() => {
  authStore.initAuth()
})

const handleJoinRoom = () => {
  if (!joinForm.value.roomId || !joinForm.value.playerName) {
    ElMessage.error('请填写房间ID和玩家名')
    return
  }
  
  router.push(`/room/${joinForm.value.roomId}?playerName=${encodeURIComponent(joinForm.value.playerName)}`)
}

</script>

<style scoped>
.home {
  min-height: 100vh;
  background: linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 50%, #0f0f0f 100%);
  color: #ffffff;
  position: relative;
  overflow-x: hidden;
}

.home::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: 
    radial-gradient(circle at 20% 20%, rgba(30, 58, 138, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 80% 80%, rgba(76, 175, 80, 0.08) 0%, transparent 50%),
    radial-gradient(circle at 40% 60%, rgba(156, 39, 176, 0.06) 0%, transparent 50%);
  pointer-events: none;
  z-index: 0;
}

.header {
  background: rgba(15, 15, 15, 0.85);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  -webkit-backdrop-filter: blur(20px);
  backdrop-filter: blur(20px);
  position: sticky;
  top: 0;
  z-index: 1000;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo h2 {
  color: #ffffff;
  font-size: 1.6rem;
  font-weight: 700;
  margin: 0;
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  background: linear-gradient(135deg, #60a5fa 0%, #34d399 50%, #a78bfa 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: 0.5px;
  position: relative;
}

.logo h2::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, #60a5fa, #34d399, #a78bfa);
  border-radius: 1px;
  opacity: 0.6;
}

.user-info {
  display: flex;
  align-items: center;
}

.hero-section {
  height: calc(100vh - 64px);
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  position: relative;
  overflow: hidden;
  z-index: 1;
}

.hero-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: 
    radial-gradient(circle at 30% 30%, rgba(96, 165, 250, 0.15) 0%, transparent 60%),
    radial-gradient(circle at 70% 70%, rgba(52, 211, 153, 0.12) 0%, transparent 60%),
    radial-gradient(circle at 50% 50%, rgba(167, 139, 250, 0.08) 0%, transparent 70%);
  animation: heroGlow 8s ease-in-out infinite;
}

.hero-section::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: 
    linear-gradient(45deg, transparent 30%, rgba(255, 255, 255, 0.02) 50%, transparent 70%),
    linear-gradient(-45deg, transparent 30%, rgba(255, 255, 255, 0.01) 50%, transparent 70%);
  animation: shimmer 12s linear infinite;
}

@keyframes heroGlow {
  0%, 100% { 
    opacity: 0.6;
    transform: scale(1);
  }
  50% { 
    opacity: 1;
    transform: scale(1.05);
  }
}

@keyframes shimmer {
  0% { transform: translateX(-100%) translateY(-100%); }
  100% { transform: translateX(100%) translateY(100%); }
}

.hero-content {
  max-width: 800px;
  position: relative;
  z-index: 2;
}

.game-title {
  font-size: 4.5rem;
  font-weight: 900;
  margin-bottom: 1.5rem;
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  background: linear-gradient(135deg, #60a5fa 0%, #34d399 30%, #a78bfa 60%, #f472b6 100%);
  background-size: 300% 300%;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: 1px;
  line-height: 1.1;
  animation: titleGradient 6s ease-in-out infinite;
  position: relative;
}

.game-title::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, #60a5fa 0%, #34d399 30%, #a78bfa 60%, #f472b6 100%);
  background-size: 300% 300%;
  filter: blur(20px);
  opacity: 0.3;
  z-index: -1;
  animation: titleGradient 6s ease-in-out infinite;
}

@keyframes titleGradient {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.game-description {
  font-size: 1.9rem;
  margin-bottom: 3rem;
  color: #e5e7eb;
  font-weight: 400;
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  letter-spacing: 0.5px;
  opacity: 0.9;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  animation: fadeInUp 1s ease-out 0.5s both;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 0.9;
    transform: translateY(0);
  }
}

.action-buttons {
  display: flex;
  gap: 30px;
  justify-content: center;
  margin-top: 3rem;
  animation: fadeInUp 1s ease-out 0.8s both;
}

.start-btn, .join-btn {
  padding: 20px 40px;
  font-size: 1.3rem;
  font-weight: 700;
  border: none;
  border-radius: 16px;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  min-width: 200px;
  position: relative;
  overflow: hidden;
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  letter-spacing: 0.5px;
}

.start-btn {
  background: linear-gradient(135deg, #34d399 0%, #10b981 50%, #059669 100%);
  color: white;
  box-shadow: 0 8px 32px rgba(52, 211, 153, 0.3);
}

.start-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transform: translateX(-100%);
  transition: transform 0.5s ease;
}

.start-btn:hover::before {
  transform: translateX(100%);
}

.start-btn:hover {
  background: linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%);
  transform: translateY(-4px) scale(1.02);
  box-shadow: 0 12px 40px rgba(52, 211, 153, 0.5);
}

.join-btn {
  background: rgba(255, 255, 255, 0.08);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.15);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
}

.join-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(96, 165, 250, 0.1), rgba(167, 139, 250, 0.1));
  opacity: 0;
  transition: opacity 0.3s ease;
}

.join-btn:hover::before {
  opacity: 1;
}

.join-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(96, 165, 250, 0.4);
  transform: translateY(-4px) scale(1.02);
  box-shadow: 0 12px 40px rgba(96, 165, 250, 0.3);
}

.features-section {
  background: linear-gradient(180deg, #0f0f0f 0%, #1a1a1a 50%, #0a0a0a 100%);
  padding: 120px 0;
  position: relative;
  z-index: 1;
}

.features-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, 
    transparent 0%, 
    rgba(96, 165, 250, 0.3) 25%, 
    rgba(52, 211, 153, 0.3) 50%, 
    rgba(167, 139, 250, 0.3) 75%, 
    transparent 100%
  );
}

.features-section::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: 
    radial-gradient(circle at 20% 20%, rgba(96, 165, 250, 0.05) 0%, transparent 50%),
    radial-gradient(circle at 80% 80%, rgba(52, 211, 153, 0.05) 0%, transparent 50%);
  pointer-events: none;
}

.features-section h2 {
  text-align: center;
  font-size: 3.2rem;
  margin-bottom: 5rem;
  color: #ffffff;
  font-weight: 800;
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  background: linear-gradient(135deg, #e5e7eb 0%, #d1d5db 50%, #9ca3af 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: 1px;
  position: relative;
}

.features-section h2::after {
  content: '';
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 80px;
  height: 3px;
  background: linear-gradient(90deg, #60a5fa, #34d399, #a78bfa);
  border-radius: 2px;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(380px, 1fr));
  gap: 50px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.feature-card {
  background: rgba(20, 20, 20, 0.9);
  padding: 50px 40px;
  border-radius: 24px;
  text-align: center;
  border: 1px solid rgba(255, 255, 255, 0.08);
  transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.feature-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.05), transparent);
  transform: translateX(-100%);
  transition: transform 0.6s ease;
}

.feature-card::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, 
    rgba(96, 165, 250, 0.03) 0%, 
    rgba(52, 211, 153, 0.03) 50%, 
    rgba(167, 139, 250, 0.03) 100%
  );
  opacity: 0;
  transition: opacity 0.3s ease;
}

.feature-card:hover::before {
  transform: translateX(100%);
}

.feature-card:hover::after {
  opacity: 1;
}

.feature-card:hover {
  transform: translateY(-8px) scale(1.02);
  border-color: rgba(96, 165, 250, 0.3);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
}

.feature-icon {
  font-size: 4.5rem;
  margin-bottom: 2rem;
  background: linear-gradient(135deg, #60a5fa 0%, #34d399 50%, #a78bfa 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  position: relative;
  z-index: 2;
  transition: all 0.3s ease;
}

.feature-card:hover .feature-icon {
  transform: scale(1.1);
  filter: drop-shadow(0 0 20px rgba(96, 165, 250, 0.3));
}

.feature-card h3 {
  font-size: 2rem;
  margin-bottom: 1.5rem;
  color: #ffffff;
  font-weight: 700;
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  letter-spacing: 0.5px;
  position: relative;
  z-index: 2;
}

.feature-card p {
  color: #d1d5db;
  line-height: 1.8;
  font-size: 1.15rem;
  opacity: 0.9;
  font-weight: 400;
  position: relative;
  z-index: 2;
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

@media (max-width: 768px) {
  .game-title {
    font-size: 3rem;
  }
  
  .game-description {
    font-size: 1.4rem;
  }
  
  .action-buttons {
    flex-direction: column;
    align-items: center;
    gap: 20px;
  }
  
  .start-btn, .join-btn {
    width: 100%;
    max-width: 300px;
    padding: 18px 35px;
    font-size: 1.2rem;
  }
  
  .features-grid {
    grid-template-columns: 1fr;
    gap: 40px;
    padding: 0 15px;
  }
  
  .features-section h2 {
    font-size: 2.5rem;
  }
  
  .feature-card {
    padding: 40px 30px;
  }
  
  .feature-icon {
    font-size: 3.5rem;
  }
  
  .feature-card h3 {
    font-size: 1.6rem;
  }
  
  .feature-card p {
    font-size: 1rem;
  }
}

@media (max-width: 480px) {
  .game-title {
    font-size: 2.5rem;
  }
  
  .game-description {
    font-size: 1.2rem;
  }
  
  .features-section h2 {
    font-size: 2rem;
  }
  
  .feature-card {
    padding: 30px 20px;
  }
}
</style>