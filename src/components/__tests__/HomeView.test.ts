import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import { createPinia, setActivePinia } from 'pinia'
import ElementPlus from 'element-plus'

// 创建模拟路由
const routes = [
  { path: '/', component: HomeView },
  { path: '/room/create', component: { template: '<div>Create Room</div>' } },
  { path: '/room/:roomId', component: { template: '<div>Room</div>' } }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

describe('HomeView', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('renders game title and description', async () => {
    const wrapper = mount(HomeView, {
      global: {
        plugins: [router, ElementPlus]
      }
    })

    expect(wrapper.text()).toContain('画中谜·序笔疑云')
    expect(wrapper.text()).toContain('顺序作画社交推理游戏')
  })

  it('displays game features correctly', () => {
    const wrapper = mount(HomeView, {
      global: {
        plugins: [router, ElementPlus]
      }
    })

    expect(wrapper.text()).toContain('顺序作画')
    expect(wrapper.text()).toContain('社交推理')
    expect(wrapper.text()).toContain('限时挑战')
  })

  it('has create room and join room buttons', () => {
    const wrapper = mount(HomeView, {
      global: {
        plugins: [router, ElementPlus]
      }
    })

    const buttons = wrapper.findAll('button')
    expect(buttons.length).toBeGreaterThan(0)
    
    const createButton = wrapper.find('.start-btn')
    const joinButton = wrapper.find('.join-btn')
    
    expect(createButton.exists()).toBe(true)
    expect(joinButton.exists()).toBe(true)
    expect(createButton.text()).toContain('创建房间')
    expect(joinButton.text()).toContain('加入房间')
  })

  it('shows join dialog when join button is clicked', async () => {
    const wrapper = mount(HomeView, {
      global: {
        plugins: [router, ElementPlus]
      }
    })

    // 初始状态下对话框应该隐藏
    expect(wrapper.find('.el-dialog').exists()).toBe(false)
    
    // 点击加入房间按钮
    await wrapper.find('.join-btn').trigger('click')
    
    // 对话框应该显示
    expect(wrapper.find('.el-dialog').exists()).toBe(true)
    expect(wrapper.text()).toContain('加入房间')
  })
})