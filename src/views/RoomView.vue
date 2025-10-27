<template>
  <div class="room">
    <!-- 顶部导航栏 -->
    <div class="header">
      <div class="header-content">
        <div class="back-btn" @click="handleLeaveRoom">
          <el-icon><ArrowLeft /></el-icon>
          <span>离开房间</span>
        </div>
        <div class="page-title">房间 {{ roomId }}</div>
        <div class="room-status">
          <el-tag :type="currentRoom?.status === 'waiting' ? 'warning' : 'success'">
            {{ roomStatusText }}
          </el-tag>
        </div>
      </div>
    </div>

    <div class="container">
      <div class="card">
        <!-- 房间信息 -->
        <div class="room-header">
          <div class="room-info">
            <span class="player-count">人数: {{ currentRoom?.players.length || 0 }}/{{ currentRoom?.maxPlayers || 6 }}</span>
          </div>
          
          <!-- 房间ID显示 -->
          <div class="room-id-display">
            <span class="room-id-label">房间ID</span>
            <div class="room-id-value">{{ roomId }}</div>
            <p class="room-id-hint">分享此ID给其他玩家加入</p>
          </div>
        </div>

        <!-- 主要内容区域 -->
        <div class="main-content">
          <!-- 玩家列表 -->
          <div class="players-section">
            <h2>玩家列表</h2>
            <div class="players-grid">
              <div 
                v-for="player in currentRoom?.players" 
                :key="player.id"
                class="player-card"
                :class="{ 'current-player': player.id === currentPlayer?.id, 'ready': player.isReady }"
              >
                <div class="player-avatar">
                  {{ player.name.charAt(0).toUpperCase() }}
                </div>
                <div class="player-info">
                  <span class="player-name">{{ player.name }}</span>
                  <div class="player-status">
                    <el-tag v-if="player.isHost" size="small" type="info">房主</el-tag>
                    <el-tag v-if="player.isReady" size="small" type="success">已准备</el-tag>
                  </div>
                </div>
              </div>
              
              <!-- 空位 -->
              <div 
                v-for="i in (currentRoom?.maxPlayers || 6) - (currentRoom?.players.length || 0)"
                :key="`empty-${i}`"
                class="player-card empty"
              >
                <div class="player-avatar">+</div>
                <span class="empty-text">等待加入</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 底部操作区域 -->
        <div class="bottom-actions">
          <div class="action-buttons">
            <!-- 玩家操作按钮 -->
            <div class="player-actions">
              <el-button 
                v-if="!currentPlayer?.isReady"
                type="primary" 
                size="large"
                @click="handleReady"
                class="action-btn ready-btn"
              >
                <el-icon><Check /></el-icon>
                准备
              </el-button>
              
              <el-button 
                v-if="currentPlayer?.isReady"
                size="large"
                @click="handleCancelReady"
                class="action-btn cancel-ready-btn"
              >
                <el-icon><Close /></el-icon>
                取消准备
              </el-button>
            </div>

            <!-- 房主操作按钮 -->
            <div class="host-actions" v-if="isHost">
              <el-button 
                type="success" 
                size="large"
                @click="handleStartGame"
                :disabled="!gameStore.canStartGame"
                class="action-btn start-game-btn"
                :class="{ 'disabled': !gameStore.canStartGame }"
              >
                <el-icon><VideoPlay /></el-icon>
                开始游戏
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'
import { ElMessage } from 'element-plus'
import { gameNotifications } from '@/utils/notification'
import { Check, Close, VideoPlay, ArrowLeft } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const gameStore = useGameStore()

const roomId = route.params.roomId as string

const currentRoom = computed(() => gameStore.currentRoom)
const currentPlayer = computed(() => gameStore.currentPlayer)
const isHost = computed(() => gameStore.isHost)

const roomStatusText = computed(() => {
  switch (currentRoom.value?.status) {
    case 'waiting': return '等待中'
    case 'playing': return '游戏中'
    case 'finished': return '已结束'
    default: return '未知'
  }
})

onMounted(() => {
  const playerName = route.query.playerName as string
  if (playerName && !currentPlayer.value) {
    gameStore.joinRoom(roomId, decodeURIComponent(playerName))
    
    // 如果是房主且房间只有自己一人，自动准备并开始游戏
    setTimeout(() => {
      if (isHost.value && currentRoom.value?.players.length === 1) {
        handleReady()
        
        // 延迟一小段时间后自动开始游戏，给用户一个视觉反馈
        setTimeout(() => {
          if (gameStore.canStartGame) {
            handleStartGame()
          }
        }, 500)
      }
    }, 100)
  }
  
  if (!currentRoom.value) {
    ElMessage.error('房间不存在或已关闭')
    router.push('/')
  }
})

onUnmounted(() => {
  // 离开房间时清理状态
  if (currentRoom.value) {
    gameStore.resetGame()
  }
})

const handleReady = () => {
  if (currentPlayer.value) {
    currentPlayer.value.isReady = true
    gameNotifications.playerReady()
  }
}

const handleCancelReady = () => {
  if (currentPlayer.value) {
    currentPlayer.value.isReady = false
    gameNotifications.playerCancelReady()
  }
}

const handleStartGame = () => {
  if (gameStore.canStartGame) {
    gameStore.startGame()
    router.push(`/game/${roomId}`)
  } else {
    // 单人测试模式：直接进入游戏
    if (isHost.value && currentRoom.value?.players.length === 1) {
      gameStore.startGame()
      router.push(`/game/${roomId}`)
    }
  }
}

const handleLeaveRoom = () => {
  gameStore.resetGame()
    gameNotifications.roomLeft()
  router.push('/')
}
</script>

<style scoped>
.room {
  min-height: 100vh;
  background: #000000;
  color: #ffffff;
}

