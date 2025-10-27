<template>
  <div class="game-container">
    <!-- 顶部导航栏 -->
    <div class="header">
      <div class="header-content">
        <div class="back-btn" @click="handleExitGame">
          <el-icon><ArrowLeft /></el-icon>
          <span>退出游戏</span>
        </div>
        <div class="game-title">画中谜·序笔疑云</div>
        <div class="game-info">
          <el-tag :type="gameState?.gamePhase === 'drawing' ? 'success' : 'warning'">
            {{ gameStatusText }}
          </el-tag>
        </div>
      </div>
    </div>
    
    <!-- 游戏主界面 -->
    <div class="game-main">
      <!-- 左侧信息面板 -->
      <div class="left-panel">
        <!-- 游戏状态 -->
        <div class="game-status-card">
          <h3>游戏状态</h3>
          <div class="status-info">
            <div class="status-item">
              <span class="label">当前轮次：</span>
              <span class="value">{{ gameState?.round || 1 }}</span>
            </div>
            <div class="status-item">
              <span class="label">剩余时间：</span>
              <span class="value time-display">{{ formatTime(drawingTime) }}</span>
            </div>
            <div class="status-item">
              <span class="label">当前主题：</span>
              <span class="value theme-display">{{ currentTheme || '等待分配' }}</span>
            </div>
          </div>
        </div>


        <!-- 身份信息 -->
        <div class="identity-card" v-if="currentPlayer">
          <h3>您的身份</h3>
          <div class="identity-info">
            <div class="identity-role" :class="currentPlayer.role">
              <div class="role-icon">
                <span v-if="currentPlayer.role === 'undercover'">🕵️</span>
                <span v-else>🎨</span>
              </div>
              <div class="role-text">
                <span class="role-name">
                  {{ currentPlayer.role === 'undercover' ? '卧底' : '画家' }}
                </span>
                <span class="role-description">
                  {{ currentPlayer.role === 'undercover' ? '隐藏身份，观察其他玩家' : '正常作画，寻找卧底' }}
                </span>
              </div>
            </div>
          </div>
          
          <!-- 调试信息 -->
          <div class="debug-info" v-if="currentRoom?.players.length === 1">
            <div class="debug-item">
              <span class="debug-label">测试模式：</span>
              <span class="debug-value">单人模式（房主=卧底）</span>
            </div>
            <div class="debug-item">
              <span class="debug-label">当前主题：</span>
              <span class="debug-value">{{ gameState?.currentTheme || '未设置' }}</span>
            </div>
            <div class="debug-item">
              <span class="debug-label">卧底提示：</span>
              <span class="debug-value">{{ gameState?.undercoverTheme || '未设置' }}</span>
            </div>
          </div>
        </div>

        <!-- 玩家列表 -->
        <div class="players-card">
          <h3>玩家列表</h3>
          <div class="players-list">
            <div 
              v-for="player in currentRoom?.players" 
              :key="player.id"
              class="player-item"
              :class="{ 
                'current-player': player.id === currentPlayer?.id,
                'drawing': isCurrentPlayerDrawing(player),
                'undercover': player.role === 'undercover' && player.id === currentPlayer?.id,
                'current-drawing': isCurrentDrawingPlayer(player)
              }"
            >
              <div class="player-avatar">
                {{ player.name.charAt(0).toUpperCase() }}
              </div>
              <div class="player-info">
                <span class="player-name">{{ player.name }}</span>
                <div class="player-tags">
                  <!-- 只显示房主标签（对所有人可见） -->
                  <el-tag v-if="player.isHost" size="small" type="info">房主</el-tag>
                  
                  <!-- 只对自己显示身份信息 -->
                  <template v-if="player.id === currentPlayer?.id">
                    <el-tag v-if="player.role === 'undercover'" size="small" type="danger">卧底</el-tag>
                    <el-tag v-else size="small" type="success">画家</el-tag>
                  </template>
                  
                  <!-- 作画状态对所有人可见 -->
                  <el-tag v-if="isCurrentPlayerDrawing(player)" size="small" type="success">作画中</el-tag>
                  
                  <!-- 对其他玩家显示未知状态 -->
                  <template v-else-if="player.id !== currentPlayer?.id">
                    <el-tag size="small" type="warning">身份未知</el-tag>
                  </template>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 游戏控制 -->
        <div class="game-controls">
          <h3>游戏控制</h3>
          <div class="control-buttons">
            <el-button 
              v-if="!gameState || gameState.gamePhase === 'waiting'"
              type="primary" 
              @click="startGame"
              :disabled="!canStart"
            >
              开始游戏
            </el-button>
            
            <el-button 
              v-if="gameState?.gamePhase === 'drawing' && canDraw"
              type="success" 
              @click="finishDrawing"
            >
              完成绘画
            </el-button>
            
            <el-button 
              v-if="gameState?.gamePhase === 'drawing' && !canDraw"
              type="warning" 
              @click="skipTurn"
            >
              跳过回合
            </el-button>
            
            <el-button 
              v-if="gameState?.gamePhase === 'drawing' || gameState?.gamePhase === 'voting'"
              type="danger"
              @click="endGame"
            >
              结束游戏
            </el-button>
          </div>
        </div>
      </div>

      <!-- 中央绘画区域 -->
      <div class="center-panel">
        <div class="drawing-area">
          <div class="drawing-header">
            <h2>绘画区域 <span class="current-operator">{{ getCurrentOperatorText() }}</span></h2>
          </div>
          
          <!-- 画布容器 -->
          <div class="canvas-container">
            <canvas 
              ref="drawingCanvas"
              @mousedown="startDrawing"
              @mousemove="draw"
              @mouseup="stopDrawing"
              @mouseleave="stopDrawing"
              @touchstart="handleTouchStart"
              @touchmove="handleTouchMove"
              @touchend="handleTouchEnd"
              class="drawing-canvas"
              :class="{ 'read-only': !canDraw, 'eraser-active': isEraserActive }"
            ></canvas>
        </div>
      </div>

          <!-- 绘画工具 -->
          <div class="drawing-tools">
            <!-- 主按钮组 -->
            <div class="tool-group">
              <el-button @click="handleBrushClick" size="small" :type="!isEraserActive ? 'primary' : 'default'">
                <i class="el-icon-edit"></i> 画笔
              </el-button>
              <el-button @click="clearCanvas" size="small">清空画布</el-button>
              <el-button @click="undoLastStroke" size="small">撤销</el-button>
              <el-button @click="handleEraserClick" size="small" :type="isEraserActive ? 'primary' : 'default'">
                <i class="el-icon-eraser"></i> 橡皮擦
              </el-button>
            </div>

            <!-- 画笔设置（动态显示） -->
            <div class="tool-group" v-show="showBrushSettings">
              <label for="brush-size">画笔大小：</label>
              <input 
                id="brush-size"
                type="range" 
                v-model="brushSize" 
                min="1" 
                max="20" 
                class="brush-size-slider"
              />
              <span>{{ brushSize }}px</span>
            </div>

            <div class="tool-group" v-show="showBrushSettings">
              <label for="brush-color">画笔颜色：</label>
              <input 
                id="brush-color"
                type="color" 
                v-model="brushColor" 
                class="color-picker"
              />
            </div>

            <!-- 橡皮擦设置（动态显示） -->
            <div class="tool-group" v-show="showEraserSettings">
              <label for="eraser-size">橡皮擦大小：</label>
              <input 
                id="eraser-size"
                type="range" 
                v-model="eraserSize" 
                min="5" 
                max="50" 
                class="eraser-size-slider"
              />
              <span>{{ eraserSize }}px</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧聊天和投票区域 -->
      <div class="right-panel">
        <!-- 聊天区域 -->
        <div class="chat-card">
          <h3>游戏聊天</h3>
          <div class="chat-messages" ref="chatMessages">
            <div 
              v-for="message in chatMessages" 
              :key="message.id"
              class="chat-message"
              :class="{ 'system-message': message.type === 'system' }"
            >
              <span class="message-sender">{{ message.sender }}：</span>
              <span class="message-content">{{ message.content }}</span>
            </div>
          </div>
          <div class="chat-input">
            <el-input 
              v-model="newMessage" 
              placeholder="输入消息..."
              @keyup.enter="sendMessage"
            />
            <el-button @click="sendMessage" type="primary" size="small">发送</el-button>
          </div>
        </div>

        <!-- 投票区域 -->
        <div class="voting-card" v-if="gameStatus === 'voting'">
          <h3>投票环节</h3>
          <div class="voting-info">
            <p>请投票选出您认为的卧底玩家</p>
          </div>
          <div class="voting-options">
            <el-button 
              v-for="player in votingPlayers" 
              :key="player.id"
              @click="voteForPlayer(player.id)"
              :class="{ 'voted': votedPlayer === player.id }"
              class="voting-button"
            >
              {{ player.name }}
            </el-button>
          </div>
        </div>

        <!-- 游戏结果 -->
        <div class="result-card" v-if="gameStatus === 'finished'">
          <h3>游戏结果</h3>
          <div class="game-result">
            <div class="result-item">
              <span class="label">游戏结果：</span>
              <span class="value">{{ gameResult }}</span>
            </div>
            <div class="result-item">
              <span class="label">卧底玩家：</span>
              <span class="value">{{ undercoverPlayer?.name }}</span>
            </div>
            <div class="result-item">
              <span class="label">游戏主题：</span>
              <span class="value">{{ currentTheme }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 主题提示弹窗 -->
    <el-dialog
      v-model="showThemeDialog"
      title="游戏主题"
      width="400px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :show-close="false"
      center
    >
      <div class="theme-dialog-content">
        <div class="theme-icon">
          <span v-if="isUndercoverTheme">🕵️</span>
          <span v-else>🎨</span>
        </div>
        <div class="theme-text">
          {{ themeDialogContent }}
        </div>
        <div class="theme-hint" v-if="isUndercoverTheme">
          <small>请根据提示进行绘画，不要暴露身份</small>
        </div>
        <div class="theme-hint" v-else>
          <small>请根据主题进行绘画</small>
        </div>
      </div>
      <template #footer>
        <el-button type="primary" @click="confirmTheme" size="large">
          开始绘画
        </el-button>
      </template>
    </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { gameNotifications } from '@/utils/notification'
import { ArrowLeft } from '@element-plus/icons-vue'
import { useGameStore } from '@/stores/game'

const router = useRouter()
const gameStore = useGameStore()

// 游戏状态
const gameStatus = ref<'waiting' | 'playing' | 'voting' | 'finished'>('waiting')
const drawingTime = ref(30)
const isDrawing = ref(false)

// 主题提示弹窗
const showThemeDialog = ref(false)
const themeDialogContent = ref('')
const isUndercoverTheme = ref(false)
const brushSize = ref(5)
const brushColor = ref('#000000')
const newMessage = ref('')
const chatMessages = ref<Array<{
  id: number
  sender: string
  content: string
  type: string
}>>([])
const votedPlayer = ref('')
const gameResult = ref('')

// 画布相关
const drawingCanvas = ref<HTMLCanvasElement>()
const isDrawingActive = ref(false)
const lastX = ref(0)
const lastY = ref(0)
const canvasHistory = ref<ImageData[]>([]) // 用于撤销功能

// 橡皮擦相关
const showBrushSettings = ref(false);
const showEraserSettings = ref(false);
const isEraserActive = ref(false);
const eraserSize = ref(15);

// 切换画笔设置显示
const handleBrushClick = () => {
  isEraserActive.value = false;
  showEraserSettings.value = false;
  showBrushSettings.value = !showBrushSettings.value;
};

// 切换橡皮擦设置显示
const toggleEraserSettings = () => {
  showEraserSettings.value = !showEraserSettings.value;
  if (showEraserSettings.value) {
    showBrushSettings.value = false; // 关闭画笔设置
  }
};

// 计算属性
const currentRoom = computed(() => gameStore.currentRoom)
const currentPlayer = computed(() => gameStore.currentPlayer)
const gameState = computed(() => gameStore.gameState)
const currentTheme = computed(() => gameState.value?.currentTheme)
const canStart = computed(() => gameStore.canStartGame)
const canDraw = computed(() => gameStore.canCurrentPlayerDraw())

const gameStatusText = computed(() => {
  if (!gameState.value) return '等待开始'
  
  switch (gameState.value.gamePhase) {
    case 'waiting': return '等待开始'
    case 'theme_reveal': return '主题揭示中'
    case 'drawing': return '绘画中'
    case 'voting': return '投票中'
    case 'finished': return '已结束'
    default: return '未知'
  }
})

const currentDrawingPlayer = computed(() => {
  if (!currentRoom.value || !gameState.value) return null
  const currentIndex = gameState.value.currentPlayerIndex
  return currentRoom.value.players[currentIndex]
})

const votingPlayers = computed(() => {
  return currentRoom.value?.players.filter(p => p.role !== 'undercover') || []
})

const undercoverPlayer = computed(() => {
  return currentRoom.value?.players.find(p => p.role === 'undercover')
})

// 游戏逻辑
const startGame = () => {
  if (gameStore.canStartGame) {
    gameStore.startGame()
    gameStatus.value = 'playing'
    
    // 显示主题提示
    showThemeDialog.value = true
    if (currentPlayer.value?.role === 'undercover') {
      themeDialogContent.value = `你的提示是：${gameState.value?.undercoverTheme}`
      isUndercoverTheme.value = true
    } else {
      themeDialogContent.value = `本轮主题是：${gameState.value?.currentTheme}`
      isUndercoverTheme.value = false
    }
    
    gameNotifications.gameStarted()
  }
}

// 确认主题提示
const confirmTheme = () => {
  showThemeDialog.value = false
  gameStore.nextGamePhase()
  startDrawingTimer()
}

const finishDrawing = () => {
  isDrawing.value = false
  gameStore.nextGamePhase()
  gameNotifications.drawingFinished()
}

const skipTurn = () => {
  if (gameState.value) {
    gameState.value.currentPlayerIndex = (gameState.value.currentPlayerIndex + 1) % currentRoom.value!.players.length
  }
  gameNotifications.turnSkipped()
}

const endGame = () => {
  gameStatus.value = 'finished'
  gameResult.value = '游戏已结束'
  gameNotifications.gameEnded()
}

const voteForPlayer = (playerId: string) => {
  votedPlayer.value = playerId
  gameStore.submitVote(playerId)
  gameNotifications.voteSubmitted()
}

// 绘画功能 - 优化性能
const startDrawing = (e: MouseEvent) => {
  if (!canDraw.value || !drawingCanvas.value) return
  
  try {
    isDrawingActive.value = true
    const canvas = drawingCanvas.value
    const ctx = canvas.getContext('2d')
    
    if (!ctx) {
      console.error('无法获取画布上下文')
      return
    }
    
    const rect = canvas.getBoundingClientRect()
    lastX.value = e.clientX - rect.left
    lastY.value = e.clientY - rect.top
    
    // 保存当前状态（开始绘制前）
    saveCanvasState()
    
    // 开始新的路径 - 优化性能：使用更高效的路径管理
    ctx.beginPath()
    ctx.moveTo(lastX.value, lastY.value)
    
    // 初始化绘制路径点数组，用于支持任意长度连续绘制
    currentStrokePoints.value = [{ x: lastX.value, y: lastY.value }]
    
    console.log(isEraserActive.value ? '开始擦除' : '开始绘制', { x: lastX.value, y: lastY.value })
  } catch (error) {
    console.error('开始绘制失败:', error)
  }
}

// 保存画布数据到共享状态
const saveCanvasToSharedState = () => {
  if (!drawingCanvas.value) return
  
  try {
    const dataUrl = drawingCanvas.value.toDataURL('image/png')
    gameStore.saveCanvasData(dataUrl)
  } catch (error) {
    console.error('保存画布数据失败:', error)
  }
}

// 绘制路径点数组，用于支持任意长度连续绘制
const currentStrokePoints = ref<Array<{x: number, y: number}>>([])

// 共享状态保存节流控制
let lastSaveTime = 0
const SAVE_THROTTLE_INTERVAL = 200 // 200ms节流间隔

const draw = (e: MouseEvent) => {
  if (!isDrawingActive.value || !canDraw.value || !drawingCanvas.value) return
  
  try {
    const canvas = drawingCanvas.value
    const ctx = canvas.getContext('2d')
    
    if (!ctx) {
      console.error('无法获取画布上下文')
      return
    }
    
    const rect = canvas.getBoundingClientRect()
    const currentX = e.clientX - rect.left
    const currentY = e.clientY - rect.top
    
    // 添加当前点到路径数组
    currentStrokePoints.value.push({ x: currentX, y: currentY })
    
    // 使用 requestAnimationFrame 优化性能
    requestAnimationFrame(() => {
      try {
        if (isEraserActive.value) {
          // 橡皮擦模式：使用白色覆盖（模拟擦除）
          ctx.save();
          ctx.beginPath();
          ctx.arc(currentX, currentY, eraserSize.value / 2, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          ctx.restore();
        } else {
          // 正常绘制模式
          ctx.lineTo(currentX, currentY)
          ctx.strokeStyle = brushColor.value
          ctx.lineWidth = brushSize.value
          ctx.lineCap = 'round'
          ctx.lineJoin = 'round'
          ctx.stroke()
        }
        
        // 节流控制共享状态保存
        const now = Date.now()
        if (now - lastSaveTime > SAVE_THROTTLE_INTERVAL) {
          saveCanvasToSharedState()
          lastSaveTime = now
        }
      } catch (error) {
        console.error('绘制线条失败:', error)
      }
    })
  
    lastX.value = currentX
    lastY.value = currentY
  } catch (error) {
    console.error('绘制过程失败:', error)
  }
}

const stopDrawing = () => {
  isDrawingActive.value = false
  
  // 绘制结束时保存完整状态
  saveCanvasToSharedState()
  
  // 清空当前绘制路径点数组
  currentStrokePoints.value = []
}

// 触摸设备支持
const handleTouchStart = (e: TouchEvent) => {
  e.preventDefault()
  if (!canDraw.value || !drawingCanvas.value) return
  
  try {
    isDrawingActive.value = true
    const canvas = drawingCanvas.value
    const ctx = canvas.getContext('2d')
    
    if (!ctx) {
      console.error('无法获取画布上下文')
      return
    }
    
    const rect = canvas.getBoundingClientRect()
  const touch = e.touches[0]
    lastX.value = touch.clientX - rect.left
    lastY.value = touch.clientY - rect.top
    
    // 保存当前状态
    saveCanvasState()
    
    ctx.beginPath()
    ctx.moveTo(lastX.value, lastY.value)
    
    console.log('触摸开始绘制', { x: lastX.value, y: lastY.value })
  } catch (error) {
    console.error('触摸开始绘制失败:', error)
  }
}

const handleTouchMove = (e: TouchEvent) => {
  e.preventDefault()
  if (!isDrawingActive.value || !canDraw.value || !drawingCanvas.value) return
  
  try {
    const canvas = drawingCanvas.value
    const ctx = canvas.getContext('2d')
    
    if (!ctx) {
      console.error('无法获取画布上下文')
      return
    }
    
    const rect = canvas.getBoundingClientRect()
    const touch = e.touches[0]
    
    const currentX = touch.clientX - rect.left
    const currentY = touch.clientY - rect.top
    
    // 添加当前点到路径数组
    currentStrokePoints.value.push({ x: currentX, y: currentY })
    
    requestAnimationFrame(() => {
      try {
        if (isEraserActive.value) {
          // 橡皮擦模式：使用白色覆盖（模拟擦除）
          ctx.save();
          ctx.beginPath();
          ctx.arc(currentX, currentY, eraserSize.value / 2, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          ctx.restore();
        } else {
          // 正常绘制模式
          ctx.lineTo(currentX, currentY)
          ctx.strokeStyle = brushColor.value
          ctx.lineWidth = brushSize.value
          ctx.lineCap = 'round'
          ctx.lineJoin = 'round'
          ctx.stroke()
        }
        
        // 节流控制共享状态保存
        const now = Date.now()
        if (now - lastSaveTime > SAVE_THROTTLE_INTERVAL) {
          saveCanvasToSharedState()
          lastSaveTime = now
        }
      } catch (error) {
        console.error('触摸绘制线条失败:', error)
      }
    })
    
    lastX.value = currentX
    lastY.value = currentY
  } catch (error) {
    console.error('触摸绘制过程失败:', error)
  }
}

const handleTouchEnd = (e: TouchEvent) => {
  e.preventDefault()
  isDrawingActive.value = false
  
  // 绘制结束时保存完整状态
  saveCanvasToSharedState()
  
  // 清空当前绘制路径点数组
  currentStrokePoints.value = []
}

// 保存画布状态
const saveCanvasState = () => {
  if (!drawingCanvas.value) return
  
  const canvas = drawingCanvas.value
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  
  try {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    canvasHistory.value.push(imageData)
    
    // 限制历史记录数量，避免内存溢出
    if (canvasHistory.value.length > 20) {
      canvasHistory.value.shift()
    }
  } catch (error) {
    console.error('保存画布状态失败:', error)
  }
}

const clearCanvas = () => {
  if (!drawingCanvas.value) return
  
  const canvas = drawingCanvas.value
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  
  try {
    // 保存当前状态
    saveCanvasState()
    
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    
    // 重新设置背景
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    
    // 保存到共享状态
    saveCanvasToSharedState()
    
    ElMessage.success('画布已清空')
  } catch (error) {
    console.error('清空画布失败:', error)
    ElMessage.error('清空画布失败')
  }
}

const undoLastStroke = () => {
  if (!drawingCanvas.value) return
  
  const canvas = drawingCanvas.value
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  
  try {
    if (canvasHistory.value.length > 1) {
      // 移除当前状态
      canvasHistory.value.pop()
      
      // 恢复到上一个状态
      const previousState = canvasHistory.value[canvasHistory.value.length - 1]
      ctx.putImageData(previousState, 0, 0)
      
      ElMessage.success('已撤销')
    } else {
      ElMessage.info('没有可撤销的操作')
    }
  } catch (error) {
    console.error('撤销操作失败:', error)
    ElMessage.error('撤销操作失败')
  }
}

// 橡皮擦功能
const handleEraserClick = () => {
  isEraserActive.value = !isEraserActive.value;
  showEraserSettings.value = isEraserActive.value;
  if (isEraserActive.value) {
    showBrushSettings.value = false;
    ElMessage.success('橡皮擦已启用');
  } else {
    ElMessage.info('橡皮擦已关闭');
  }
};

// 获取当前操作者文本
const getCurrentOperatorText = () => {
  if (!gameState.value || !currentRoom.value) return ''
  
  if (gameState.value.gamePhase === 'theme_reveal') {
    return '主题揭示中'
  }
  
  if (gameState.value.gamePhase === 'voting') {
    return '投票阶段'
  }
  
  if (gameState.value.gamePhase === 'finished') {
    return '游戏结束'
  }
  
  if (canDraw.value) {
    return '您正在绘画'
  }
  
  const currentDrawingPlayer = gameStore.getCurrentDrawingPlayer()
  if (currentDrawingPlayer) {
    return `${currentDrawingPlayer.name} 正在绘画`
  }
  
  return '等待分配'
}

// 聊天功能
const sendMessage = () => {
  if (!newMessage.value.trim()) return
  
  const message = {
    id: Date.now(),
    sender: currentPlayer.value?.name || '玩家',
    content: newMessage.value,
    type: 'player'
  }
  
  if (chatMessages.value && Array.isArray(chatMessages.value)) {
    chatMessages.value.push(message)
  }
  newMessage.value = ''
  
  // 滚动到底部
  nextTick(() => {
    const chatContainer = document.querySelector('.chat-messages')
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight
    }
  })
}

// 工具函数
const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

const isCurrentPlayerDrawing = (player: any) => {
  return gameState.value && 
         gameState.value.currentPlayerIndex === currentRoom.value?.players.indexOf(player) &&
         canDraw.value
}

const isCurrentDrawingPlayer = (player: any) => {
  return gameState.value && 
         gameState.value.currentPlayerIndex === currentRoom.value?.players.indexOf(player)
}

const startDrawingTimer = () => {
  const timer = setInterval(() => {
    if (drawingTime.value > 0) {
      drawingTime.value--
  } else {
      clearInterval(timer)
      if (isDrawing.value) {
        finishDrawing()
      }
    }
  }, 1000)
}

const handleExitGame = () => {
  gameStore.resetGame()
  router.push('/')
}

// 画布状态检查函数（用于调试）
const checkCanvasStatus = () => {
  if (!drawingCanvas.value) {
    console.warn('画布元素不存在')
    return false
  }
  
  const canvas = drawingCanvas.value
  const ctx = canvas.getContext('2d')
  
  if (!ctx) {
    console.warn('画布上下文不存在')
    return false
  }
  
  console.log('画布状态检查:', {
    canvasExists: !!canvas,
    contextExists: !!ctx,
    canvasSize: { width: canvas.width, height: canvas.height },
    brushSettings: { size: brushSize.value, color: brushColor.value },
    isDrawing: isDrawing.value,
    isDrawingActive: isDrawingActive.value,
    historyLength: canvasHistory.value.length
  })
  
  return true
}

// 生命周期
onMounted(() => {
  try {
    // 确保玩家列表正确初始化
    if (!currentRoom.value || !currentRoom.value.players || currentRoom.value.players.length === 0) {
      console.warn('房间或玩家列表未正确初始化，尝试重新创建房间')
      
      // 如果是单人模式，自动创建房间并加入玩家
      const roomId = gameStore.createRoom()
      gameStore.joinRoom(roomId, '玩家')
      
      // 设置玩家为准备状态
      if (currentPlayer.value) {
        currentPlayer.value.isReady = true
      }
    }
    
    // 自动设置玩家为准备状态（单人模式优化）
    if (currentRoom.value && currentPlayer.value) {
      // 单人模式：自动准备并开始游戏
      if (currentRoom.value.players.length === 1 && currentPlayer.value.isHost) {
        currentPlayer.value.isReady = true
        
        // 自动开始游戏
        setTimeout(() => {
          if (gameStore.canStartGame) {
            startGame()
          }
        }, 500)
      }
    }
    
    // 初始化画布 - 优化性能
  nextTick(() => {
      initializeCanvas()
      
      // 加载共享画布数据
      loadSharedCanvasData()
      
      // 开始监听权限切换
      watchPermissionChange()
      
      // 添加窗口大小变化监听
      window.addEventListener('resize', handleResize)
    })
    
    // 添加系统消息
    if (chatMessages.value && Array.isArray(chatMessages.value)) {
      chatMessages.value.push({
        id: Date.now(),
        sender: '系统',
        content: '欢迎来到画中谜游戏！',
        type: 'system'
      })
    }
  } catch (error) {
    console.error('onMounted 钩子执行失败:', error)
  }
})

// 窗口大小变化监听器
const handleResize = () => {
  // 重新初始化画布以适应新尺寸
  initializeCanvas()
}

// 组件卸载时清理监听器
onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})

