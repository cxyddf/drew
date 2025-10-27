import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useGameStore } from '../game'

describe('Game Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should create a room with correct properties', () => {
    const gameStore = useGameStore()
    const roomId = gameStore.createRoom(6)
    
    expect(roomId).toBeDefined()
    expect(gameStore.currentRoom).toBeDefined()
    expect(gameStore.currentRoom?.id).toBe(roomId)
    expect(gameStore.currentRoom?.maxPlayers).toBe(6)
    expect(gameStore.currentRoom?.status).toBe('waiting')
    expect(gameStore.currentRoom?.players).toHaveLength(0)
  })

  it('should join a room correctly', () => {
    const gameStore = useGameStore()
    const roomId = gameStore.createRoom(6)
    
    gameStore.joinRoom(roomId, '测试玩家')
    
    expect(gameStore.currentRoom?.players).toHaveLength(1)
    expect(gameStore.currentPlayer).toBeDefined()
    expect(gameStore.currentPlayer?.name).toBe('测试玩家')
    expect(gameStore.currentPlayer?.isHost).toBe(true)
  })

  it('should set first player as host', () => {
    const gameStore = useGameStore()
    const roomId = gameStore.createRoom(6)
    
    gameStore.joinRoom(roomId, '玩家1')
    expect(gameStore.currentPlayer?.isHost).toBe(true)
    
    // 模拟第二个玩家加入
    const secondPlayer = {
      id: 'player2',
      name: '玩家2',
      role: 'painter' as const,
      isReady: false,
      isHost: false
    }
    gameStore.currentRoom?.players.push(secondPlayer)
    
    expect(gameStore.currentRoom?.players[1].isHost).toBe(false)
  })

  it('should calculate canStartGame correctly', () => {
    const gameStore = useGameStore()
    const roomId = gameStore.createRoom(6)
    
    // 添加3个玩家并全部准备
    for (let i = 1; i <= 3; i++) {
      const player = {
        id: `player${i}`,
        name: `玩家${i}`,
        role: 'painter' as const,
        isReady: true,
        isHost: i === 1
      }
      gameStore.currentRoom?.players.push(player)
    }
    
    expect(gameStore.canStartGame).toBe(true)
    
    // 有一个玩家取消准备
    if (gameStore.currentRoom) {
      gameStore.currentRoom.players[0].isReady = false
    }
    
    expect(gameStore.canStartGame).toBe(false)
  })

  it('should start game with role assignment', () => {
    const gameStore = useGameStore()
    const roomId = gameStore.createRoom(6)
    
    // 添加5个玩家
    for (let i = 1; i <= 5; i++) {
      const player = {
        id: `player${i}`,
        name: `玩家${i}`,
        role: 'painter' as const,
        isReady: true,
        isHost: i === 1
      }
      gameStore.currentRoom?.players.push(player)
    }
    
    gameStore.startGame()
    
    expect(gameStore.currentRoom?.status).toBe('playing')
    expect(gameStore.currentRoom?.currentTheme).toBeDefined()
    expect(gameStore.gameState).toBeDefined()
    
    // 检查角色分配
    const players = gameStore.currentRoom?.players || []
    const undercoverCount = players.filter(p => p.role === 'undercover').length
    expect(undercoverCount).toBe(1)
    
    // 检查游戏状态
    expect(gameStore.gameState?.currentPlayerIndex).toBe(0)
    expect(gameStore.gameState?.drawingTime).toBe(30)
    expect(gameStore.gameState?.round).toBe(1)
  })

  it('should handle voting correctly', () => {
    const gameStore = useGameStore()
    const roomId = gameStore.createRoom(6)
    
    // 添加玩家并开始游戏
    for (let i = 1; i <= 4; i++) {
      const player = {
        id: `player${i}`,
        name: `玩家${i}`,
        role: 'painter' as const,
        isReady: true,
        isHost: i === 1
      }
      gameStore.currentRoom?.players.push(player)
    }
    
    gameStore.startGame()
    
    // 模拟投票
    gameStore.submitVote('player2')
    gameStore.submitVote('player2')
    
    expect(gameStore.gameState?.votes['player2']).toBe(2)
  })

  it('should reset game state correctly', () => {
    const gameStore = useGameStore()
    const roomId = gameStore.createRoom(6)
    
    gameStore.joinRoom(roomId, '测试玩家')
    gameStore.startGame()
    
    // 验证游戏状态存在
    expect(gameStore.currentRoom).toBeDefined()
    expect(gameStore.currentPlayer).toBeDefined()
    expect(gameStore.gameState).toBeDefined()
    
    // 重置游戏
    gameStore.resetGame()
    
    expect(gameStore.currentRoom).toBeNull()
    expect(gameStore.currentPlayer).toBeNull()
    expect(gameStore.gameState).toBeNull()
    expect(gameStore.canvasData).toBe('')
    expect(gameStore.isDrawing).toBe(false)
  })

  it('should enable single player mode by default', () => {
    const gameStore = useGameStore()
    
    // 单人模式默认应该开启
    expect(gameStore.enableSinglePlayerMode).toBe(true)
  })

  it('should allow single player to start game', () => {
    const gameStore = useGameStore()
    const roomId = gameStore.createRoom(6)
    
    // 单人加入房间
    gameStore.joinRoom(roomId, '单人玩家')
    
    // 设置玩家为准备状态
    if (gameStore.currentPlayer) {
      gameStore.currentPlayer.isReady = true
    }
    
    // 单人模式下应该可以开始游戏
    expect(gameStore.canStartGame).toBe(true)
    
    // 开始游戏
    gameStore.startGame()
    
    // 验证游戏状态
    expect(gameStore.currentRoom?.status).toBe('playing')
    expect(gameStore.gameState).toBeDefined()
    
    // 单人模式下房主应该是卧底
    expect(gameStore.currentPlayer?.role).toBe('undercover')
  })

  it('should handle single player mode toggle', () => {
    const gameStore = useGameStore()
    
    // 初始状态
    expect(gameStore.enableSinglePlayerMode).toBe(true)
    
    // 关闭单人模式
    gameStore.setSinglePlayerMode(false)
    expect(gameStore.enableSinglePlayerMode).toBe(false)
    
    // 重新开启单人模式
    gameStore.setSinglePlayerMode(true)
    expect(gameStore.enableSinglePlayerMode).toBe(true)
  })

  it('should get undercover theme correctly', () => {
    const gameStore = useGameStore()
    
    // 测试主题提示
    const themes = ['动物', '水果', '交通工具', '职业', '食物']
    
    themes.forEach(theme => {
      const undercoverTheme = gameStore.getUndercoverTheme(theme)
      expect(undercoverTheme).toBeDefined()
      expect(typeof undercoverTheme).toBe('string')
      expect(undercoverTheme.length).toBeGreaterThan(0)
    })
  })

  it('should handle canvas data operations', () => {
    const gameStore = useGameStore()
    const roomId = gameStore.createRoom(6)
    
    gameStore.joinRoom(roomId, '测试玩家')
    gameStore.startGame()
    
    // 模拟画布数据
    const testCanvasData = 'data:image/png;base64,testdata'
    
    // 保存画布数据
    gameStore.saveCanvasData(testCanvasData)
    
    // 获取画布数据
    const retrievedData = gameStore.getCanvasData()
    expect(retrievedData).toBe(testCanvasData)
    
    // 验证最后绘画玩家记录
    expect(gameStore.gameState?.lastDrawingPlayerId).toBe(gameStore.currentPlayer?.id)
  })

  it('should handle player drawing order correctly', () => {
    const gameStore = useGameStore()
    const roomId = gameStore.createRoom(6)
    
    // 先加入房间设置当前玩家
    gameStore.joinRoom(roomId, '测试玩家')
    
    // 添加其他玩家
    for (let i = 2; i <= 3; i++) {
      const player = {
        id: `player${i}`,
        name: `玩家${i}`,
        role: 'painter' as const,
        isReady: true,
        isHost: false
      }
      gameStore.currentRoom?.players.push(player)
    }
    
    // 设置所有玩家为准备状态
    gameStore.currentRoom?.players.forEach(player => {
      player.isReady = true
    })
    
    gameStore.startGame()
    
    // 设置游戏阶段为绘画阶段
    if (gameStore.gameState) {
      gameStore.gameState.gamePhase = 'drawing'
      gameStore.gameState.isDrawingEnabled = true
    }
    
    // 获取绘画顺序
    const drawingOrder = gameStore.getPlayerDrawingOrder()
    expect(drawingOrder).toHaveLength(3)
    
    // 验证当前绘画玩家
    const currentDrawingPlayer = gameStore.getCurrentDrawingPlayer()
    expect(currentDrawingPlayer).toBeDefined()
    
    // 验证权限检查 - 只有当当前玩家是绘画玩家时才返回true
    const canDraw = gameStore.canCurrentPlayerDraw()
    
    // 如果当前玩家是第一个绘画玩家，应该可以绘画
    if (currentDrawingPlayer?.id === gameStore.currentPlayer?.id) {
      expect(canDraw).toBe(true)
    } else {
      expect(canDraw).toBe(false)
    }
  })
})