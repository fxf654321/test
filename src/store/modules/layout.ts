/**
 * 全局布局状态。
 * 保存侧边栏折叠等跨页面 UI 状态，避免各组件分别维护导致显示不同步。
 */
// src/store/modules/layout.ts
import { defineStore } from 'pinia'

interface LayoutState {
    sidebarVisible: boolean   // 侧边栏是否可见（完全显示/隐藏）
    sidebarCollapsed: boolean // 侧边栏是否折叠（仅宽度切换）
}

export const useLayoutStore = defineStore('layout', {
    state: (): LayoutState => ({
        sidebarVisible: true,
        sidebarCollapsed: false,
    }),
    actions: {
        setSidebarVisible(visible: boolean) {
            this.sidebarVisible = visible
        },
        toggleSidebarCollapsed() {
            this.sidebarCollapsed = !this.sidebarCollapsed
        },
        resetSidebar() {
            this.sidebarVisible = true
            this.sidebarCollapsed = false
        },
    },
})
