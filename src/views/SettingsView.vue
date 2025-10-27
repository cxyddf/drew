<template>
  <div class="settings-container">
    <!-- 顶部导航栏 -->
    <div class="header">
      <div class="header-content">
        <div class="back-btn" @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon>
          <span>返回</span>
        </div>
        <div class="page-title">设置</div>
        <div class="placeholder"></div>
      </div>
    </div>

    <div class="settings-content">
      <!-- 通知设置 -->
      <div class="settings-section">
        <h3 class="section-title">通知设置</h3>
        <div class="settings-list">
          <div class="setting-item">
            <div class="setting-info">
              <div class="setting-icon">
                <el-icon><Bell /></el-icon>
              </div>
              <div class="setting-text">
                <div class="setting-name">游戏邀请通知</div>
                <div class="setting-desc">接收其他玩家的游戏邀请</div>
              </div>
            </div>
            <el-switch v-model="settings.gameInvite" />
          </div>
          
          <div class="setting-item">
            <div class="setting-info">
              <div class="setting-icon">
                <el-icon><Message /></el-icon>
              </div>
              <div class="setting-text">
                <div class="setting-name">消息通知</div>
                <div class="setting-desc">接收游戏内消息和系统通知</div>
              </div>
            </div>
            <el-switch v-model="settings.message" />
          </div>
          
          <div class="setting-item">
            <div class="setting-info">
              <div class="setting-icon">
                <el-icon><Promotion /></el-icon>
              </div>
              <div class="setting-text">
                <div class="setting-name">活动通知</div>
                <div class="setting-desc">接收游戏活动和更新通知</div>
              </div>
            </div>
            <el-switch v-model="settings.activity" />
          </div>
        </div>
      </div>

      <!-- 隐私设置 -->
      <div class="settings-section">
        <h3 class="section-title">隐私设置</h3>
        <div class="settings-list">
          <div class="setting-item">
            <div class="setting-info">
              <div class="setting-icon">
                <el-icon><User /></el-icon>
              </div>
              <div class="setting-text">
                <div class="setting-name">公开游戏记录</div>
                <div class="setting-desc">允许其他玩家查看您的游戏记录</div>
              </div>
            </div>
            <el-switch v-model="settings.publicRecord" />
          </div>
          
          <div class="setting-item">
            <div class="setting-info">
              <div class="setting-icon">
                <el-icon><Search /></el-icon>
              </div>
              <div class="setting-text">
                <div class="setting-name">允许搜索</div>
                <div class="setting-desc">允许其他玩家通过昵称搜索到您</div>
              </div>
            </div>
            <el-switch v-model="settings.allowSearch" />
          </div>
          
          <div class="setting-item">
            <div class="setting-info">
              <div class="setting-icon">
                <el-icon><ChatDotRound /></el-icon>
              </div>
              <div class="setting-text">
                <div class="setting-name">好友申请</div>
                <div class="setting-desc">允许其他玩家向您发送好友申请</div>
              </div>
            </div>
            <el-switch v-model="settings.friendRequest" />
          </div>
        </div>
      </div>

      <!-- 游戏设置 -->
      <div class="settings-section">
        <h3 class="section-title">游戏设置</h3>
        <div class="settings-list">
          <div class="setting-item">
            <div class="setting-info">
              <div class="setting-icon">
                <el-icon><User /></el-icon>
              </div>
              <div class="setting-text">
                <div class="setting-name">单人模式</div>
                <div class="setting-desc">允许房主单独进入游戏时立即开始游戏</div>
              </div>
            </div>
            <el-switch v-model="settings.singlePlayerMode" />
          </div>
          
          <div class="setting-item">
            <div class="setting-info">
              <div class="setting-icon">
                <el-icon><VideoPlay /></el-icon>
              </div>
              <div class="setting-text">
                <div class="setting-name">自动播放动画</div>
                <div class="setting-desc">游戏开始和结束时自动播放动画</div>
              </div>
            </div>
            <el-switch v-model="settings.autoPlayAnimation" />
          </div>
          
          <div class="setting-item">
            <div class="setting-info">
              <div class="setting-icon">
                <el-icon><VideoPlay /></el-icon>
              </div>
              <div class="setting-text">
                <div class="setting-name">游戏音效</div>
                <div class="setting-desc">开启游戏音效和背景音乐</div>
              </div>
            </div>
            <div class="volume-control">
              <el-slider v-model="settings.volume" :show-tooltip="false" class="volume-slider" />
              <span class="volume-value">{{ settings.volume }}%</span>
            </div>
          </div>
          
          <div class="setting-item">
            <div class="setting-info">
              <div class="setting-icon">
                <el-icon><Brush /></el-icon>
              </div>
              <div class="setting-text">
                <div class="setting-name">画笔灵敏度</div>
                <div class="setting-desc">调整绘画时的画笔响应速度</div>
              </div>
            </div>
            <div class="sensitivity-control">
              <el-slider v-model="settings.brushSensitivity" :show-tooltip="false" :marks="sensitivityMarks" />
            </div>
          </div>
          
          <div class="setting-item">
            <div class="setting-info">
              <div class="setting-icon">
                <el-icon><Timer /></el-icon>
              </div>
              <div class="setting-text">
                <div class="setting-name">默认作画时间</div>
                <div class="setting-desc">设置每轮游戏的默认作画时间</div>
              </div>
            </div>
            <el-select v-model="settings.defaultDrawTime" class="time-select">
              <el-option label="30秒" value="30" />
              <el-option label="45秒" value="45" />
              <el-option label="60秒" value="60" />
            </el-select>
          </div>
        </div>
      </div>

      <!-- 界面设置 -->
      <div class="settings-section">
        <h3 class="section-title">界面设置</h3>
        <div class="settings-list">
          <div class="setting-item">
            <div class="setting-info">
              <div class="setting-icon">
                <el-icon><Moon /></el-icon>
              </div>
              <div class="setting-text">
                <div class="setting-name">主题模式</div>
                <div class="setting-desc">选择您偏好的界面主题</div>
              </div>
            </div>
            <el-select v-model="settings.theme" class="theme-select">
              <el-option label="深色模式" value="dark" />
              <el-option label="浅色模式" value="light" />
              <el-option label="跟随系统" value="auto" />
            </el-select>
          </div>
          
          <div class="setting-item">
            <div class="setting-info">
              <div class="setting-icon">
                <el-icon><Operation /></el-icon>
              </div>
              <div class="setting-text">
                <div class="setting-name">字体大小</div>
                <div class="setting-desc">调整界面文字大小</div>
              </div>
            </div>
            <el-select v-model="settings.fontSize" class="font-select">
              <el-option label="小" value="small" />
              <el-option label="标准" value="normal" />
              <el-option label="大" value="large" />
            </el-select>
          </div>
          
          <div class="setting-item">
            <div class="setting-info">
              <div class="setting-icon">
                <el-icon><Grid /></el-icon>
              </div>
              <div class="setting-text">
                <div class="setting-name">界面语言</div>
                <div class="setting-desc">选择界面显示语言</div>
              </div>
            </div>
            <el-select v-model="settings.language" class="language-select">
              <el-option label="简体中文" value="zh-CN" />
              <el-option label="English" value="en-US" />
            </el-select>
          </div>
        </div>
      </div>

      <!-- 账号与安全 -->
      <div class="settings-section">
        <h3 class="section-title">账号与安全</h3>
        <div class="settings-list">
          <div class="setting-item clickable" @click="$router.push('/profile')">
            <div class="setting-info">
              <div class="setting-icon">
                <el-icon><UserFilled /></el-icon>
              </div>
              <div class="setting-text">
                <div class="setting-name">个人资料</div>
                <div class="setting-desc">查看和编辑您的个人信息</div>
              </div>
            </div>
            <el-icon><ArrowRight /></el-icon>
          </div>
          
          <div class="setting-item clickable" @click="showPrivacyPolicy = true">
            <div class="setting-info">
              <div class="setting-icon">
                <el-icon><Document /></el-icon>
              </div>
              <div class="setting-text">
                <div class="setting-name">隐私政策</div>
                <div class="setting-desc">查看我们的隐私政策</div>
              </div>
            </div>
            <el-icon><ArrowRight /></el-icon>
          </div>
          
          <div class="setting-item clickable" @click="showUserAgreement = true">
            <div class="setting-info">
              <div class="setting-icon">
                <el-icon><Notebook /></el-icon>
              </div>
              <div class="setting-text">
                <div class="setting-name">用户协议</div>
                <div class="setting-desc">查看用户服务协议</div>
              </div>
            </div>
            <el-icon><ArrowRight /></el-icon>
          </div>
          
          <div class="setting-item clickable" @click="clearCache">
            <div class="setting-info">
              <div class="setting-icon">
                <el-icon><Delete /></el-icon>
              </div>
              <div class="setting-text">
                <div class="setting-name">清除缓存</div>
                <div class="setting-desc">清除本地缓存数据</div>
              </div>
            </div>
            <el-icon><ArrowRight /></el-icon>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <el-button type="primary" @click="saveSettings" class="save-btn">
          保存设置
        </el-button>
        <el-button @click="resetSettings" class="reset-btn">
          恢复默认
        </el-button>
      </div>
    </div>

    <!-- 隐私政策对话框 -->
    <el-dialog v-model="showPrivacyPolicy" title="隐私政策" width="600px">
      <div class="policy-content">
        <p>这里是隐私政策内容...</p>
        <!-- 实际项目中这里应该显示完整的隐私政策内容 -->
      </div>
      <template #footer>
        <el-button @click="showPrivacyPolicy = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 用户协议对话框 -->
    <el-dialog v-model="showUserAgreement" title="用户协议" width="600px">
      <div class="agreement-content">
        <p>这里是用户协议内容...</p>
        <!-- 实际项目中这里应该显示完整的用户协议内容 -->
      </div>
      <template #footer>
        <el-button @click="showUserAgreement = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  ArrowLeft, Bell, Message, Promotion, User, Search, ChatDotRound, 
  VideoPlay, Brush, Timer, Moon, Operation, Grid, 
  UserFilled, Document, Notebook, Delete, ArrowRight
} from '@element-plus/icons-vue'

