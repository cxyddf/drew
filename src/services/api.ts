import { io, Socket } from 'socket.io-client'

class GameAPI {
  private socket: Socket | null = null
  private baseURL = 'http://localhost:3000'

  connect(roomId: string, playerId: string) {
    this.socket = io(this.baseURL, {
      query: { roomId, playerId }
    })
    
    return this.socket
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect()
      this.socket = null
    }
  }

  // 房间相关
  createRoom(maxPlayers: number) {
    return this.emitWithPromise('room:create', { maxPlayers })
  }

  joinRoom(roomId: string, playerName: string) {
    return this.emitWithPromise('room:join', { roomId, playerName })
  }

  leaveRoom() {
    return this.emitWithPromise('room:leave')
  }

  // 游戏相关
  startGame() {
    return this.emitWithPromise('game:start')
  }

  submitDrawing(drawingData: string) {
    return this.emitWithPromise('game:drawing', { drawingData })
  }

  submitVote(targetPlayerId: string) {
    return this.emitWithPromise('game:vote', { targetPlayerId })
  }

  // 工具方法
  private emitWithPromise(event: string, data?: any): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this.socket) {
        reject(new Error('Socket not connected'))
        return
      }

      this.socket.emit(event, data, (response: any) => {
        if (response.error) {
          reject(new Error(response.error))
        } else {
          resolve(response.data)
        }
      })
    })
  }

  // 监听事件
  on(event: string, callback: (data: any) => void) {
    this.socket?.on(event, callback)
  }

  off(event: string, callback: (data: any) => void) {
    this.socket?.off(event, callback)
  }
}

export const gameAPI = new GameAPI()