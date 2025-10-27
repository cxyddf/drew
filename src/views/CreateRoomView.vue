<template>
  <div class="create-room">
    <!-- 顶部导航栏 -->
    <div class="header">
      <div class="header-content">
        <div class="back-btn" @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon>
          <span>返回</span>
        </div>
        <div class="page-title">创建房间</div>
        <div class="placeholder"></div>
      </div>
    </div>

    <div class="container">
      <div class="card">
        <h1>创建游戏房间</h1>
        
        <el-form :model="roomForm" label-width="120px">
          <el-form-item label="房间人数">
            <el-slider
              v-model="roomForm.maxPlayers"
              :min="5"
              :max="8"
              :step="1"
              show-stops
              show-input
            />
          </el-form-item>
          
          <el-form-item label="玩家名称">
            <el-input 
              v-model="roomForm.playerName" 
              placeholder="请输入你的名字" 
              maxlength="10"
              show-word-limit
            />
          </el-form-item>
        </el-form>
        
        <div class="action-buttons">
          <el-button type="primary" @click="handleCreateRoom" :loading="creating" size="large">
            创建房间
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'
import { ElMessage } from 'element-plus'
import { gameNotifications } from '@/utils/notification'
import { ArrowLeft } from '@element-plus/icons-vue'

const router = useRouter()
const gameStore = useGameStore()

const creating = ref(false)
const roomForm = ref({
  maxPlayers: 6,
  playerName: ''
})

const handleCreateRoom = async () => {
  if (!roomForm.value.playerName.trim()) {
    ElMessage.error('请输入玩家名称')
    return
  }
  
  creating.value = true
  
  try {
    const roomId = gameStore.createRoom(roomForm.value.maxPlayers)
    gameStore.joinRoom(roomId, roomForm.value.playerName)
    
    gameNotifications.roomCreated()
    router.push(`/room/${roomId}`)
  } catch (error) {
    ElMessage.error('创建房间失败，请重试')
    console.error('Create room error:', error)
  } finally {
    creating.value = false
  }
}
</script>

<style scoped>
.create-room {
  min-height: 100vh;
  background: #000000;
  color: #ffffff;
}

.header {
  background: rgba(30, 30, 30, 0.95);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  position: sticky;
  top: 0;
  z-index: 1000;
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

.back-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: #ffffff;
  font-size: 14px;
  transition: color 0.3s ease;
}

.back-btn:hover {
  color: #409eff;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #ffffff;
}

.placeholder {
  width: 80px;
}

.container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  min-height: calc(100vh - 64px);
  width: 100%;
  max-width: 500px;
}

.card {
  background: rgba(30, 30, 30, 0.95);
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

h1 {
  text-align: center;
  margin-bottom: 30px;
  color: #ffffff;
  font-size: 2.2rem;
  font-weight: 700;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 30px;
}

.el-form-item {
  margin-bottom: 25px;
}

.el-slider {
  width: 100%;
}

:deep(.el-form-item__label) {
  color: #ffffff !important;
  font-weight: 600;
}

:deep(.el-input__wrapper) {
  background: rgba(255, 255, 255, 0.05) !important;
  border: 1px solid rgba(255, 255, 255, 0.2) !important;
  box-shadow: none !important;
}

:deep(.el-input__inner) {
  background: transparent !important;
  border: none !important;
  color: #ffffff !important;
  font-size: 16px !important;
}

:deep(.el-input__inner::placeholder) {
  color: #888888 !important;
}

:deep(.el-input__wrapper:hover) {
  border-color: rgba(255, 255, 255, 0.4) !important;
}

:deep(.el-input__wrapper.is-focus) {
  border-color: #409eff !important;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2) !important;
}

:deep(.el-slider__runway) {
  background: rgba(255, 255, 255, 0.1) !important;
}

:deep(.el-slider__bar) {
  background: linear-gradient(45deg, #4CAF50, #2196F3) !important;
}

:deep(.el-slider__button) {
  border: 2px solid #4CAF50 !important;
}

@media (max-width: 768px) {
  .card {
    padding: 30px 20px;
  }
  
  h1 {
    font-size: 1.8rem;
  }
}
</style>