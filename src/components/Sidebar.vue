<!--
  后台侧边菜单组件。
  根据当前顶部业务分区展示子菜单，并同步高亮路由与折叠状态。
  文件前半部分保留了旧实现作为历史参考，实际生效的模板和脚本位于后半部分。
-->
<!--<template>-->
<!--  <el-aside :width="isCollapse ? '64px' : '200px'" class="sidebar">-->
<!--    <div class="logo-container">-->
<!--      <img v-if="!isCollapse" src="../assets/kaishi.png" alt="Logo" class="logo-img" />-->
<!--      <img v-else src="../assets/kaishi.png" alt="Logo" class="logo-icon" />-->
<!--    </div>-->

<!--    <el-menu-->
<!--        :default-active="activeMenu"-->
<!--        class="sidebar-menu"-->
<!--        router-->
<!--        :collapse="isCollapse"-->
<!--        :collapse-transition="false"-->
<!--        background-color="var(&#45;&#45;sidebar-bg)"-->
<!--        text-color="var(&#45;&#45;sidebar-text)"-->
<!--        active-text-color="var(&#45;&#45;sidebar-text-active)"-->
<!--    >-->
<!--      <el-menu-item index="/">-->
<!--        <el-icon><Odometer /></el-icon>-->
<!--        <span>首页</span>-->
<!--      </el-menu-item>-->

<!--      &lt;!&ndash; 站点运营 &ndash;&gt;-->
<!--      <el-sub-menu index="site">-->
<!--        <template #title>-->
<!--          <el-icon><Platform /></el-icon>-->
<!--          <span>站点运营</span>-->
<!--        </template>-->
<!--        <el-menu-item index="/site-config">-->
<!--          <el-icon><Setting /></el-icon>-->
<!--          <span>站点配置</span>-->
<!--        </el-menu-item>-->
<!--        <el-menu-item index="/seo">-->
<!--          <el-icon><Search /></el-icon>-->
<!--          <span>SEO 优化</span>-->
<!--        </el-menu-item>-->
<!--      </el-sub-menu>-->

<!--      &lt;!&ndash; 内容中心 &ndash;&gt;-->
<!--      <el-sub-menu index="content-manage">-->
<!--        <template #title>-->
<!--          <el-icon><Files /></el-icon>-->
<!--          <span>内容中心</span>-->
<!--        </template>-->
<!--        <el-menu-item index="/product">-->
<!--          <el-icon><Goods /></el-icon>-->
<!--          <span>产品管理</span>-->
<!--        </el-menu-item>-->
<!--        <el-menu-item index="/features">-->
<!--          <el-icon><Star /></el-icon>-->
<!--          <span>特色管理</span>-->
<!--        </el-menu-item>-->
<!--        <el-menu-item index="/navs">-->
<!--          <el-icon><Menu /></el-icon>-->
<!--          <span>导航管理</span>-->
<!--        </el-menu-item>-->
<!--        <el-menu-item index="/banners">-->
<!--          <el-icon><Picture /></el-icon>-->
<!--          <span>轮播管理</span>-->
<!--        </el-menu-item>-->
<!--        <el-menu-item index="/service">-->
<!--          <el-icon><Notebook  /></el-icon>-->
<!--          <span>服务支持</span>-->
<!--        </el-menu-item>-->
<!--        <el-menu-item index="/news-manage">-->
<!--          <el-icon><HelpFilled  /></el-icon>-->
<!--          <span>资讯管理</span>-->
<!--        </el-menu-item>-->
<!--        <el-menu-item index="/about">-->
<!--          <el-icon><InfoFilled /></el-icon>-->
<!--          <span>关于我们</span>-->
<!--        </el-menu-item>-->
<!--        <el-menu-item index="/content">-->
<!--          <el-icon><DocumentCopy /></el-icon>-->
<!--          <span>文章发布</span>-->
<!--        </el-menu-item>-->
<!--        <el-menu-item index="/resource">-->
<!--          <el-icon><Picture /></el-icon>-->
<!--          <span>资源管理</span>-->
<!--        </el-menu-item>-->
<!--      </el-sub-menu>-->

