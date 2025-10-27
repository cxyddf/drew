<template>
  <div class="profile-container">
    <!-- 顶部导航栏 -->
    <div class="header">
      <div class="header-content">
        <div class="back-btn" @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon>
          <span>返回</span>
        </div>
        <div class="page-title">个人中心</div>
        <div class="placeholder"></div>
      </div>
    </div>

    <div class="profile-content">
      <!-- 用户信息卡片 -->
      <div class="user-card">
        <div class="avatar-section">
          <el-avatar :size="80" :src="userInfo.avatar" class="user-avatar">
            {{ userInfo.nickname?.charAt(0) }}
          </el-avatar>
          <div class="avatar-edit" @click="showAvatarDialog = true">
            <el-icon><Camera /></el-icon>
          </div>
        </div>
        
        <div class="user-info">
          <h2 class="nickname">{{ userInfo.nickname }}</h2>
          <p class="phone">手机号：{{ userInfo.phone }}</p>
          <p class="join-date">加入时间：{{ formatDate(userInfo.createdAt) }}</p>
        </div>
      </div>

      <!-- 统计信息 -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">
            <el-icon><Trophy /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ userStats.gamesPlayed }}</div>
            <div class="stat-label">游戏场次</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">
            <el-icon><Star /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ userStats.winRate }}%</div>
            <div class="stat-label">胜率</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">
            <el-icon><Medal /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ userStats.wins }}</div>
            <div class="stat-label">获胜次数</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">
            <el-icon><Clock /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ userStats.playTime }}</div>
            <div class="stat-label">游戏时长(小时)</div>
          </div>
        </div>
      </div>

      <!-- 功能菜单 -->
      <div class="menu-section">
        <h3 class="section-title">个人资料</h3>
        <div class="menu-list">
          <div class="menu-item" @click="showEditNicknameDialog = true">
            <div class="menu-left">
              <el-icon><User /></el-icon>
              <span>修改昵称</span>
            </div>
            <div class="menu-right">
              <span class="current-value">{{ userInfo.nickname }}</span>
              <el-icon><ArrowRight /></el-icon>
            </div>
          </div>
          
          <div class="menu-item" @click="showEditPhoneDialog = true">
            <div class="menu-left">
              <el-icon><Phone /></el-icon>
              <span>修改手机号</span>
            </div>
            <div class="menu-right">
              <span class="current-value">{{ userInfo.phone }}</span>
              <el-icon><ArrowRight /></el-icon>
            </div>
          </div>
          
          <div class="menu-item" @click="showChangePasswordDialog = true">
            <div class="menu-left">
              <el-icon><Lock /></el-icon>
              <span>修改密码</span>
            </div>
            <div class="menu-right">
              <el-icon><ArrowRight /></el-icon>
            </div>
          </div>
        </div>
      </div>

      <!-- 游戏记录 -->
      <div class="game-history">
        <h3 class="section-title">最近游戏记录</h3>
        <div class="history-list">
          <div v-for="game in recentGames" :key="game.id" class="history-item">
            <div class="game-info">
              <div class="game-result" :class="{ win: game.win, lose: !game.win }">
                {{ game.win ? '胜利' : '失败' }}
              </div>
              <div class="game-details">
                <div class="game-time">{{ formatGameTime(game.time) }}</div>
                <div class="game-players">{{ game.players }}人房间</div>
              </div>
            </div>
            <div class="game-score">
              <span class="score">{{ game.score }}</span>
              <span class="score-label">积分</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 修改头像对话框 -->
    <el-dialog v-model="showAvatarDialog" title="修改头像" width="400px">
      <div class="avatar-options">
        <div class="avatar-option" v-for="avatar in avatarOptions" :key="avatar" @click="selectAvatar(avatar)">
          <el-avatar :size="60" :src="avatar" />
        </div>
      </div>
      <template #footer>
        <el-button @click="showAvatarDialog = false">取消</el-button>
        <el-button type="primary" @click="saveAvatar">保存</el-button>
      </template>
    </el-dialog>

    <!-- 修改昵称对话框 -->
    <el-dialog v-model="showEditNicknameDialog" title="修改昵称" width="400px">
      <el-form :model="editForm" :rules="editRules" ref="nicknameFormRef">
        <el-form-item prop="nickname">
          <el-input v-model="editForm.nickname" placeholder="请输入新昵称" maxlength="20" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showEditNicknameDialog = false">取消</el-button>
        <el-button type="primary" @click="saveNickname">保存</el-button>
      </template>
    </el-dialog>

    <!-- 修改手机号对话框 -->
    <el-dialog v-model="showEditPhoneDialog" title="修改手机号" width="400px">
      <el-form :model="editForm" :rules="editRules" ref="phoneFormRef">
        <el-form-item prop="phone">
          <el-input v-model="editForm.phone" placeholder="请输入新手机号" maxlength="11" />
        </el-form-item>
        <el-form-item prop="smsCode">
          <div class="sms-input">
            <el-input v-model="editForm.smsCode" placeholder="请输入验证码" />
            <el-button type="primary" :disabled="smsCountdown > 0" @click="sendSmsCode">
              {{ smsCountdown > 0 ? `${smsCountdown}s后重试` : '获取验证码' }}
            </el-button>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showEditPhoneDialog = false">取消</el-button>
        <el-button type="primary" @click="savePhone">保存</el-button>
      </template>
    </el-dialog>

    <!-- 修改密码对话框 -->
    <el-dialog v-model="showChangePasswordDialog" title="修改密码" width="400px">
      <el-form :model="passwordForm" :rules="passwordRules" ref="passwordFormRef">
        <el-form-item prop="oldPassword">
          <el-input v-model="passwordForm.oldPassword" type="password" placeholder="请输入原密码" show-password />
        </el-form-item>
        <el-form-item prop="newPassword">
          <el-input v-model="passwordForm.newPassword" type="password" placeholder="请输入新密码" show-password />
        </el-form-item>
        <el-form-item prop="confirmPassword">
          <el-input v-model="passwordForm.confirmPassword" type="password" placeholder="请确认新密码" show-password />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showChangePasswordDialog = false">取消</el-button>
        <el-button type="primary" @click="changePassword">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import { ArrowLeft, Camera, Trophy, Star, Medal, Clock, User, Phone, Lock, ArrowRight } from '@element-plus/icons-vue'

