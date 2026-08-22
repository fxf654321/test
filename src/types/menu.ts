/**
 * 菜单相关的共享类型。
 * MenuItem 描述可跳转菜单，TopMenu 描述顶部业务分区及其子菜单。
 * 类型只约束数据形状，不包含任何显示或跳转逻辑。
 */
// src/types/menu.ts
export interface MenuItem {
    id: string
    name: string
    icon?: string
    path?: string
    permission?: string
    sort?: number
    visible?: boolean
}

export interface TopMenu extends MenuItem {
    children: MenuItem[]  // 一级菜单必须包含二级菜单
}

export interface MenuResponse {
    code: number
    message: string
    data: TopMenu[]
}