// 画布初始化函数 - 优化性能
const initializeCanvas = () => {
  if (!drawingCanvas.value) {
    console.error('画布元素未找到')
    return
  }
  
  const canvas = drawingCanvas.value
  const ctx = canvas.getContext('2d', { 
    alpha: false, // 禁用透明度以提高性能
    willReadFrequently: true // 优化频繁读取操作
  })
  
  if (!ctx) {
    console.error('无法获取画布上下文')
    return
  }
  
  try {
    // 获取画布容器的实际尺寸
    const container = canvas.parentElement
    if (!container) {
      console.error('画布容器未找到')
      return
    }
    
    // 获取容器实际尺寸（减去内边距和边框）
    const containerStyle = window.getComputedStyle(container)
    const containerWidth = container.clientWidth - 
      parseFloat(containerStyle.paddingLeft) - 
      parseFloat(containerStyle.paddingRight)
    const containerHeight = container.clientHeight - 
      parseFloat(containerStyle.paddingTop) - 
      parseFloat(containerStyle.paddingBottom)
    
    // 设置画布尺寸 - 确保与容器尺寸完全匹配
    const devicePixelRatio = window.devicePixelRatio || 1
    canvas.width = containerWidth * devicePixelRatio
    canvas.height = containerHeight * devicePixelRatio
    
    // 设置CSS尺寸保持显示大小
    canvas.style.width = `${containerWidth}px`
    canvas.style.height = `${containerHeight}px`
    
    // 缩放画布上下文以匹配设备像素比
    ctx.scale(devicePixelRatio, devicePixelRatio)
    
    console.log('画布尺寸设置完成:', {
      containerWidth,
      containerHeight,
      canvasWidth: canvas.width,
      canvasHeight: canvas.height,
      cssWidth: canvas.style.width,
      cssHeight: canvas.style.height,
      devicePixelRatio
    })
    
    // 设置画布样式
    ctx.strokeStyle = brushColor.value
    ctx.lineWidth = brushSize.value
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    
    // 设置画布背景
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, containerWidth, containerHeight)
    
    // 启用图像平滑
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    
    // 优化绘制性能：禁用不必要的特性
    ctx.globalCompositeOperation = 'source-over'
    
    // 保存初始状态到历史记录
    saveCanvasState()
    
    console.log('画布初始化成功', {
      width: canvas.width,
      height: canvas.height,
      devicePixelRatio: devicePixelRatio,
      brushSize: brushSize.value,
      brushColor: brushColor.value
    })
    
    // 初始化完成后检查状态
    setTimeout(() => {
      checkCanvasStatus()
    }, 100)
  } catch (error) {
    console.error('画布初始化失败:', error)
  }
}

