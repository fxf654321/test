<!--
  页面顶部导航组件。
  展示当前模块标题、站点切换和用户操作，并把导航行为交给 Router 与 Pinia。
  本组件只负责全局导航，不直接加载业务页面数据。
-->
<template>
  <el-header class="navbar">
    <div class="left-panel">
<!--      <div class="logo">-->
<!--        <el-icon size="24"><Platform /></el-icon>-->
<!--        <span class="title">Luyu Heavy Industry</span>-->
<!--      </div>-->
      <el-breadcrumb separator="/" class="breadcrumb">
        <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
        <el-breadcrumb-item>{{ currentRouteName }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>
    <div class="right-panel">
      <div class="search-box">
        <el-input
            v-model="searchKeyword"
            placeholder="全局搜索..."
            prefix-icon="Search"
            size="small"
            clearable
            @keyup.enter="handleSearch"
        />
      </div>
      <el-space :size="20">
        <el-badge :value="unreadCount" class="notice-badge" :hidden="unreadCount === 0">
          <el-icon :size="20" @click="handleNotice"><Bell /></el-icon>
        </el-badge>
        <el-dropdown trigger="click" @command="handleCommand">
          <div class="user-info">
            <el-avatar :size="32" :src="avatarUrl" />
            <span class="username">{{ username }}</span>
            <el-icon><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">个人中心</el-dropdown-item>
              <el-dropdown-item command="password">修改密码</el-dropdown-item>
              <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-space>
    </div>
  </el-header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Platform, Bell, ArrowDown } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const username = ref(localStorage.getItem('username') || '超级管理员')
const avatarUrl = ref('https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png')
const searchKeyword = ref('')
const unreadCount = ref(5)

// 路由标题映射
const routeTitles: Record<string, string> = {
  '/': '仪表盘',
  '/site-config': '站点配置',
  '/seo': 'SEO优化',
  '/product': '产品管理',
  '/tagged-product': '标签产品管理',
  '/attachment-manage': '附具管理',
  '/company-honor': '公司荣誉',
  '/background-manage': '背景管理',
  '/customer-cases': '客户案例',
  '/content': '文章发布',
  '/resource': '资源管理',
  '/category': '分类管理',
  '/online-messages': '在线留言',
  '/user-management': '用户管理',
  '/system': '系统设置'
}

const currentRouteName = computed(() => {
  return routeTitles[route.path] || route.meta?.title as string || '概览'
})

// 全局搜索
const handleSearch = () => {
  if (searchKeyword.value.trim()) {
    ElMessage.info(`搜索：${searchKeyword.value}`)
    // TODO: 实现全局搜索功能
  }
}

// 通知
const handleNotice = () => {
  router.push('/notices')
}

// 下拉菜单命令
const handleCommand = async (command: string) => {
  if (command === 'logout') {
    try {
      await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      localStorage.removeItem('adminToken')
      localStorage.removeItem('token')
      localStorage.removeItem('username')
      localStorage.removeItem('userInfo')
      ElMessage.success('退出成功')
      router.push('/login')
    } catch {
      // 取消退出
    }
  } else if (command === 'profile') {
    router.push('/profile')
  } else if (command === 'password') {
    router.push('/change-password')
  }
}

onMounted(() => {
  // 可以在这里获取未读消息数量
})
</script>

<style scoped>
.navbar {
  background-color: #fff;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  height: 60px;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  z-index: 1000;
}

.left-panel, .right-panel {
  display: flex;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  color: #2c3e50;
  margin-right: 40px;
}

.logo .title {
  margin-left: 10px;
  font-size: 18px;
  font-weight: bold;
  letter-spacing: 1px;
}

.breadcrumb {
  margin-left: 20px;
}

.search-box {
  margin-right: 30px;
  width: 220px;
}

.notice-badge {
  cursor: pointer;
  color: #606266;
}

.notice-badge:hover {
  color: var(--primary-color);
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  gap: 8px;
}

.username {
  font-size: 14px;
  color: #606266;
}

/* 响应式适配 */
@media (max-width: 1366px) {
  .navbar {
    padding: 0 16px;
    height: 55px;
  }

  .logo .title {
    font-size: 16px;
  }

  .logo {
    margin-right: 20px;
  }

  .search-box {
    width: 180px;
    margin-right: 20px;
  }

  .breadcrumb {
    margin-left: 10px;
  }

  .username {
    display: none;
  }
}

@media (max-width: 1280px) {
  .navbar {
    padding: 0 12px;
    height: 50px;
  }

  .logo .title {
    font-size: 14px;
  }

  .search-box {
    width: 150px;
  }
}
</style>
