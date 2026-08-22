<!--
  后台顶部业务导航组件。
  导航区优先迁移为 Arco Design Vue，业务状态、路由和站点切换逻辑保持不变。
-->
<template>
  <header class="topbar">
    <div class="brand-area">
      <img src="/src/assets/logo.png" alt="Logo" class="brand-logo" />
      <span class="brand-title">管理后台</span>
      <a-button
        class="site-select-button"
        type="outline"
        status="warning"
        size="small"
        :loading="siteLoading"
        @click="openSiteDialog"
      >
        {{ currentSite?.siteName || '站点选择' }}
      </a-button>
    </div>

    <div class="navigation-area">
      <a-menu
        class="top-navigation"
        mode="horizontal"
        :selected-keys="selectedTopKeys"
        @menu-item-click="handleMenuItemClick"
      >
        <a-menu-item key="home">
          <template #icon><icon-dashboard /></template>
          首页
        </a-menu-item>
        <a-menu-item v-for="item in menuStore.menus" :key="item.id">
          <template #icon><component :is="getNavigationIcon(item.icon)" /></template>
          {{ item.name }}
        </a-menu-item>
      </a-menu>

      <a-dropdown @select="handleUserAction">
        <a-button class="user-trigger" type="text">
          <template #icon><icon-user /></template>
          管理员
        </a-button>
        <template #content>
          <a-doption value="profile" disabled>个人中心</a-doption>
          <a-doption value="logout">
            <template #icon><icon-poweroff /></template>
            退出登录
          </a-doption>
        </template>
      </a-dropdown>
    </div>

    <a-modal
      v-model:visible="siteDialogVisible"
      title="选择站点"
      :width="720"
      :footer="false"
      :mask-closable="false"
      :esc-to-close="false"
      unmount-on-close
    >
      <a-table
        :data="sites"
        :loading="siteLoading || categoryLoading"
        :pagination="false"
        :scroll="{ y: 460 }"
        row-key="id"
        :bordered="{ wrapper: true, cell: true }"
      >
        <template #columns>
          <a-table-column title="站点名称" data-index="siteName" :width="180" />
          <a-table-column title="关联分类" :width="330">
            <template #cell="{ record }">
              <div v-if="getCategoryNames(record).length" class="category-tags">
                <a-tag
                  v-for="(categoryName, categoryIndex) in getCategoryNames(record)"
                  :key="`${record.id}-${categoryIndex}`"
                  size="small"
                  color="arcoblue"
                >
                  {{ categoryName }}
                </a-tag>
              </div>
              <span v-else class="empty-category">未关联分类</span>
            </template>
          </a-table-column>
          <a-table-column title="操作" :width="110" align="center">
            <template #cell="{ record }">
              <a-button v-if="record.id === currentSiteId" type="outline" size="mini" disabled>
                当前站点
              </a-button>
              <a-button
                v-else
                type="primary"
                size="mini"
                :disabled="record.status === 0"
                @click="handleSiteSelect(record)"
              >
                {{ record.status === 0 ? '已禁用' : '选择' }}
              </a-button>
            </template>
          </a-table-column>
        </template>
      </a-table>
    </a-modal>
  </header>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import { Message, Modal } from '@arco-design/web-vue'
import { IconDashboard, IconPoweroff, IconUser } from '@arco-design/web-vue/es/icon'
import { useLayoutStore } from '@/store/modules/layout'
import { useMenuStore } from '@/store/modules/menu'
import { useSiteStore } from '@/store/modules/site'
import { getCategoryTree, type ApiResponse, type Category } from '@/api/category'
import type { SiteInfo } from '@/api/site'
import type { TopMenu } from '@/types/menu'
import { arcoNavigationIcons, defaultNavigationIcon } from '@/utils/arco-navigation-icons'

const router = useRouter()
const route = useRoute()
const menuStore = useMenuStore()
const layoutStore = useLayoutStore()
const siteStore = useSiteStore()
const { sites, currentSiteId, currentSite, loading: siteLoading } = storeToRefs(siteStore)
const siteDialogVisible = ref(false)
const categoryLoading = ref(false)
const categories = ref<Category[]>([])