const router = useRouter()
const authStore = useAuthStore()

// 对话框状态
const showAvatarDialog = ref(false)
const showEditNicknameDialog = ref(false)
const showEditPhoneDialog = ref(false)
const showChangePasswordDialog = ref(false)

// 表单引用
const nicknameFormRef = ref<FormInstance>()
const phoneFormRef = ref<FormInstance>()
const passwordFormRef = ref<FormInstance>()

// 用户信息
const userInfo = ref({
  id: '',
  phone: '',
  nickname: '',
  avatar: '',
  createdAt: ''
})

// 用户统计
const userStats = ref({
  gamesPlayed: 0,
  winRate: 0,
  wins: 0,
  playTime: 0
})

// 最近游戏记录
const recentGames = ref([
  { id: 1, win: true, time: new Date(), players: 6, score: 120 },
  { id: 2, win: false, time: new Date(Date.now() - 86400000), players: 4, score: 80 },
  { id: 3, win: true, time: new Date(Date.now() - 172800000), players: 5, score: 150 }
])

// 头像选项
const avatarOptions = ref([
  '',
  '',
  '',
  ''
])

// 表单数据
const editForm = reactive({
  nickname: '',
  phone: '',
  smsCode: ''
})

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 短信验证码倒计时
const smsCountdown = ref(0)

// 验证规则
const editRules: FormRules = {
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 20, message: '昵称长度在2-20个字符之间', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  smsCode: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { len: 6, message: '验证码为6位数字', trigger: 'blur' }
  ]
}