// 加载共享画布数据
const loadSharedCanvasData = () => {
  if (!drawingCanvas.value) return
  
  const sharedData = gameStore.getCanvasData()
  if (!sharedData) return
  
  const canvas = drawingCanvas.value
  const ctx = canvas.getContext('2d')
  
  if (!ctx) return
  
  try {
    const img = new Image()
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0)
    }
    img.src = sharedData
  } catch (error) {
    console.error('加载共享画布数据失败:', error)
  }
}

// 监听权限切换
const watchPermissionChange = () => {
  // 监听游戏状态变化
  watch(() => gameStore.gameState, (newState, oldState) => {
    if (!newState || !oldState) return
    
    // 检查绘画权限是否发生变化
    if (newState.currentPlayerIndex !== oldState.currentPlayerIndex) {
      const currentDrawingPlayer = gameStore.getCurrentDrawingPlayer()
      
      if (currentDrawingPlayer) {
        // 显示权限切换提示
        if (currentDrawingPlayer.id === currentPlayer.value?.id) {
          ElMessage.success(`轮到您绘画了！`)
        } else {
          ElMessage.info(`轮到 ${currentDrawingPlayer.name} 绘画`)
        }
      }
      
      // 加载最新的共享画布数据
      loadSharedCanvasData()
    }
    
    // 检查画布数据是否更新
    if (newState.canvasData !== oldState.canvasData && newState.canvasData) {
      loadSharedCanvasData()
    }
  }, { deep: true })
}

