<!--
  应用根组件。
  负责组合顶部栏、侧边栏和路由页面，并根据登录页等特殊路由切换整体布局。
  这里只处理全局外壳；具体业务数据应留在对应页面或 Pinia store 中。
-->
<!--<script setup lang="ts">-->
<!--import { computed, onMounted, onUnmounted } from 'vue'-->
<!--import { useRoute } from 'vue-router'-->
<!--import Navbar from './components/Navbar.vue'-->
<!--import Sidebar from './components/Sidebar.vue'-->

<!--const route = useRoute()-->
<!--const isLoginPage = computed(() => route.path === '/login')-->

<!--// 窗口大小变化时触发-->
<!--const handleResize = () => {-->
<!--  // 可以在这里处理窗口大小变化逻辑-->
<!--  const event = new CustomEvent('window-resize', { detail: window.innerWidth })-->
<!--  window.dispatchEvent(event)-->
<!--}-->

<!--onMounted(() => {-->
<!--  window.addEventListener('resize', handleResize)-->
<!--})-->

<!--onUnmounted(() => {-->
<!--  window.removeEventListener('resize', handleResize)-->
<!--})-->
<!--</script>-->

<!--<template>-->
<!--  <div class="app-wrapper">-->
<!--    <template v-if="isLoginPage">-->
<!--      <router-view />-->
<!--    </template>-->
<!--    <template v-else>-->
<!--      <el-container class="layout-container">-->
<!--        <Sidebar />-->
<!--        <el-container direction="vertical" class="main-wrapper">-->
<!--          <Navbar />-->
<!--          <el-main class="main-content">-->
<!--            <router-view v-slot="{ Component }">-->
<!--              <transition name="fade" mode="out-in">-->
<!--                <component :is="Component" />-->
<!--              </transition>-->
<!--            </router-view>-->
<!--          </el-main>-->
<!--        </el-container>-->
<!--      </el-container>-->
<!--    </template>-->
<!--  </div>-->
<!--</template>-->

<!--<style>-->
<!--* {-->
<!--  margin: 0;-->
<!--  padding: 0;-->
<!--  box-sizing: border-box;-->
<!--}-->

<!--.app-wrapper {-->
<!--  height: 100vh;-->
<!--  width: 100vw;-->
<!--  overflow: hidden;-->
<!--}-->

<!--.layout-container {-->
<!--  height: 100%;-->
<!--}-->

<!--.main-wrapper {-->
<!--  flex: 1;-->
<!--  display: flex;-->
<!--  flex-direction: column;-->
<!--  overflow: hidden;-->
<!--}-->

<!--.main-content {-->
<!--  flex: 1;-->
<!--  background-color: var(&#45;&#45;bg-color, #f0f2f5);-->
<!--  padding: 20px;-->
<!--  overflow-y: auto;-->
<!--}-->

<!--/* 页面切换动画 */-->
<!--.fade-enter-active,-->
<!--.fade-leave-active {-->
<!--  transition: opacity 0.2s ease;-->
<!--}-->

<!--.fade-enter-from,-->
<!--.fade-leave-to {-->
<!--  opacity: 0;-->
<!--}-->

<!--/* 响应式适配 */-->
<!--@media (max-width: 1366px) {-->
<!--  .main-content {-->
<!--    padding: 16px;-->
<!--  }-->
<!--}-->

<!--@media (max-width: 1280px) {-->
<!--  .main-content {-->
<!--    padding: 12px;-->
<!--  }-->
<!--}-->

<!--/* 自定义滚动条（可选，使用浏览器默认） */-->
<!--.main-content::-webkit-scrollbar {-->
<!--  width: 6px;-->
<!--  height: 6px;-->
<!--}-->

<!--.main-content::-webkit-scrollbar-track {-->
<!--  background: #e8eef2;-->
<!--  border-radius: 3px;-->
<!--}-->

<!--.main-content::-webkit-scrollbar-thumb {-->
<!--  background: #c0c4cc;-->
<!--  border-radius: 3px;-->
<!--}-->

<!--.main-content::-webkit-scrollbar-thumb:hover {-->
<!--  background: #909399;-->
<!--}-->
<!--</style>-->


<template>
  <div v-if="isLoginPage" class="login-wrapper">
    <router-view />
  </div>
  <div v-else class="app">
    <Topbar />
    <div class="main-layout">
      <!-- 仅根据 sidebarVisible 决定是否渲染侧边栏 -->
      <Sidebar v-if="sidebarVisible" />
      <div class="content" :class="{ 'full-width': !sidebarVisible }">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useLayoutStore } from '@/store/modules/layout'
import { useMenuStore } from '@/store/modules/menu'
import Topbar from '@/components/Topbar.vue'
import Sidebar from '@/components/Sidebar.vue'

const route = useRoute()
const layoutStore = useLayoutStore()
const menuStore = useMenuStore()
const sidebarVisible = computed(() => layoutStore.sidebarVisible)
const isLoginPage = computed(() => route.path === '/login')

const syncNavigationState = () => {
  if (route.path === '/') {
    menuStore.setActiveTopMenu(null)
    layoutStore.setSidebarVisible(false)
    return
  }

  menuStore.syncActiveTopMenu(route.path)
  layoutStore.setSidebarVisible(true)
}

onMounted(async () => {
  await menuStore.fetchMenus()
  syncNavigationState()
})

watch(() => route.path, syncNavigationState)
</script>

<style>
.el-message.image-upload-request-message {
  --el-message-bg-color: #409eff;
  --el-message-border-color: #409eff;
  --el-message-text-color: #fff;
  background-color: #409eff;
  border-color: #409eff;
}

.el-message.image-upload-request-message .el-message__icon,
.el-message.image-upload-request-message .el-message__content {
  color: #fff;
}

.login-wrapper {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

/* 原有样式 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
html, body, #app {
  width: 100%;
  height: 100%;
  overflow: hidden;
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}
.app {
  width: 100%;
  height: 100%;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.main-layout {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  overflow: hidden;
}
.content {
  flex: 1;
  min-width: 0;
  min-height: 0;
  height: 100%;
  overflow: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
  padding: 20px;
  background-color: #f0f2f5;
  transition: margin-left 0.3s;
}
.content::-webkit-scrollbar {
  display: none;
}
.content.full-width {
  margin-left: 0;
}

/* 带分页的列表页始终限制在内容区高度内 */
.viewport-page {
  height: 100%;
  min-height: 0 !important;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.viewport-page > .el-card {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  margin-bottom: 0;
}
.viewport-page > .search-card {
  flex: 0 0 auto;
  margin-bottom: 20px;
}
.viewport-page > .el-card > .el-card__header {
  flex: 0 0 auto;
}
.viewport-page > .el-card > .el-card__body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.viewport-page .viewport-table {
  flex: 1;
  min-height: 0;
}
.viewport-page .pagination,
.viewport-page .pagination-wrapper {
  flex: 0 0 auto;
}
.viewport-page .el-table .el-scrollbar__bar {
  display: none;
}
</style>