const router = useRouter()

// 对话框状态
const showPrivacyPolicy = ref(false)
const showUserAgreement = ref(false)

// 默认设置
const defaultSettings = {
  // 通知设置
  gameInvite: true,
  message: true,
  activity: false,
  
  // 隐私设置
  publicRecord: true,
  allowSearch: true,
  friendRequest: true,
  
  // 游戏设置
  singlePlayerMode: true,
  autoPlayAnimation: true,
  volume: 80,
  brushSensitivity: 50,
  defaultDrawTime: '30',
  
  // 界面设置
  theme: 'dark',
  fontSize: 'normal',
  language: 'zh-CN'
}

// 当前设置
const settings = reactive({ ...defaultSettings })

// 画笔灵敏度标记
const sensitivityMarks = {
  0: '低',
  50: '中',
  100: '高'
}

// 初始化设置
onMounted(() => {
  loadSettings()
})

// 加载设置
const loadSettings = () => {
  const savedSettings = localStorage.getItem('game_settings')
  if (savedSettings) {
    try {
      const parsedSettings = JSON.parse(savedSettings)
      Object.assign(settings, parsedSettings)
    } catch (error) {
      console.error('加载设置失败:', error)
    }
  }
}

// 保存设置
const saveSettings = () => {
  try {
    localStorage.setItem('game_settings', JSON.stringify(settings))
    ElMessage.success('设置已保存')
    
    // 应用设置到当前界面
    applySettings()
    
    // 应用单人模式设置到游戏逻辑
    applySinglePlayerMode()
  } catch (error) {
    ElMessage.error('保存设置失败')
  }
}