const passwordRules: FormRules = {
  oldPassword: [
    { required: true, message: '请输入原密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 初始化用户信息
onMounted(() => {
  if (authStore.user) {
    userInfo.value = { ...authStore.user }
    // 模拟用户统计数据
    userStats.value = {
      gamesPlayed: 15,
      winRate: 67,
      wins: 10,
      playTime: 8
    }
  }
})

// 格式化日期
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('zh-CN')
}

// 格式化游戏时间
const formatGameTime = (time: Date) => {
  const now = new Date()
  const diff = now.getTime() - time.getTime()
  const hours = Math.floor(diff / 3600000)
  
  if (hours < 1) {
    return '刚刚'
  } else if (hours < 24) {
    return `${hours}小时前`
  } else {
    return time.toLocaleDateString('zh-CN')
  }
}

// 选择头像
const selectAvatar = (avatar: string) => {
  userInfo.value.avatar = avatar
}

// 保存头像
const saveAvatar = async () => {
  try {
    // 模拟保存头像
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success('头像修改成功')
    showAvatarDialog.value = false
  } catch (error) {
    ElMessage.error('头像修改失败')
  }
}

// 保存昵称
const saveNickname = async () => {
  if (!nicknameFormRef.value) return
  
  try {
    const valid = await nicknameFormRef.value.validate()
    if (!valid) return
    
    // 模拟保存昵称
    await new Promise(resolve => setTimeout(resolve, 500))
    userInfo.value.nickname = editForm.nickname
    ElMessage.success('昵称修改成功')
    showEditNicknameDialog.value = false
  } catch (error) {
    ElMessage.error('昵称修改失败')
  }
}

// 发送短信验证码
const sendSmsCode = () => {
  smsCountdown.value = 60
  const timer = setInterval(() => {
    smsCountdown.value--
    if (smsCountdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
  
  ElMessage.success('验证码已发送')
}

// 保存手机号
const savePhone = async () => {
  if (!phoneFormRef.value) return
  
  try {
    const valid = await phoneFormRef.value.validate()
    if (!valid) return
    
    // 模拟保存手机号
    await new Promise(resolve => setTimeout(resolve, 500))
    userInfo.value.phone = editForm.phone
    ElMessage.success('手机号修改成功')
    showEditPhoneDialog.value = false
  } catch (error) {
    ElMessage.error('手机号修改失败')
  }
}

// 修改密码
const changePassword = async () => {
  if (!passwordFormRef.value) return
  
  try {
    const valid = await passwordFormRef.value.validate()
    if (!valid) return
    
    // 模拟修改密码
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success('密码修改成功')
    showChangePasswordDialog.value = false
    
    // 清空表单
    Object.assign(passwordForm, {
      oldPassword: '',
      newPassword: '',
      confirmPassword: ''
    })
  } catch (error) {
    ElMessage.error('密码修改失败')
  }
}
</script>

<style scoped>
.profile-container {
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

.profile-content {
  max-width: 800px;
  margin: 0 auto;
  padding: 30px 20px;
}

.user-card {
  background: rgba(30, 30, 30, 0.95);
  border-radius: 16px;
  padding: 30px;
  margin-bottom: 30px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  gap: 20px;
  position: relative;
}

.avatar-section {
  position: relative;
}

.user-avatar {
  background: linear-gradient(45deg, #4CAF50, #2196F3);
  font-size: 32px;
  font-weight: 600;
}

.avatar-edit {
  position: absolute;
  bottom: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.7);
  border-radius: 50%;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.avatar-edit:hover {
  background: rgba(0, 0, 0, 0.9);
}

.user-info {
  flex: 1;
}

.nickname {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 8px;
  color: #ffffff;
}

.phone, .join-date {
  color: #cccccc;
  font-size: 14px;
  margin-bottom: 4px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: rgba(30, 30, 30, 0.95);
  border-radius: 12px;
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  gap: 15px;
}

.stat-icon {
  background: linear-gradient(45deg, #4CAF50, #2196F3);
  border-radius: 8px;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon .el-icon {
  font-size: 24px;
  color: #ffffff;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #ffffff;
}

.stat-label {
  font-size: 14px;
  color: #cccccc;
}

.menu-section {
  margin-bottom: 30px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 15px;
  color: #ffffff;
}

.menu-list {
  background: rgba(30, 30, 30, 0.95);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 20px;
  cursor: pointer;
  transition: background-color 0.3s ease;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-item:hover {
  background: rgba(255, 255, 255, 0.05);
}

.menu-left {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #ffffff;
}

.menu-right {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #999999;
}

.current-value {
  font-size: 14px;
}

.game-history {
  margin-bottom: 30px;
}

.history-list {
  background: rgba(30, 30, 30, 0.95);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  overflow: hidden;
}

.history-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.history-item:last-child {
  border-bottom: none;
}

.game-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.game-result {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.game-result.win {
  background: rgba(76, 175, 80, 0.2);
  color: #4CAF50;
}

.game-result.lose {
  background: rgba(244, 67, 54, 0.2);
  color: #F44336;
}

.game-details {
  color: #cccccc;
}

.game-time {
  font-size: 14px;
  margin-bottom: 4px;
}

.game-players {
  font-size: 12px;
  opacity: 0.8;
}

.game-score {
  text-align: right;
}

.score {
  font-size: 18px;
  font-weight: 600;
  color: #ffffff;
  display: block;
}

.score-label {
  font-size: 12px;
  color: #999999;
}

.avatar-options {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
  padding: 10px 0;
}

.avatar-option {
  cursor: pointer;
  border-radius: 8px;
  padding: 10px;
  transition: background-color 0.3s ease;
}

.avatar-option:hover {
  background: rgba(255, 255, 255, 0.1);
}

.sms-input {
  display: flex;
  gap: 10px;
}

.sms-input .el-button {
  min-width: 100px;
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

:deep(.el-form-item__label) {
  color: #ffffff !important;
}

:deep(.el-input__wrapper) {
  background: rgba(255, 255, 255, 0.05) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
}

:deep(.el-input__inner) {
  color: #ffffff !important;
}

@media (max-width: 768px) {
  .profile-content {
    padding: 20px 15px;
  }
  
  .user-card {
    flex-direction: column;
    text-align: center;
    padding: 20px;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 15px;
  }
  
  .stat-card {
    padding: 15px;
  }
}
</style>