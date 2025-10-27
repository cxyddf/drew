import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface Player {
  id: string
  name: string
  role: 'painter' | 'undercover'
  isReady: boolean
  isHost: boolean
}

export interface Room {
  id: string
  players: Player[]
  maxPlayers: number
  status: 'waiting' | 'playing' | 'finished'
  currentTheme?: string
}

export interface GameState {
  currentPlayerIndex: number
  drawingTime: number
  round: number
  votes: Record<string, number>
  gamePhase: 'waiting' | 'theme_reveal' | 'drawing' | 'voting' | 'finished'
  currentTheme?: string
  undercoverTheme?: string
  isDrawingEnabled: boolean
  canvasData: string // 共享画布数据
  lastDrawingPlayerId?: string // 最后绘画的玩家ID
}

export const useGameStore = defineStore('game', () => {
  // 房间状态
  const currentRoom = ref<Room | null>(null)
  const currentPlayer = ref<Player | null>(null)
  const gameState = ref<GameState | null>(null)
  
  // 画布状态
  const canvasData = ref<string>('')
  const isDrawing = ref(false)
  
  // 主题词库
  const themes = ref([
    '动物', '水果', '交通工具', '职业', '食物', 
    '运动', '乐器', '家电', '自然景观', '节日'
  ])
  
  // 配置选项
  const enableSinglePlayerMode = ref(true) // 单人模式开关，默认为开启
  
  // 计算属性
  const isHost = computed(() => currentPlayer.value?.isHost || false)
  const canStartGame = computed(() => {
    if (!currentRoom.value) return false
    const readyPlayers = currentRoom.value.players.filter(p => p.isReady)
    const totalPlayers = currentRoom.value.players.length
    
    // 单人模式：如果启用单人模式且房主已准备，允许立即开始游戏
    if (enableSinglePlayerMode.value && totalPlayers === 1 && readyPlayers.length === 1) {
      return true
    }
    
    // 多人模式：至少需要2个玩家且所有玩家都已准备才能开始游戏
    return totalPlayers >= 2 && readyPlayers.length === totalPlayers
  })
  
  // 动作
  const createRoom = (maxPlayers: number = 6) => {
    // 生成6位数的房间号（字母和数字组合）
    const generateRoomId = (): string => {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
      let result = ''
      for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length))
      }
      return result
    }
    
    const roomId = generateRoomId()
    currentRoom.value = {
      id: roomId,
      players: [],
      maxPlayers,
      status: 'waiting'
    }
    
    console.log('房间创建成功:', {
      roomId: roomId,
      maxPlayers: maxPlayers,
      players: currentRoom.value.players
    })
    
    return roomId
  }
  
  const joinRoom = (roomId: string, playerName: string) => {
    const playerId = Math.random().toString(36).substring(2, 10)
    const newPlayer: Player = {
      id: playerId,
      name: playerName,
      role: 'painter',
      isReady: false,
      isHost: currentRoom.value?.players.length === 0
    }
    
    if (!currentRoom.value) {
      // 如果房间不存在，先创建房间
      createRoom()
    }
    
    if (currentRoom.value) {
      // 确保玩家列表已初始化
      if (!currentRoom.value.players) {
        currentRoom.value.players = []
      }
      currentRoom.value.players.push(newPlayer)
    }
    currentPlayer.value = newPlayer
  }
  
  const startGame = () => {
    if (!currentRoom.value) return
    
    // 分配角色
    const players = [...currentRoom.value.players]
    
    // 单人测试模式：房主固定为卧底
    if (players.length === 1) {
      players[0].role = 'undercover'
    } else {
      // 多人模式：随机分配角色
      const undercoverIndex = Math.floor(Math.random() * players.length)
      players.forEach((player, index) => {
        player.role = index === undercoverIndex ? 'undercover' : 'painter'
      })
    }
    
    // 选择主题
    const randomTheme = themes.value[Math.floor(Math.random() * themes.value.length)]
    const undercoverTheme = getUndercoverTheme(randomTheme)
    
    currentRoom.value.currentTheme = randomTheme
    currentRoom.value.status = 'playing'
    
    // 初始化游戏状态
    gameState.value = {
      currentPlayerIndex: 0,
      drawingTime: 30,
      round: 1,
      votes: {},
      gamePhase: 'theme_reveal',
      currentTheme: randomTheme,
      undercoverTheme: undercoverTheme,
      isDrawingEnabled: false,
      canvasData: '', // 初始化共享画布数据
      lastDrawingPlayerId: undefined
    }
  }
  
  // 获取卧底主题（隐晦提示）
  const getUndercoverTheme = (normalTheme: string): string => {
    const themeHints: Record<string, string> = {
      '动物': '四条腿的生物',
      '水果': '甜美的自然馈赠',
      '交通工具': '载人移动的机器',
      '职业': '人们的工作身份',
      '食物': '可口的日常用品',
      '运动': '身体锻炼的活动',
      '乐器': '发出美妙声音的工具',
      '家电': '家庭中的电器',
      '自然景观': '大自然的美丽景色',
      '节日': '值得庆祝的日子'
    }
    return themeHints[normalTheme] || '神秘的主题'
  }
  
  const submitVote = (playerId: string) => {
    if (!gameState.value) return
    
    if (!gameState.value.votes[playerId]) {
      gameState.value.votes[playerId] = 0
    }
    gameState.value.votes[playerId]++
  }
  
  // 游戏阶段切换
  const nextGamePhase = () => {
    if (!gameState.value) return
    
    switch (gameState.value.gamePhase) {
      case 'theme_reveal':
        gameState.value.gamePhase = 'drawing'
        gameState.value.isDrawingEnabled = true
        break
      case 'drawing':
        gameState.value.gamePhase = 'voting'
        gameState.value.isDrawingEnabled = false
        break
      case 'voting':
        gameState.value.gamePhase = 'finished'
        break
    }
  }
  
  // 开始下一轮
  const nextRound = () => {
    if (!gameState.value || !currentRoom.value) return
    
    gameState.value.round++
    gameState.value.currentPlayerIndex = (gameState.value.currentPlayerIndex + 1) % currentRoom.value.players.length
    gameState.value.gamePhase = 'drawing'
    gameState.value.isDrawingEnabled = true
    gameState.value.drawingTime = 30
    
    // 发送权限切换通知
    const currentDrawingPlayer = currentRoom.value.players[gameState.value.currentPlayerIndex]
    gameState.value.lastDrawingPlayerId = currentDrawingPlayer.id
  }
  
  // 保存画布数据到共享状态
  const saveCanvasData = (dataUrl: string) => {
    if (!gameState.value) return
    
    gameState.value.canvasData = dataUrl
    
    // 记录最后绘画的玩家
    if (currentPlayer.value) {
      gameState.value.lastDrawingPlayerId = currentPlayer.value.id
    }
  }
  
  // 获取共享画布数据
  const getCanvasData = (): string => {
    return gameState.value?.canvasData || ''
  }
  
  // 检查当前玩家是否可以绘画（按顺序分配权限）
  const canCurrentPlayerDraw = () => {
    if (!gameState.value || !currentRoom.value || !currentPlayer.value) return false
    
    const currentDrawingPlayer = currentRoom.value.players[gameState.value.currentPlayerIndex]
    return gameState.value.isDrawingEnabled && 
           currentDrawingPlayer.id === currentPlayer.value.id &&
           gameState.value.gamePhase === 'drawing'
  }
  
  // 获取当前绘画玩家信息
  const getCurrentDrawingPlayer = () => {
    if (!gameState.value || !currentRoom.value) return null
    
    return currentRoom.value.players[gameState.value.currentPlayerIndex]
  }
  
  // 获取玩家列表顺序（用于权限分配）
  const getPlayerDrawingOrder = () => {
    if (!currentRoom.value) return []
    
    return currentRoom.value.players.map((player, index) => ({
      player,
      index,
      isCurrent: index === gameState.value?.currentPlayerIndex
    }))
  }
  
  const resetGame = () => {
    currentRoom.value = null
    currentPlayer.value = null
    gameState.value = null
    canvasData.value = ''
    isDrawing.value = false
  }
  
  // 单人模式控制方法
  const setSinglePlayerMode = (enabled: boolean) => {
    enableSinglePlayerMode.value = enabled
  }
  
  return {
    currentRoom,
    currentPlayer,
    gameState,
    canvasData,
    isDrawing,
    themes,
    isHost,
    canStartGame,
    enableSinglePlayerMode,
    createRoom,
    joinRoom,
    startGame,
    submitVote,
    resetGame,
    nextGamePhase,
    nextRound,
    canCurrentPlayerDraw,
    setSinglePlayerMode,
    saveCanvasData,
    getCanvasData,
    getCurrentDrawingPlayer,
    getPlayerDrawingOrder,
    getUndercoverTheme
  }
})