const selectedTopKeys = computed(() => {
  if (route.path === '/') return ['home']
  return menuStore.activeTopMenuId ? [menuStore.activeTopMenuId] : []
})

const categoryNameMap = computed(() => {
  const result = new Map<number, string>()
  const collect = (nodes: Category[]) => {
    nodes.forEach((category) => {
      if (typeof category.id === 'number') result.set(category.id, category.name)
      if (category.children?.length) collect(category.children)
    })
  }
  collect(categories.value)
  return result
})

const getNavigationIcon = (icon?: string) => (
  icon ? arcoNavigationIcons[icon] || defaultNavigationIcon : defaultNavigationIcon
)

const fetchCategories = async () => {
  if (categories.value.length) return
  categoryLoading.value = true
  try {
    const response = await getCategoryTree() as unknown as ApiResponse<Category[]>
    if (response.code === 200) categories.value = response.data || []
  } catch (error) {
    console.error('获取分类列表失败:', error)
    Message.error('关联分类加载失败')
  } finally {
    categoryLoading.value = false
  }
}

const getCategoryNames = (site: SiteInfo) => (
  (site.categoryIds || []).map((categoryId) => (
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
  Message.success(`已切换到${site.siteName}`)
}

const goHome = () => {
  if (route.path !== '/') router.push('/')
}

const handleTopMenuClick = (menu: TopMenu) => {
  const targetPath = menu.children?.[0]?.path
  if (targetPath && targetPath !== route.path) router.push(targetPath)
}

const handleMenuItemClick = (key: string) => {
  if (key === 'home') {
    goHome()
    return
  }
  const targetMenu = menuStore.menus.find((menu) => menu.id === key)
  if (targetMenu) handleTopMenuClick(targetMenu)
}

const logout = () => {
  Modal.warning({
    title: '退出登录',
    content: '确定要退出登录吗？',
    hideCancel: false,
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      localStorage.removeItem('token')
      localStorage.removeItem('adminToken')
      sessionStorage.clear()
      menuStore.setActiveTopMenu(null)
      layoutStore.setSidebarVisible(true)
      router.push('/login')
    },
  })
}

const handleUserAction = (value: string | number | Record<string, unknown>) => {
  if (value === 'logout') logout()
}

onMounted(() => {
  siteStore.fetchSites()
})
</script>

<style scoped>
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 64px;
  padding: 0 20px;
  background: var(--color-bg-2);
  border-bottom: 1px solid var(--color-border-2);
  box-shadow: 0 1px 2px rgb(0 0 0 / 3%);
}

.brand-area,
.navigation-area {
  display: flex;
  align-items: center;
}

.brand-area {
  min-width: max-content;
  gap: 10px;
}

.brand-logo {
  width: 34px;
  height: 34px;
  object-fit: contain;
}

.brand-title {
  color: var(--color-text-1);
  font-size: 17px;
  font-weight: 600;
  letter-spacing: 0.2px;
}

.site-select-button {
  margin-left: 4px;
}

.navigation-area {
  min-width: 0;
  gap: 8px;
}

.top-navigation {
  flex: 1;
  min-width: 0;
  background: transparent;
  border-bottom: 0;
}

:deep(.top-navigation .arco-menu-item) {
  height: 64px;
  line-height: 64px;
  padding: 0 12px;
  font-size: 14px;
}

:deep(.top-navigation .arco-menu-icon) {
  margin-right: 6px;
}

.user-trigger {
  color: var(--color-text-2);
  font-weight: 500;
}

.category-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px 0;
}

.empty-category {
  color: var(--color-text-3);
  font-size: 12px;
}

@media (max-width: 1280px) {
  .topbar {
    padding: 0 12px;
  }

  .site-select-button {
    display: none;
  }

  :deep(.top-navigation .arco-menu-item) {
    padding: 0 8px;
  }
}
</style>
