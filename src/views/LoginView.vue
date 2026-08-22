<!--
  管理后台登录页面。
  收集账号密码、执行表单校验并调用登录接口，成功后保存认证信息并跳转。
  登录失败只显示后端返回的可读信息，不在控制台输出密码等敏感内容。
-->
<template>
  <div class="login-container">
    <!-- 底层虚影Logo + 遮罩层 -->
    <div class="bg-logo-shadow"></div>
    <!-- Logo区域 -->
    <div class="logo-area">
      <img src="../assets/kaishi.png" alt="Logo" style="width: 120px"/>
    </div>

    <el-card class="login-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <h2>欢迎回来</h2>
          <p>请登录您的账户</p>
        </div>
      </template>

      <el-form :model="loginForm" :rules="loginRules" ref="loginFormRef" label-width="0px">
        <el-form-item prop="username">
          <el-input
              v-model="loginForm.username"
              placeholder="用户名"
              :prefix-icon="User"
              size="large"
              @keyup.enter="submitForm"
              clearable
          />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
              type="password"
              v-model="loginForm.password"
              placeholder="密码"
              :prefix-icon="Lock"
              size="large"
              @keyup.enter="submitForm"
              show-password
              clearable
          />
        </el-form-item>

        <div class="form-options">
          <el-checkbox v-model="rememberMe">记住密码</el-checkbox>
          <el-link type="primary" :underline="false">忘记密码？</el-link>
        </div>

        <el-form-item>
          <el-button type="primary" @click="submitForm" :loading="loading" size="large" class="login-btn">
            登录
          </el-button>
        </el-form-item>
      </el-form>

      <div class="login-footer">
        <span>© 2024 Luyu Heavy Industry. All rights reserved.</span>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import {reactive, ref, onMounted} from 'vue'
import {ElMessage} from 'element-plus'
import {useRouter, useRoute} from 'vue-router'
import type {FormInstance} from 'element-plus'
import {User, Lock} from '@element-plus/icons-vue'
import {login} from '@/api/auth'
import {useLayoutStore} from "@/store/modules/layout.ts";
import {useMenuStore} from "@/store/modules/menu.ts";

const loginFormRef = ref<FormInstance | null>(null)
const loading = ref(false)
const rememberMe = ref(false)

const loginForm = reactive({
  username: '',
  password: ''
})

const loginRules = reactive({
  username: [
    {required: true, message: '请输入用户名', trigger: 'blur'},
    {min: 2, max: 20, message: '用户名长度在2-20个字符之间', trigger: 'blur'}
  ],
  password: [
    {required: true, message: '请输入密码', trigger: 'blur'},
    {min: 6, max: 20, message: '密码长度在6-20个字符之间', trigger: 'blur'}
  ]
})

const router = useRouter()
const route = useRoute()

// 记住密码功能
const saveCredentials = () => {
  if (rememberMe.value) {
    localStorage.setItem('savedUsername', loginForm.username)
    localStorage.setItem('savedPassword', btoa(loginForm.password)) // 简单加密
    localStorage.setItem('rememberMe', 'true')
  } else {
    localStorage.removeItem('savedUsername')
    localStorage.removeItem('savedPassword')
    localStorage.setItem('rememberMe', 'false')
  }
}

const loadCredentials = () => {
  const remember = localStorage.getItem('rememberMe')
  if (remember === 'true') {
    const savedUsername = localStorage.getItem('savedUsername')
    const savedPassword = localStorage.getItem('savedPassword')
    if (savedUsername) loginForm.username = savedUsername
    if (savedPassword) loginForm.password = atob(savedPassword)
    rememberMe.value = true
  }
}