<!--      &lt;!&ndash; 分类管理 &ndash;&gt;-->
<!--      <el-sub-menu index="category">-->
<!--        <template #title>-->
<!--          <el-icon><Folder /></el-icon>-->
<!--          <span>分类管理</span>-->
<!--        </template>-->
<!--        <el-menu-item index="/category">-->
<!--          <el-icon><List /></el-icon>-->
<!--          <span>产品分类</span>-->
<!--        </el-menu-item>-->
<!--      </el-sub-menu>-->

<!--      &lt;!&ndash; 客户中心 &ndash;&gt;-->
<!--      <el-sub-menu index="customer-center">-->
<!--        <template #title>-->
<!--          <el-icon><Service /></el-icon>-->
<!--          <span>客户中心</span>-->
<!--        </template>-->
<!--        <el-menu-item index="/online-messages">-->
<!--          <el-icon><ChatLineRound /></el-icon>-->
<!--          <span>在线留言</span>-->
<!--        </el-menu-item>-->
<!--      </el-sub-menu>-->

<!--      &lt;!&ndash; 用户中心 &ndash;&gt;-->
<!--      <el-sub-menu index="user-center">-->
<!--        <template #title>-->
<!--          <el-icon><User /></el-icon>-->
<!--          <span>用户中心</span>-->
<!--        </template>-->
<!--        <el-menu-item index="/user-management">-->
<!--          <el-icon><UserFilled /></el-icon>-->
<!--          <span>用户管理</span>-->
<!--        </el-menu-item>-->
<!--      </el-sub-menu>-->

<!--      &lt;!&ndash; 系统设置 &ndash;&gt;-->
<!--      <el-menu-item index="/system">-->
<!--        <el-icon><Tools /></el-icon>-->
<!--        <span>系统设置</span>-->
<!--      </el-menu-item>-->
<!--    </el-menu>-->

<!--    &lt;!&ndash; 折叠按钮 &ndash;&gt;-->
<!--    <div class="collapse-btn" @click="toggleCollapse">-->
<!--      <el-icon><Fold v-if="!isCollapse" /><Expand v-else /></el-icon>-->
<!--    </div>-->
<!--  </el-aside>-->
<!--</template>-->

<!--<script setup lang="ts">-->
<!--import { ref, computed,onMounted, onUnmounted } from 'vue'-->
<!--import { useRoute } from 'vue-router'-->
<!--import {-->
<!--  Odometer, Setting, Goods, DocumentCopy, Search, Picture, Tools,-->
<!--  Platform, Files, Service, ChatLineRound, User, UserFilled, Folder, List,-->
<!--  Fold, Expand, Star, Menu, InfoFilled, HelpFilled,Notebook-->
<!--} from '@element-plus/icons-vue'-->

<!--const route = useRoute()-->
<!--const activeMenu = computed(() => route.path)-->
<!--const isCollapse = ref(false)-->

<!--const toggleCollapse = () => {-->
<!--  isCollapse.value = !isCollapse.value-->
<!--}-->

<!--// 响应式侧边栏宽度-->
<!--const asideWidth = ref('200px')-->

<!--const updateAsideWidth = () => {-->
<!--  const width = window.innerWidth-->
<!--  if (width <= 1280) {-->
<!--    asideWidth.value = '180px'-->
<!--  } else if (width <= 1366) {-->
<!--    asideWidth.value = '190px'-->
<!--  } else {-->
<!--    asideWidth.value = '200px'-->
<!--  }-->
<!--}-->

<!--onMounted(() => {-->
<!--  updateAsideWidth()-->
<!--  window.addEventListener('resize', updateAsideWidth)-->
<!--})-->

<!--onUnmounted(() => {-->
<!--  window.removeEventListener('resize', updateAsideWidth)-->
<!--})-->

<!--</script>-->