.header {
  background: rgba(30, 30, 30, 0.95);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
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
  color: #f56c6c;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #ffffff;
}

.room-status {
  display: flex;
  align-items: center;
}

.container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
}

.card {
  background: rgba(30, 30, 30, 0.95);
  border-radius: 16px;
  padding: 30px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.room-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.room-info {
  display: flex;
  gap: 15px;
  align-items: center;
}

.player-count {
  color: #cccccc;
  font-size: 1.1rem;
}

.room-id-display {
  text-align: center;
  background: rgba(255, 255, 255, 0.05);
  padding: 20px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.room-id-label {
  display: block;
  color: #cccccc;
  font-size: 0.9rem;
  margin-bottom: 8px;
}

.room-id-value {
  font-family: 'Courier New', monospace;
  font-size: 2rem;
  font-weight: 700;
  color: #4CAF50;
  letter-spacing: 2px;
  margin-bottom: 8px;
}

.room-id-hint {
  color: #888888;
  font-size: 0.8rem;
  margin: 0;
}

.main-content {
  margin-bottom: 40px;
}

.players-section h2 {
  color: #ffffff;
  margin-bottom: 20px;
  font-size: 1.5rem;
  font-weight: 600;
}

.players-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 15px;
}

.player-card {
  background: rgba(255, 255, 255, 0.05);
  border: 2px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  transition: all 0.3s ease;
}

.player-card:hover {
  border-color: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
}

.player-card.current-player {
  border-color: #4CAF50;
  background: rgba(76, 175, 80, 0.1);
}

.player-card.ready {
  border-color: #2196F3;
  background: rgba(33, 150, 243, 0.1);
}

.player-card.empty {
  background: rgba(255, 255, 255, 0.02);
  border-style: dashed;
  justify-content: center;
  flex-direction: column;
  text-align: center;
  opacity: 0.7;
}

.player-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(45deg, #4CAF50, #2196F3);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 20px;
  flex-shrink: 0;
}

.player-info {
  flex: 1;
}

.player-name {
  font-weight: 600;
  color: #ffffff;
  display: block;
  margin-bottom: 8px;
  font-size: 1.1rem;
}

.player-status {
  display: flex;
  gap: 8px;
}

.empty-text {
  color: #888888;
  font-size: 14px;
  margin-top: 8px;
}

/* 底部操作区域 */
.bottom-actions {
  position: sticky;
  bottom: 0;
  background: rgba(15, 15, 15, 0.95);
  -webkit-backdrop-filter: blur(20px);
  backdrop-filter: blur(20px);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  padding: 20px 0;
  margin: 0 -30px -30px -30px;
  border-radius: 0 0 16px 16px;
}

.action-buttons {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  max-width: 800px;
  margin: 0 auto;
  padding: 0 30px;
  flex-wrap: wrap;
}

.player-actions {
  display: flex;
  gap: 15px;
}

.host-actions {
  display: flex;
  gap: 15px;
}

.action-btn {
  min-width: 160px;
  height: 60px;
  font-size: 1.1rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: none;
  border-radius: 16px;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  letter-spacing: 0.5px;
}

.action-btn::before {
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

.action-btn:hover::before {
  transform: translateX(100%);
}

.action-btn:hover {
  transform: translateY(-3px) scale(1.02);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
}

/* 准备按钮样式 */
.ready-btn {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
}

.ready-btn:hover {
  background: linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%);
  box-shadow: 0 8px 25px rgba(59, 130, 246, 0.5);
}

/* 取消准备按钮样式 */
.cancel-ready-btn {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.2);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
}

.cancel-ready-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.4);
  box-shadow: 0 8px 25px rgba(255, 255, 255, 0.2);
}

/* 开始游戏按钮样式 */
.start-game-btn {
  background: linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%);
  color: white;
  font-size: 1.2rem;
  height: 70px;
  min-width: 180px;
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.3);
}

.start-game-btn:hover:not(.disabled) {
  background: linear-gradient(135deg, #059669 0%, #047857 50%, #065f46 100%);
  box-shadow: 0 10px 30px rgba(16, 185, 129, 0.5);
}

/* 开始游戏按钮禁用状态 */
.start-game-btn.disabled {
  background: rgba(100, 100, 100, 0.3) !important;
  color: rgba(255, 255, 255, 0.4) !important;
  cursor: not-allowed !important;
  box-shadow: none !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
}

.start-game-btn.disabled:hover {
  transform: none !important;
  box-shadow: none !important;
}

.start-game-btn.disabled::before {
  display: none !important;
}

@media (max-width: 768px) {
  .room-header {
    flex-direction: column;
    text-align: center;
    gap: 20px;
  }
  
  .players-grid {
    grid-template-columns: 1fr;
  }
  
  .card {
    padding: 20px;
  }
  
  .room-id-value {
    font-size: 1.5rem;
  }
  
  .bottom-actions {
    margin: 0 -20px -20px -20px;
    padding: 15px 0;
  }
  
  .action-buttons {
    flex-direction: row;
    gap: 15px;
    padding: 0 20px;
    justify-content: center;
  }
  
  .player-actions,
  .host-actions {
    display: flex;
    gap: 10px;
  }
  
  .action-btn {
    height: 55px;
    font-size: 1rem;
    min-width: 140px;
  }
  
  .start-game-btn {
    height: 65px;
    min-width: 160px;
  }
  
  .header-content {
    padding: 0 15px;
  }
  
  .page-title {
    font-size: 16px;
  }
}

@media (max-width: 480px) {
  .action-buttons {
    gap: 15px;
  }
  
  .action-btn {
    height: 50px;
    font-size: 0.95rem;
    min-width: 120px;
  }
  
  .start-game-btn {
    height: 60px;
    min-width: 140px;
  }
}
</style>