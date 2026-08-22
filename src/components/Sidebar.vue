<!--
  后台侧边菜单组件。
  根据当前顶部业务分区展示子菜单，并通过 Arco Menu 同步路由和折叠状态。
-->
<template>
  <aside class="sidebar" :class="{ collapsed: isCollapse }">
    <div class="sidebar-content">
      <div v-if="menuStore.loading" class="sidebar-loading">
        <a-spin :size="22" />
        <span v-if="!isCollapse">加载菜单...</span>
      </div>

      <a-menu
        v-else
        class="sidebar-menu"
        :selected-keys="[currentPath]"
        :collapsed="isCollapse"
        :auto-open="false"
        @menu-item-click="handleMenuItemClick"
      >
        <a-menu-item v-for="item in currentChildren" :key="item.path">
          <template #icon><component :is="getNavigationIcon(item.icon)" /></template>
          {{ item.name }}
        </a-menu-item>
      </a-menu>
    </div>

    <footer class="sidebar-footer">
      <a-tooltip :content="isCollapse ? '展开菜单' : '收起菜单'" position="right">
        <a-button class="collapse-button" type="text" long @click="toggleCollapse">
          <template #icon>
            <icon-menu-unfold v-if="isCollapse" />
            <icon-menu-fold v-else />
          </template>
          <span v-if="!isCollapse">收起菜单</span>
        </a-button>
      </a-tooltip>
    </footer>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { IconMenuFold, IconMenuUnfold } from '@arco-design/web-vue/es/icon'
import { useLayoutStore } from '@/store/modules/layout'
import { useMenuStore } from '@/store/modules/menu'
import { arcoNavigationIcons, defaultNavigationIcon } from '@/utils/arco-navigation-icons'

const route = useRoute()
const router = useRouter()
const menuStore = useMenuStore()
const layoutStore = useLayoutStore()

const currentChildren = computed(() => {
  if (route.path === '/') return []
  return menuStore.getCurrentChildren()
})
const currentPath = computed(() => route.path)
const isCollapse = computed(() => layoutStore.sidebarCollapsed)

const getNavigationIcon = (icon?: string) => (
  icon ? arcoNavigationIcons[icon] || defaultNavigationIcon : defaultNavigationIcon
)

const handleMenuItemClick = (key: string) => {
  if (key !== route.path) router.push(key)
}

const toggleCollapse = () => {
  layoutStore.toggleSidebarCollapsed()
}
</script>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  width: 216px;
  height: 100%;
  overflow: hidden;
  background: var(--color-bg-2);
  border-right: 1px solid var(--color-border-2);
  transition: width 0.2s ease;
}

.sidebar.collapsed {
  width: 64px;
}

.sidebar-content {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 12px 8px;
  scrollbar-width: none;
}

.sidebar-content::-webkit-scrollbar {
  display: none;
}

.sidebar-menu {
  width: 100%;
  background: transparent;
  border-right: 0;
}

:deep(.sidebar-menu .arco-menu-inner) {
  padding: 0;
}

:deep(.sidebar-menu .arco-menu-item) {
  height: 42px;
  margin: 4px 0;
  padding-right: 12px;
  border-radius: 6px;
  color: var(--color-text-2);
  font-weight: 500;
}

:deep(.sidebar-menu .arco-menu-item:hover) {
  color: rgb(var(--primary-6));
  background: rgb(var(--primary-1));
}

:deep(.sidebar-menu .arco-menu-selected) {
  color: rgb(var(--primary-6));
  background: rgb(var(--primary-1));
}

:deep(.sidebar-menu .arco-menu-selected::before) {
  display: none;
}

.sidebar.collapsed .sidebar-content {
  padding-right: 8px;
  padding-left: 8px;
}

.sidebar-footer {
  padding: 12px 8px;
  border-top: 1px solid var(--color-border-2);
}

.collapse-button {
  justify-content: flex-start;
  color: var(--color-text-2);
}

.sidebar.collapsed .collapse-button {
  justify-content: center;
}

.sidebar-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 40px 12px;
  color: var(--color-text-3);
  font-size: 13px;
}
</style>
