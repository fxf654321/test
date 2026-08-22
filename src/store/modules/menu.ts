/**
 * 菜单状态管理。
 * 根据静态菜单配置保存当前顶部菜单和侧边菜单选择，并向布局组件提供派生数据。
 * 菜单切换只影响导航状态，实际页面跳转仍由 Vue Router 完成。
 */
// src/store/modules/menu.ts
import { defineStore } from 'pinia'
import { staticMenu } from '@/menu.config'
import type { MenuItem, TopMenu } from '@/types/menu'

export const useMenuStore = defineStore('menu', {
    state: () => ({
        menus: [] as TopMenu[],
        activeTopMenuId: null as string | null,  // 改为 null，表示未选中任何一级菜单
        loading: false,
    }),
    actions: {
        async fetchMenus() {
            this.loading = true
            try {
                this.menus = staticMenu
            } catch (error) {
                console.warn('加载菜单失败', error)
                this.menus = staticMenu
            } finally {
                this.loading = false
            }
        },
        setActiveTopMenu(id: string | null) {
            this.activeTopMenuId = id
        },
        syncActiveTopMenu(path: string) {
            const matchedMenu = this.menus.find(menu =>
                menu.children?.some(child => child.path === path)
            )
            this.activeTopMenuId = matchedMenu?.id || null
            return matchedMenu
        },
        getCurrentChildren(): MenuItem[] {
            if (!this.activeTopMenuId) return []
            const top = this.menus.find(m => m.id === this.activeTopMenuId)
            return top?.children || []
        },
    },
})
