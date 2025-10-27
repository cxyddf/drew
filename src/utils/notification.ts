import { ElMessage } from 'element-plus'

// 通知类型
export type NotificationType = 'success' | 'warning' | 'info' | 'error'

// 通知配置接口
export interface NotificationConfig {
  message: string
  type?: NotificationType
  duration?: number
  showClose?: boolean
  center?: boolean
}

// 默认通知配置
const defaultConfig: Partial<NotificationConfig> = {
  duration: 2000,
  showClose: false,
  center: true
}

// 显示通知
export const showNotification = (config: NotificationConfig) => {
  const finalConfig = { ...defaultConfig, ...config }
  
  ElMessage({
    message: finalConfig.message,
    type: finalConfig.type || 'info',
    duration: finalConfig.duration,
    showClose: finalConfig.showClose,
    center: finalConfig.center
  })
}

// 快捷方法
export const notify = {
  success: (message: string, duration?: number) => 
    showNotification({ message, type: 'success', duration }),
  
  warning: (message: string, duration?: number) => 
    showNotification({ message, type: 'warning', duration }),
  
  info: (message: string, duration?: number) => 
    showNotification({ message, type: 'info', duration }),
  
  error: (message: string, duration?: number) => 
    showNotification({ message, type: 'error', duration })
}

// 游戏相关通知
export const gameNotifications = {
  roomCreated: () => notify.success('房间创建成功！', 2000),
  playerReady: () => notify.success('已准备', 1500),
  playerCancelReady: () => notify.info('已取消准备', 1500),
  gameStarted: () => notify.success('游戏开始！', 2000),
  drawingFinished: () => notify.success('绘画完成！', 1500),
  turnSkipped: () => notify.info('跳过回合', 1500),
  gameEnded: () => notify.info('游戏结束', 2000),
  voteSubmitted: () => notify.success('投票成功', 1500),
  roomLeft: () => notify.info('已离开房间', 1500)
}