const submitForm = async () => {
  if (!loginFormRef.value) return

  try {
    const valid = await loginFormRef.value.validate()
    if (!valid) return

    loading.value = true

    const response = await login({
      username: loginForm.username,
      password: loginForm.password
    })

    if (response.code === 200 || response.success) {
      const token = response.data?.token || response.token

      if (token) {
        // 存储 token
        localStorage.setItem('adminToken', token)
        localStorage.setItem('username', loginForm.username)

        // 存储用户信息
        if (response.data?.userInfo || response.user) {
          localStorage.setItem('userInfo', JSON.stringify(response.data?.userInfo || response.user))
        }

        // 保存记住密码
        saveCredentials()

        ElMessage.success(response.message || '登录成功！')

        // 重置布局状态（关键）
        const layoutStore = useLayoutStore()
        const menuStore = useMenuStore()
        layoutStore.setSidebarVisible(false)   // 首页侧边栏隐藏
        menuStore.setActiveTopMenu(null)       // 清除一级菜单高亮

        // 跳转
        const redirectPath = route.query.redirect as string || '/'
        router.push(redirectPath)
      } else {
        ElMessage.error('登录响应中未包含token')
      }
    } else {
      ElMessage.error(response.message || '登录失败，请检查用户名和密码')
    }
  } catch (error) {
    console.error('登录错误:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadCredentials()
})
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  /* 优化渐变：加入暖橙色(#e67e22)调和冷灰，冷暖平衡不压抑 */
  background: linear-gradient(135deg, #2c2e33 0%, #4a4f55 45%, #d3782f 75%, #6a6e76 100%);
  position: relative;
  overflow: hidden;
}

/* ===== 新增：全屏虚影Logo + 遮罩层 ===== */
.bg-logo-shadow {
  position: absolute;
  inset: 0;
  z-index: 1;
  /* 底层放大虚化Logo */
  background-image: url('../assets/kaishi.png');
  background-repeat: no-repeat;
  background-position: center;
  background-size: 60%;
  /* 低透明度+高斯模糊做成虚影 */
  opacity: 0.08;
  filter: blur(12px);
  transform: scale(1.3);
}
/* 深色半透明遮罩，压暗虚影保证表单可读性 */
.bg-logo-shadow::after {
  content: '';
  position: absolute;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.42);
}

/* Logo 区域 - 左上角（层级高于遮罩） */
.logo-area {
  position: absolute;
  top: 30px;
  left: 40px;
  display: flex;
  align-items: center;
  gap: 12px;
  z-index: 10;
}

.logo-img {
  width: 48px;
  height: 48px;
  object-fit: contain;
}

.logo-text {
  font-size: 20px;
  font-weight: 600;
  color: #fff;
  letter-spacing: 1px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.login-card {
  width: 440px;
  border-radius: 16px;
  box-shadow: 0 20px 35px rgba(0, 0, 0, 0.2);
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(10px);
  border: none;
  transition: transform 0.3s ease;
  /* 表单层级最高，在遮罩、虚影之上 */
  z-index: 20;
}

.login-card:hover {
  transform: translateY(-5px);
}

.card-header {
  text-align: center;
  padding: 10px 0 5px;
}

.card-header h2 {
  font-size: 28px;
  font-weight: 600;
  color: #2c2e33;
  margin: 0 0 8px 0;
}

.card-header p {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

:deep(.el-input__wrapper) {
  border-radius: 12px;
  padding: 8px 15px;
  transition: all 0.3s ease;
  box-shadow: 0 0 0 1px #e4e7ed inset;
}

:deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px #409eff inset;
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2), 0 0 0 1px #409eff inset;
}

:deep(.el-input__inner) {
  font-size: 15px;
}

:deep(.el-input__prefix-inner) {
  color: #909399;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  font-size: 14px;
}

.login-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 500;
  border-radius: 12px;
  background: linear-gradient(135deg, #409eff 0%, #2c81ba 100%);
  border: none;
  transition: all 0.3s ease;
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(64, 158, 255, 0.3);
}

.login-footer {
  text-align: center;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #e8eef2;
  font-size: 12px;
  color: #c0c4cc;
}

/* 响应式适配 */
@media (max-width: 1366px) {
  .login-card {
    width: 400px;
  }

  .logo-area {
    top: 20px;
    left: 30px;
  }

  .logo-img {
    width: 40px;
    height: 40px;
  }

  .logo-text {
    font-size: 18px;
  }
  /* 小屏缩小背景Logo尺寸 */
  .bg-logo-shadow {
    background-size: 75%;
  }
}

@media (max-width: 768px) {
  .login-card {
    width: 90%;
    margin: 0 20px;
  }

  .logo-text {
    display: none;
  }

  .logo-area {
    left: 20px;
  }
  .bg-logo-shadow {
    background-size: 90%;
  }
}
</style>