// 应用单人模式设置到游戏逻辑
const applySinglePlayerMode = () => {
  try {
    const gameStore = useGameStore()
    gameStore.setSinglePlayerMode(settings.singlePlayerMode)
  } catch (error) {
    console.error('应用单人模式设置失败:', error)
  }
}

// 恢复默认设置
const resetSettings = async () => {
  try {
    await ElMessageBox.confirm('确定要恢复默认设置吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    Object.assign(settings, defaultSettings)
    localStorage.removeItem('game_settings')
    ElMessage.success('已恢复默认设置')
    
    // 应用默认设置
    applySettings()
  } catch {
    // 用户取消操作
  }
}

// 应用设置到界面
const applySettings = () => {
  // 应用主题设置
  if (settings.theme === 'dark') {
    document.documentElement.style.setProperty('--bg-color', '#000000')
    document.documentElement.style.setProperty('--card-bg', 'rgba(30, 30, 30, 0.95)')
  } else if (settings.theme === 'light') {
    document.documentElement.style.setProperty('--bg-color', '#ffffff')
    document.documentElement.style.setProperty('--card-bg', 'rgba(255, 255, 255, 0.95)')
  }
  
  // 应用字体大小
  const fontSizeMap = {
    small: '14px',
    normal: '16px',
    large: '18px'
  }
  document.documentElement.style.fontSize = fontSizeMap[settings.fontSize as keyof typeof fontSizeMap] || '16px'
}

// 清除缓存
const clearCache = async () => {
  try {
    await ElMessageBox.confirm('确定要清除缓存吗？这将删除本地存储的数据。', '清除缓存', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    // 清除本地存储的缓存数据（保留登录状态）
    const authToken = localStorage.getItem('auth_token')
    const userInfo = localStorage.getItem('user_info')
    
    localStorage.clear()
    
    // 恢复登录状态
    if (authToken) localStorage.setItem('auth_token', authToken)
    if (userInfo) localStorage.setItem('user_info', userInfo)
    
    ElMessage.success('缓存已清除')
  } catch {
    // 用户取消操作
  }
}
</script>

<style scoped>
.settings-container {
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

.settings-content {
  max-width: 800px;
  margin: 0 auto;
  padding: 30px 20px;
}

.settings-section {
  margin-bottom: 40px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 20px;
  color: #ffffff;
  padding-left: 10px;
  border-left: 4px solid #409eff;
}

.settings-list {
  background: rgba(30, 30, 30, 0.95);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  overflow: hidden;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  transition: background-color 0.3s ease;
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-item:hover {
  background: rgba(255, 255, 255, 0.05);
}

.setting-item.clickable {
  cursor: pointer;
}

.setting-info {
  display: flex;
  align-items: center;
  gap: 15px;
  flex: 1;
}

.setting-icon {
  background: linear-gradient(45deg, #4CAF50, #2196F3);
  border-radius: 8px;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.setting-icon .el-icon {
  font-size: 20px;
  color: #ffffff;
}

.setting-name {
  font-size: 16px;
  font-weight: 500;
  color: #ffffff;
  margin-bottom: 4px;
}

.setting-desc {
  font-size: 14px;
  color: #999999;
}

.volume-control,
.sensitivity-control {
  display: flex;
  align-items: center;
  gap: 15px;
  min-width: 200px;
}

.volume-slider,
.sensitivity-control .el-slider {
  flex: 1;
}

.volume-value {
  min-width: 40px;
  text-align: right;
  color: #cccccc;
  font-size: 14px;
}

.time-select,
.theme-select,
.font-select,
.language-select {
  min-width: 120px;
}

.action-buttons {
  display: flex;
  gap: 15px;
  justify-content: center;
  margin-top: 40px;
}

.save-btn,
.reset-btn {
  min-width: 120px;
  height: 40px;
}

.save-btn {
  background: linear-gradient(45deg, #409eff, #67c23a);
  border: none;
}

.policy-content,
.agreement-content {
  color: #ffffff;
  line-height: 1.6;
  max-height: 400px;
  overflow-y: auto;
}

:deep(.el-switch) {
  --el-switch-on-color: #409eff;
}

:deep(.el-slider) {
  --el-slider-main-bg-color: #409eff;
}

:deep(.el-select) {
  --el-select-border-color-hover: rgba(255, 255, 255, 0.3);
}

:deep(.el-select .el-input__wrapper) {
  background: rgba(255, 255, 255, 0.05) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
}

:deep(.el-select .el-input__inner) {
  color: #ffffff !important;
}

:deep(.el-dialog) {
  background: rgba(30, 30, 30, 0.95) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
}

:deep(.el-dialog__header) {
  border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
}

:deep(.el-dialog__title) {
  color: #ffffff !important;
}

@media (max-width: 768px) {
  .settings-content {
    padding: 20px 15px;
  }
  
  .setting-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .volume-control,
  .sensitivity-control {
    width: 100%;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .save-btn,
  .reset-btn {
    width: 100%;
  }
}
</style>