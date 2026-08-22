/**
 * 网站导航接口。
 * 负责导航条目的读取、保存、排序和删除。
 * 后台侧边菜单使用独立配置，不要与这里的网站导航数据混淆。
 */
// src/api/nav.ts
import request from './request';
import type { ApiResponse } from './site';

export interface Nav {
    id?: number;
    siteId?: number;
    parentId?: number | null;
    name: string;
    path: string;
    sortOrder: number;
    /** 0 - 小导航，1 - 大导航 */
    navRole: number;
    children?: Nav[];
    createTime?: string;
    updateTime?: string;
}

// 获取导航列表（使用 /tree 接口）
export const getNavsList = (siteId: number): Promise<ApiResponse<Nav[]>> => {
    return request.get('/nav/tree', { params: { siteId } }) as Promise<ApiResponse<Nav[]>>;
};

// 新增导航
export const addNav = (data: Nav): Promise<ApiResponse> => {
    return request.post('/nav/add', data) as Promise<ApiResponse>;
};

// 更新导航
export const updateNav = (data: Nav): Promise<ApiResponse> => {
    return request.post('/nav/update', data) as Promise<ApiResponse>;
};

// 删除导航
export const deleteNav = (id: number): Promise<ApiResponse> => {
    return request.post(`/nav/delete/${id}`) as Promise<ApiResponse>;
};
