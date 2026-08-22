<!--
  后台首页。
  展示常用入口、概览卡片和示例数据，并提供跳转到各管理模块的快捷操作。
  当前页面中的静态统计仅用于界面展示，真实统计接入后应替换为接口数据。
-->
<template>
  <div class="dashboard-container">
    <!-- 欢迎区域 -->
    <div class="welcome-section">
      <div class="welcome-header">
        <div class="welcome-title">
          <h2>欢迎回来，{{ username }}</h2>
          <p>今天是 {{ currentDate }}，祝您工作愉快！</p>
        </div>
        <div class="welcome-actions">
          <el-button type="primary" plain @click="handleViewProfile">
            <el-icon>
              <User/>
            </el-icon>
            个人中心
          </el-button>
          <el-button @click="handleLogout">
            <el-icon>
              <SwitchButton/>
            </el-icon>
            退出登录
          </el-button>
        </div>
      </div>
    </div>

    <!-- 我的产品 -->
    <el-card shadow="hover" class="product-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">产品中心</span>
          <el-button link type="primary" @click="handleViewAllProducts">查看全部</el-button>
        </div>
      </template>
      <div class="product-list">
        <div class="product-item" v-for="product in products" :key="product.name">
          <div class="product-icon" :style="{ backgroundColor: product.color }">
            <el-icon :size="24">
              <component :is="product.icon"/>
            </el-icon>
          </div>
          <div class="product-info">
            <div class="product-name">{{ product.name }}</div>
            <div class="product-status" :class="product.statusClass">{{ product.status }}</div>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 资源管理 -->
    <el-row :gutter="20" class="overview-row">
      <!-- 资源管理模块 -->
      <el-col :span="8">
        <el-card shadow="hover" class="material-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><Picture/></el-icon>
                资源管理
              </span>
              <el-button link type="primary" @click="handleGoToMaterial">管理素材</el-button>
            </div>
          </template>
          <div class="material-stats">
            <div class="stat-item">
              <div class="stat-number">{{ materialStats.images }}</div>
              <div class="stat-label">图片素材</div>
            </div>
            <div class="stat-item">
              <div class="stat-number">{{ materialStats.videos }}</div>
              <div class="stat-label">视频素材</div>
            </div>
            <div class="stat-item">
              <div class="stat-number">{{ materialStats.totalSize }}</div>
              <div class="stat-label">总容量</div>
            </div>
          </div>
          <div class="material-actions">
            <el-button size="small" type="primary" plain @click="handleUploadMaterial">
              <el-icon>
                <Upload/>
              </el-icon>
              上传素材
            </el-button>
            <el-button size="small" plain @click="handleGoToMaterial">
              素材列表
            </el-button>
          </div>
        </el-card>
      </el-col>

      <!-- 最近改动（操作日志） -->
      <el-col :span="16">
        <el-card shadow="hover" class="log-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><List/></el-icon>
                最近改动
              </span>
              <el-button link type="primary" @click="handleViewAllLogs">查看全部</el-button>
            </div>
          </template>
          <div class="log-list">
            <div v-for="log in operationLogs" :key="log.id" class="log-item">
              <div class="log-icon" :class="log.type">
                <el-icon>
                  <component :is="getLogIcon(log.type)"/>
                </el-icon>
              </div>
              <div class="log-content">
                <div class="log-title">{{ log.title }}</div>
                <div class="log-desc">{{ log.description }}</div>
              </div>
              <div class="log-time">{{ formatRelativeTime(log.createTime) }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 公告列表 -->
    <el-row :gutter="20" class="notice-row">
      <el-col :span="24">
        <el-card shadow="hover" class="notice-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><Bell/></el-icon>
                公告
              </span>
              <el-button link type="primary" @click="handleViewAllNotices">全部公告</el-button>
            </div>
          </template>
          <div class="notice-list">
            <div v-for="notice in notices" :key="notice.id" class="notice-item" @click="handleViewNotice(notice)">
              <div class="notice-title">
                <span class="notice-dot"></span>
                <span class="notice-name">{{ notice.title }}</span>
              </div>
              <div class="notice-date">{{ notice.date }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import {ref, onMounted} from 'vue'
import {useRouter} from 'vue-router'
import {ElMessage, ElMessageBox} from 'element-plus'
import {User, SwitchButton, Bell, Picture, Upload, List} from '@element-plus/icons-vue'

const router = useRouter()
const username = ref('超级管理员')

// 当前日期
const currentDate = ref('')

// 我的产品
const products = ref([
  {name: '产品管理', icon: 'Monitor', color: '#5a5e66', status: '测试中', statusClass: 'status-active'},
  {name: '资讯管理', icon: 'Link', color: '#5a5e66', status: '开发中', statusClass: 'status-warning'},
  {name: '素材管理', icon: 'Promotion', color: '#5a5e66', status: '开发中', statusClass: 'status-warning'},
  {name: '设置管理', icon: 'Medal', color: '#5a5e66', status: '开发中', statusClass: 'status-warning'}
])

// 资源管理统计
const materialStats = ref({
  images: 128,
  videos: 24,
  totalSize: '2.4GB'
})

// 操作日志（最近改动）
const operationLogs = ref([
  {
    id: 1,
    type: 'edit',
    title: '编辑产品信息',
    description: '管理员修改了「紧凑型挖掘机」产品详情',
    createTime: '2026-06-04T10:30:00'
  },
  {
    id: 2,
    type: 'add',
    title: '新增站点',
    description: '超级管理员新增了「挖机产品站」',
    createTime: '2026-06-04T09:15:00'
  },
  {
    id: 3,
    type: 'delete',
    title: '删除分类',
    description: '删除了「测试分类」及关联产品',
    createTime: '2026-06-03T16:45:00'
  },
  {
    id: 4,
    type: 'upload',
    title: '上传素材',
    description: '上传了3张产品图片到资源管理',
    createTime: '2026-06-03T14:20:00'
  },
  {
    id: 5,
    type: 'publish',
    title: '发布产品',
    description: '发布了新产品「ZL956装载机」',
    createTime: '2026-06-03T11:00:00'
  }
])

// 公告列表
const notices = ref([
  {id: 1, title: '2026年6月产品升级内容', date: '2026-06-01'},
  {id: 2, title: '2026年5月产品升级内容', date: '2026-05-01'},
  {id: 3, title: '2026年4月产品升级内容', date: '2026-04-01'},
  {id: 4, title: '2026年3月产品升级内容', date: '2026-03-01'},
  {id: 5, title: '2026年2月产品升级内容', date: '2026-02-01'},
  {id: 6, title: '2026年1月产品升级内容', date: '2026-01-01'},
  {id: 7, title: '2025年12月产品升级内容', date: '2025-12-01'},
  {id: 8, title: '2025年11月产品升级内容', date: '2025-11-01'}
])

// 获取日志图标
const getLogIcon = (type: string) => {
  switch (type) {
    case 'edit':
      return 'Edit'
    case 'add':
      return 'Plus'
    case 'delete':
      return 'Delete'
    case 'upload':
      return 'Upload'
    case 'publish':
      return 'Promotion'
    default:
      return 'List'
  }
}

// 格式化相对时间
const formatRelativeTime = (timeStr: string) => {
  const now = new Date()
  const time = new Date(timeStr)
  const diff = now.getTime() - time.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  return `${days}天前`
}

// 格式化当前日期
const formatDate = () => {
  const date = new Date()
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  const weekday = weekdays[date.getDay()]
  currentDate.value = `${year}年${month}月${day}日 ${weekday}`
}

// 查看个人中心
const handleViewProfile = () => {
  router.push('/profile')
}

// 退出登录
const handleLogout = async () => {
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
}

// 查看全部产品
const handleViewAllProducts = () => {
  router.push('/product')
}

// 前往资源管理
const handleGoToMaterial = () => {
  router.push('/material')
}

// 上传素材
const handleUploadMaterial = () => {
  router.push('/material?action=upload')
}

// 查看全部日志
const handleViewAllLogs = () => {
  router.push('/operation-log')
}

// 查看全部公告
const handleViewAllNotices = () => {
  router.push('/notices')
}

// 查看公告详情
const handleViewNotice = (notice: any) => {
  ElMessage.info(`查看公告：${notice.title}`)
}

onMounted(() => {
  formatDate()
})
</script>

<style scoped>
.dashboard-container {
  background-color: var(--bg-color);
  min-height: 100%;
}

/* 欢迎区域 - 紧凑 */
.welcome-section {
  background: linear-gradient(135deg, #3a3f44 0%, #2c2e33 100%);
  border-radius: 12px;
  padding: 16px 20px; /* 从24px 32px减小 */
  margin-bottom: 16px; /* 从20px减小 */
  color: #fff;
}

.welcome-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.welcome-title h2 {
  margin: 0 0 4px 0; /* 从8px减小 */
  font-size: 18px; /* 略微减小 */
}

.welcome-title p {
  margin: 0;
  font-size: 13px;
}

/* 卡片通用样式 - 减小头部内边距 */
:deep(.el-card__header) {
  padding: 12px 16px; /* 从16px 20px减小 */
  border-bottom: 1px solid #e8eef2;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 15px; /* 从16px减小 */
  font-weight: 600;
  color: #2c2e33;
  display: flex;
  align-items: center;
  gap: 6px;
}

/* 我的产品卡片 */
.product-card {
  margin-bottom: 16px; /* 从20px减小 */
  border-radius: 12px;
}

.product-list {
  display: flex;
  gap: 16px; /* 从24px减小 */
  flex-wrap: wrap;
}

.product-item {
  display: flex;
  align-items: center;
  gap: 10px; /* 从12px减小 */
  flex: 1;
  min-width: 160px;
  padding: 8px 12px; /* 从12px减小 */
  background-color: #f8f9fa;
  border-radius: 8px;
}

.product-icon {
  width: 40px; /* 从48px减小 */
  height: 40px;
  border-radius: 10px;
}

.product-icon .el-icon {
  font-size: 20px !important;
}

.product-name {
  font-size: 13px; /* 略小 */
}

.product-status {
  font-size: 11px;
  padding: 1px 6px;
}

/* 资源管理 + 最近改动区域 */
.overview-row {
  margin-bottom: 16px;
}

.material-card,
.log-card {
  border-radius: 12px;
  height: 100%;
}

.material-stats {
  display: flex;
  justify-content: space-around;
  padding: 12px 0; /* 从20px 0减小 */
  text-align: center;
}

.stat-number {
  font-size: 24px; /* 从28px减小 */
}

.stat-label {
  font-size: 12px;
  margin-top: 6px;
}

.material-actions {
  display: flex;
  gap: 10px;
  padding: 12px 0 6px; /* 减小上内边距 */
  border-top: 1px solid #e8eef2;
}

/* 最近改动日志 */
.log-list {
  max-height: 300px; /* 略微减小 */
  overflow-y: auto;
}

.log-item {
  display: flex;
  align-items: center;
  gap: 12px; /* 从16px减小 */
  padding: 10px 0; /* 从14px 0减小 */
  border-bottom: 1px solid #f0f0f0;
}

.log-icon {
  width: 34px; /* 从40px减小 */
  height: 34px;
  font-size: 16px;
}

.log-title {
  font-size: 13px;
  margin-bottom: 2px;
}

.log-desc {
  font-size: 11px;
}

.log-time {
  font-size: 11px;
}

/* 公告 */
.notice-row {
  margin-bottom: 16px;
}

.notice-item {
  padding: 10px 0; /* 从12px 0减小 */
}

.notice-name {
  font-size: 13px;
}

.notice-date {
  font-size: 11px;
}

/* 响应式微调 */
@media (max-width: 1366px) {
  .dashboard-container {
    padding: 10px;
  }
  .welcome-section {
    padding: 12px 16px;
  }
  .product-item {
    min-width: 140px;
    padding: 6px 10px;
  }
}

@media (max-width: 1280px) {
  .dashboard-container {
    padding: 8px;
  }
  .product-list {
    gap: 12px;
  }
}
</style>
