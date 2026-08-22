/**
 * 特色内容接口。
 * 管理首页特色卡片的标题、图标、描述和排序等字段。
 * 本文件只封装请求，不包含页面表单状态。
 */
// src/api/feature.ts
import request from './request';

export interface Feature {
    id?: number;
    siteId?: number;       // 所属站点ID
    type?: number | null;
    typeName?: string | null;
    type_name?: string | null;
    title: string;
    description: string;
    icon: string;          // 图标名称，如 'Zap', 'Shield'
    sortOrder: number;
}

// 获取特色列表
export const getFeaturesList = (siteId: number) => {
    return request.get('/features/list', { params: { siteId } });
};

// 新增特色
export const addFeature = (data: Feature) => {
    return request.post('/features/add', data);
};

// 更新特色
export const updateFeature = (data: Feature) => {
    return request.post('/features/update', data);
};

// 删除特色
export const deleteFeature = (id: number) => {
    return request.post('/features/delete', null, { params: { id } });
};
