<!--
  后台顶部业务导航组件。
  展示一级业务分区、当前站点和用户入口，并在切换分区时跳转到默认子页面。
  菜单来源于统一配置，选中状态由菜单 store 保存。
-->
<template>
  <div class="topbar">
    <div class="logo">
      <img src="/src/assets/logo.png" alt="Logo" class="logo-img" />
      <span class="logo-text" style="color: #000000">管理后台</span>
      <el-button
          class="site-select-button"
          type="warning"
          size="small"
          :loading="siteLoading"
          @click="openSiteDialog"
      >
        {{ currentSite?.siteName || '站点选择' }}
      </el-button>
    </div>
    <div class="right-area">

      <!-- 新增首页菜单 -->
      <div class="home-menu">
        <div
            class="nav-item home-item"
            :class="{ active: isHomeActive }"
            @click="goHome"
        >
          <el-icon><Odometer /></el-icon>
          <span>首页</span>
        </div>
      </div>

      <div class="nav-menu">
        <div
            v-for="item in menuStore.menus"
            :key="item.id"
            class="nav-item"
            :class="{ active: menuStore.activeTopMenuId === item.id }"
            @click="handleTopMenuClick(item)"
        >
          <el-icon><component :is="item.icon" /></el-icon>
          <span>{{ item.name }}</span>
        </div>
      </div>

      <div class="user-info">
        <el-dropdown>
          <div class="user-avatar">
            <el-icon><User /></el-icon>
            <span>管理员</span>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item>个人中心</el-dropdown-item>
              <el-dropdown-item divided @click="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <el-dialog
        v-model="siteDialogVisible"
        title="选择站点"
        width="720px"
        append-to-body
        :close-on-click-modal="false"
        :close-on-press-escape="false"
    >
      <el-table
          :data="sites"
          v-loading="siteLoading || categoryLoading"
          border
          stripe
          max-height="460"
          empty-text="暂无站点"
      >
        <el-table-column prop="siteName" label="站点名称" min-width="180" />
        <el-table-column label="关联分类" min-width="330">
          <template #default="{ row }">
            <div v-if="getCategoryNames(row).length" class="category-tags">
              <el-tag
                  v-for="(categoryName, categoryIndex) in getCategoryNames(row)"
                  :key="`${row.id}-${categoryIndex}`"
                  size="small"
                  type="info"
              >
                {{ categoryName }}
              </el-tag>
            </div>
            <span v-else class="empty-category">未关联分类</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="110" align="center">
          <template #default="{ row }">
            <el-button
                v-if="row.id === currentSiteId"
                type="success"
                size="small"
                disabled
            >
              当前站点
            </el-button>
            <el-button
                v-else
                type="warning"
                size="small"
                :disabled="row.status === 0"
                @click="handleSiteSelect(row)"
            >
              {{ row.status === 0 ? '已禁用' : '选择' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter, useRoute } from 'vue-router'
import { useMenuStore } from '@/store/modules/menu'
import { useLayoutStore } from '@/store/modules/layout'
import { useSiteStore } from '@/store/modules/site'
import { Odometer, User } from '@element-plus/icons-vue'
import type { TopMenu } from '@/types/menu'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getCategoryTree, type ApiResponse, type Category } from '@/api/category'
import type { SiteInfo } from '@/api/site'


const router = useRouter()
const route = useRoute()
const menuStore = useMenuStore()
const layoutStore = useLayoutStore()
const siteStore = useSiteStore()
const { sites, currentSiteId, currentSite, loading: siteLoading } = storeToRefs(siteStore)
const siteDialogVisible = ref(false)
const categoryLoading = ref(false)
const categories = ref<Category[]>([])

const isHomeActive = computed(() => route.path === '/')

const categoryNameMap = computed(() => {
  const result = new Map<number, string>()
  const collect = (nodes: Category[]) => {
    nodes.forEach(category => {
      if (typeof category.id === 'number') result.set(category.id, category.name)
      if (category.children?.length) collect(category.children)
    })
  }
  collect(categories.value)
  return result
})

const fetchCategories = async () => {
  if (categories.value.length) return
  categoryLoading.value = true
  try {
    const response = await getCategoryTree() as unknown as ApiResponse<Category[]>
    if (response.code === 200) {
      categories.value = response.data || []
    }
  } catch (error) {
    console.error('获取分类列表失败:', error)
    ElMessage.error('关联分类加载失败')
  } finally {
    categoryLoading.value = false
  }
}

const getCategoryNames = (site: SiteInfo) => (
  (site.categoryIds || []).map(categoryId => (
    categoryNameMap.value.get(categoryId) || `分类 ${categoryId}`
  ))
)

const openSiteDialog = async () => {
  siteDialogVisible.value = true
  await Promise.all([siteStore.fetchSites(), fetchCategories()])
}

const handleSiteSelect = (site: SiteInfo) => {
  if (!site.id || site.status === 0) return
  siteStore.setCurrentSite(site.id)
  siteDialogVisible.value = false
  ElMessage.success(`已切换到${site.siteName}`)
}

// 首页点击：隐藏侧边栏，清除一级菜单高亮
const goHome = () => {
  if (route.path === '/') return
  router.push('/')
}

// 一级菜单状态统一由 App 中的路由监听同步，避免点击和路由变化各刷新一次。
const handleTopMenuClick = (menu: TopMenu) => {
  const targetPath = menu.children?.[0]?.path
  if (!targetPath || targetPath === route.path) return
  router.push(targetPath)
}

// 退出登录
const logout = () => {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    // 清除存储
    localStorage.removeItem('token')
    localStorage.removeItem('adminToken')
    sessionStorage.clear()

    // 重置应用状态
    menuStore.setActiveTopMenu(null)
    layoutStore.setSidebarVisible(true)

    // 跳转登录页
    router.push('/login')
  }).catch(() => {})
}

onMounted(() => {
  siteStore.fetchSites()
})
</script>

<style scoped>
.topbar {
  height: 60px;
  flex-shrink: 0;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}
.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: bold;
  font-size: 18px;
  color: #409eff;
}
.logo-img {
  height: 32px;
}
.site-select-button {
  margin-left: 4px;
  font-weight: 400;
}
.category-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px 0;
}
.empty-category {
  color: #909399;
  font-size: 12px;
}
.right-area {
  display: flex;
  align-items: center;
  gap: 24px;
}
.nav-menu {
  display: flex;
  gap: 8px;
}
.nav-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 16px;
  height: 60px;
  cursor: pointer;
  transition: all 0.3s;
  border-bottom: 2px solid transparent;
  color: #606266;
}
.nav-item:hover {
  color: #e6a23c;
  background-color: #fdf6ec;
}
.nav-item.active {
  color: #e6a23c;
  border-bottom-color: #e6a23c;
}
.user-info {
  cursor: pointer;
  height: 60px;
  display: flex;
  align-items: center;
  padding: 0 12px;
  border-radius: 0;
  transition: all 0.3s;
  border-bottom: 2px solid transparent;
}
.user-info:hover {
  color: #409eff;
  background-color: #ecf5ff;
}
.user-avatar {
  display: flex;
  align-items: center;
  gap: 6px;
}
/* 确保下拉菜单的内容不受影响 */
:deep(.el-dropdown-menu) {
  margin-top: 4px;
}
</style>