<!--<style scoped>-->
<!--.sidebar {-->
<!--  background: linear-gradient(180deg, var(&#45;&#45;sidebar-bg) 0%, var(&#45;&#45;sidebar-bg-dark) 100%);-->
<!--  height: 100%;-->
<!--  transition: width 0.3s ease;-->
<!--  overflow-x: hidden;-->
<!--  position: relative;-->
<!--  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);-->
<!--}-->

<!--@media (max-width: 1280px) {-->
<!--  .sidebar:not(.el-aside&#45;&#45;collapse) {-->
<!--    width: 180px !important;-->
<!--  }-->
<!--}-->

<!--.logo-container {-->
<!--  height: 60px;-->
<!--  display: flex;-->
<!--  align-items: center;-->
<!--  justify-content: center;-->
<!--  padding: 0 16px;-->
<!--  border-bottom: 1px solid rgba(255, 255, 255, 0.1);-->
<!--  margin-bottom: 16px;-->
<!--}-->

<!--.logo-img {-->
<!--  height: 32px;-->
<!--  width: auto;-->
<!--}-->

<!--.logo-icon {-->
<!--  height: 32px;-->
<!--  width: 32px;-->
<!--}-->

<!--.sidebar-menu {-->
<!--  border-right: none;-->
<!--  height: calc(100% - 120px);-->
<!--  overflow-y: auto;-->
<!--  overflow-x: hidden;-->

<!--  /* 自定义滚动条 */-->
<!--  &::-webkit-scrollbar {-->
<!--    width: 4px;-->
<!--  }-->

<!--  &::-webkit-scrollbar-track {-->
<!--    background: rgba(255, 255, 255, 0.1);-->
<!--  }-->

<!--  &::-webkit-scrollbar-thumb {-->
<!--    background: rgba(255, 255, 255, 0.3);-->
<!--    border-radius: 2px;-->
<!--  }-->
<!--}-->

<!--.sidebar-menu:not(.el-menu&#45;&#45;collapse) {-->
<!--  width: 200px;-->
<!--}-->

<!--:deep(.el-menu-item) {-->
<!--  height: 48px;-->
<!--  line-height: 48px;-->
<!--  margin: 4px 8px;-->
<!--  border-radius: 8px;-->
<!--  transition: all 0.3s;-->

<!--  &:hover {-->
<!--    background-color: var(&#45;&#45;sidebar-item-hover) !important;-->
<!--  }-->

<!--  &.is-active {-->
<!--    background: linear-gradient(90deg, var(&#45;&#45;primary-color-dark), var(&#45;&#45;primary-color)) !important;-->
<!--    color: white !important;-->

<!--    .el-icon {-->
<!--      color: white !important;-->
<!--    }-->
<!--  }-->
<!--}-->

<!--:deep(.el-sub-menu__title) {-->
<!--  height: 48px;-->
<!--  line-height: 48px;-->
<!--  margin: 4px 8px;-->
<!--  border-radius: 8px;-->
<!--  transition: all 0.3s;-->

<!--  &:hover {-->
<!--    background-color: var(&#45;&#45;sidebar-item-hover) !important;-->
<!--  }-->
<!--}-->

<!--:deep(.el-menu&#45;&#45;collapse) {-->
<!--  width: 64px;-->

<!--  .el-menu-item, .el-sub-menu__title {-->
<!--    justify-content: center;-->
<!--    padding: 0 !important;-->

<!--    span {-->
<!--      display: none;-->
<!--    }-->

<!--    .el-icon {-->
<!--      margin: 0;-->
<!--    }-->
<!--  }-->
<!--}-->

<!--.collapse-btn {-->
<!--  position: absolute;-->
<!--  bottom: 20px;-->
<!--  left: 50%;-->
<!--  transform: translateX(-50%);-->
<!--  width: 36px;-->
<!--  height: 36px;-->
<!--  display: flex;-->
<!--  align-items: center;-->
<!--  justify-content: center;-->
<!--  background-color: var(&#45;&#45;sidebar-item-hover);-->
<!--  border-radius: 50%;-->
<!--  cursor: pointer;-->
<!--  transition: all 0.3s;-->
<!--  color: var(&#45;&#45;sidebar-text);-->

<!--  &:hover {-->
<!--    background-color: var(&#45;&#45;primary-color);-->
<!--    color: white;-->
<!--  }-->
<!--}-->
<!--</style>-->








<template>
  <div class="sidebar" :class="{ collapsed: isCollapse }">
    <div class="sidebar-content">
      <!-- 加载中状态 -->
      <div v-if="menuStore.loading" class="sidebar-loading">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span v-if="!isCollapse">加载菜单...</span>
      </div>

      <!-- 菜单 -->
      <el-menu
          v-else
          :default-active="currentPath"
          :collapse="isCollapse"
          :collapse-transition="false"
          router
          background-color="transparent"
          text-color="#606266"
          active-text-color="#e6a23c"
      >
        <el-menu-item
            v-for="item in currentChildren"
            :key="item.id"
            :index="item.path"
            v-memo="[item.id, currentPath]"
        >
          <el-icon><component :is="item.icon" /></el-icon>
          <template #title>
            <span>{{ item.name }}</span>
          </template>
        </el-menu-item>
      </el-menu>
    </div>
    <div class="sidebar-footer">
      <el-button
          :icon="isCollapse ? 'Expand' : 'Fold'"
          @click="toggleCollapse"
          text
          class="footer-btn"
      >
        <span v-if="!isCollapse">收起菜单</span>
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useMenuStore } from '@/store/modules/menu'
import { useLayoutStore } from '@/store/modules/layout'
import { Loading } from '@element-plus/icons-vue'

const route = useRoute()
const menuStore = useMenuStore()
const layoutStore = useLayoutStore()

const currentChildren = computed(() => {
  if (route.path === '/') return []
  return menuStore.getCurrentChildren()
})
const currentPath = computed(() => route.path)
const isCollapse = computed(() => layoutStore.sidebarCollapsed)

const toggleCollapse = () => {
  layoutStore.toggleSidebarCollapsed()
}
</script>

<style scoped>
.sidebar {
  width: 180px;
  background-color: #f5f7fa;
  height: 100%;
  transition: width 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  overflow-x: hidden;
  overflow-y: auto;
  border-right: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

/* 折叠状态宽度 */
.sidebar.collapsed {
  width: 64px;
}

/* 内容区域滚动条（仅展开时显示） */
.sidebar-content {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 12px 0;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

/* 折叠时隐藏滚动条（美观） */
.sidebar.collapsed .sidebar-content {
  overflow-y: visible;
}

/* 底部按钮容器 */
.sidebar-footer {
  padding: 16px 12px;
  border-top: 1px solid #e4e7ed;
  background-color: #fafbfc;
  transition: all 0.3s;
}

/* 折叠时底部按钮内边距调整 */
.sidebar.collapsed .sidebar-footer {
  padding: 16px 8px;
}

/* 按钮样式 */
.footer-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 8px;
  transition: all 0.2s;
}

/* 折叠时按钮图标居中，文字隐藏 */
.sidebar.collapsed .footer-btn span {
  display: none;
}
.sidebar.collapsed .footer-btn .el-icon {
  margin: 0;
  font-size: 18px;
}

/* 菜单基础样式 */
.el-menu {
  border-right: none;
  background-color: transparent !important;
}

/* 菜单项样式（展开与折叠共用） */
:deep(.el-menu-item) {
  height: 44px;
  line-height: 44px;
  margin: 4px 8px;
  border-radius: 10px;
  transition: all 0.2s;
  font-size: 14px;
  position: relative;
}

/* 图标与文字间距 */
:deep(.el-menu-item .el-icon) {
  margin-right: 8px;
  font-size: 18px;
}

/* 激活状态：左侧品牌橙色条 + 浅橙背景 + 字体加粗 */
:deep(.el-menu-item.is-active) {
  background-color: #fdf3e6 !important;
  color: #d98a1d !important;
  font-weight: 600;
  border-left: 3px solid #e6a23c;
}

/* 悬停效果 */
:deep(.el-menu-item:hover) {
  background-color: #fdf6ec !important;
  color: #d98a1d !important;
}

/* 折叠状态样式 */
.sidebar.collapsed :deep(.el-menu-item) {
  justify-content: center;
  padding: 0 !important;
  margin: 6px auto;
  width: 40px;
  height: 40px;
  line-height: 40px;
  border-radius: 12px;
}

.sidebar.collapsed :deep(.el-menu-item .el-icon) {
  margin: 0;
  font-size: 20px;
}

.sidebar.collapsed :deep(.el-menu-item span) {
  display: none;
}

/* 隐藏滚动条，保留滚轮和触控滚动能力 */
.sidebar::-webkit-scrollbar,
.sidebar-content::-webkit-scrollbar {
  display: none;
}

/* 加载动画样式 */
.sidebar-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: #909399;
  font-size: 14px;
}
.sidebar-loading .el-icon {
  font-size: 24px;
  margin-bottom: 8px;
}
.sidebar.collapsed .sidebar-loading .el-icon {
  margin-bottom: 0;
}
.sidebar.collapsed .sidebar-loading span {
  display: none;
}
</style>