onUnmounted(() => {
  // 清理定时器
})
</script>

<style scoped>
.game-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 50%, #0f0f0f 100%);
  color: #ffffff;
}

.header {
  background: rgba(15, 15, 15, 0.95);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  -webkit-backdrop-filter: blur(20px);
  backdrop-filter: blur(20px);
  position: sticky;
  top: 0;
  z-index: 1000;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.header-content {
  max-width: 1400px;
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

.game-title {
  font-size: 18px;
  font-weight: 600;
  color: #ffffff;
}

.game-info {
  display: flex;
  align-items: center;
}

.game-main {
  display: grid;
  grid-template-columns: 300px 1fr 300px;
  gap: 20px;
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
  min-height: calc(100vh - 64px);
}

.left-panel,
.right-panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.center-panel {
  display: flex;
  flex-direction: column;
}

/* 卡片样式 */
.game-status-card,
.identity-card,
.players-card,
.game-controls,
.chat-card,
.voting-card,
.result-card {
  background: rgba(20, 20, 20, 0.9);
  border-radius: 16px;
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.game-status-card h3,
.identity-card h3,
.players-card h3,
.game-controls h3,
.chat-card h3,
.voting-card h3,
.result-card h3 {
  color: #ffffff;
  margin-bottom: 15px;
  font-size: 16px;
  font-weight: 600;
}

/* 身份卡片样式 */
.identity-info {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.identity-role {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.identity-role.undercover {
  background: rgba(245, 108, 108, 0.1);
  border-color: rgba(245, 108, 108, 0.3);
}

.identity-role.painter {
  background: rgba(103, 194, 58, 0.1);
  border-color: rgba(103, 194, 58, 0.3);
}

.role-icon {
  font-size: 24px;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
}

.role-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.role-name {
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
}

.role-description {
  font-size: 14px;
  color: #cccccc;
  line-height: 1.4;
}

/* 调试信息样式 */
.debug-info {
  margin-top: 15px;
  padding: 12px;
  background: rgba(255, 193, 7, 0.1);
  border: 1px solid rgba(255, 193, 7, 0.3);
  border-radius: 8px;
}

.debug-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 12px;
}

.debug-item:last-child {
  margin-bottom: 0;
}

.debug-label {
  color: #ffc107;
  font-weight: 600;
}

.debug-value {
  color: #ffffff;
  font-weight: 500;
}

/* 状态信息 */
.status-info {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.status-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.label {
  color: #cccccc;
  font-size: 14px;
}

.value {
  color: #ffffff;
  font-weight: 600;
}

.time-display {
  color: #f56c6c;
  font-family: 'Courier New', monospace;
}

.theme-display {
  color: #67c23a;
}

/* 玩家列表 */
.players-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.player-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.05);
  transition: all 0.3s ease;
}

.player-item.current-player {
  background: rgba(64, 158, 255, 0.1);
  border: 1px solid rgba(64, 158, 255, 0.3);
}

.player-item.drawing {
  background: rgba(103, 194, 58, 0.1);
  border: 1px solid rgba(103, 194, 58, 0.3);
}

.player-item.undercover {
  background: rgba(245, 108, 108, 0.1);
  border: 1px solid rgba(245, 108, 108, 0.3);
}

.player-item.current-drawing {
  background: rgba(255, 193, 7, 0.2);
  border: 2px solid rgba(255, 193, 7, 0.6);
  box-shadow: 0 0 20px rgba(255, 193, 7, 0.3);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 20px rgba(255, 193, 7, 0.3);
  }
  50% {
    box-shadow: 0 0 30px rgba(255, 193, 7, 0.6);
  }
  100% {
    box-shadow: 0 0 20px rgba(255, 193, 7, 0.3);
  }
}

.player-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(45deg, #4CAF50, #2196F3);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 16px;
}

.player-info {
  flex: 1;
}

.player-name {
  display: block;
  color: #ffffff;
  font-weight: 600;
  margin-bottom: 4px;
}

.player-tags {
  display: flex;
  gap: 4px;
}

/* 游戏控制 */
.control-buttons {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* 绘画区域 */
.drawing-area {
  background: rgba(20, 20, 20, 0.9);
  border-radius: 16px;
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  flex: 1;
  display: flex;
  flex-direction: column;
}

.drawing-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.drawing-header h2 {
  color: #ffffff;
  margin: 0;
  font-size: 20px;
}

.drawing-info {
  color: #cccccc;
  font-size: 14px;
}

.canvas-container {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #ffffff;
  border-radius: 12px;
  margin-bottom: 20px;
  overflow: hidden;
  position: relative;
  min-height: 400px; /* 确保最小高度 */
  width: 100%;
  height: 100%;
  box-sizing: border-box;
}

.drawing-canvas {
  cursor: crosshair;
  border-radius: 8px;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  transition: all 0.3s ease;
  width: 100% !important;
  height: 100% !important;
  max-width: 100%;
  max-height: 100%;
  display: block;
}

.drawing-canvas {
  cursor: crosshair;
  border-radius: 8px;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  transition: all 0.3s ease;
}

.drawing-canvas.eraser-active {
  cursor: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke="%23000" stroke-width="2"/></svg>') 12 12, auto;
}

.drawing-canvas.read-only {
  cursor: default;
  opacity: 0.95;
}

.current-operator {
  font-size: 16px;
  font-weight: normal;
  color: #67c23a;
  margin-left: 10px;
  background: rgba(103, 194, 58, 0.1);
  padding: 4px 8px;
  border-radius: 4px;
  border: 1px solid rgba(103, 194, 58, 0.3);
}

.drawing-tools {
  display: flex;
  gap: 20px;
  align-items: center;
  flex-wrap: wrap;
}

.tool-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.tool-group label {
  color: #cccccc;
  font-size: 14px;
  white-space: nowrap;
}

.brush-size-slider {
  width: 100px;
}

.eraser-size-slider {
  width: 100px;
}

.color-picker {
  width: 40px;
  height: 30px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

/* 聊天区域 */
.chat-messages {
  height: 200px;
  overflow-y: auto;
  margin-bottom: 15px;
  padding: 10px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
}

.chat-message {
  margin-bottom: 8px;
  font-size: 14px;
}

.chat-message.system-message {
  color: #67c23a;
  font-style: italic;
}

.message-sender {
  color: #409eff;
  font-weight: 600;
}

.message-content {
  color: #ffffff;
}

.chat-input {
  display: flex;
  gap: 10px;
}

/* 投票区域 */
.voting-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.voting-button {
  width: 100%;
  justify-content: flex-start;
}

.voting-button.voted {
  background: #67c23a;
  border-color: #67c23a;
}

/* 游戏结果 */
.game-result {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.result-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .game-main {
    grid-template-columns: 250px 1fr 250px;
  }
}

@media (max-width: 768px) {
  .game-main {
    grid-template-columns: 1fr;
    gap: 15px;
  }
  
  .left-panel,
  .right-panel {
    order: 2;
  }
  
  .center-panel {
    order: 1;
  }
  
  .drawing-tools {
    flex-direction: column;
    align-items: flex-start;
  }
}

/* 主题弹窗样式 */
.theme-dialog-content {
    text-align: center;
  padding: 20px 0;
}

.theme-icon {
  font-size: 48px;
  margin-bottom: 20px;
}

.theme-text {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin-bottom: 15px;
  line-height: 1.5;
}

.theme-hint {
  color: #666;
  font-size: 14px;
  margin-top: 10px;
}
</style>