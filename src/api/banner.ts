/**
 * 轮播图接口。
 * 统一维护轮播图的数据结构和增删改查请求，供轮播管理页面调用。
 * 上传图片属于文件服务职责，不在本文件中处理。
 */
// src/api/banner.ts
import request from './request';
import type { ApiResponse } from './site';

export interface Banner {
    id?: number;
    siteId?: number;
    title: string;
    imageUrl: string;      // 图片或视频URL
    linkUrl: string;
    sortOrder: number;
    status?: number;
    mediaType?: 'image' | 'video';
}

// 获取轮播列表（GET 请求，参数 siteId）
export const getBannersList = (siteId: number) => {
    return request.get('/banner/list', { params: { siteId } });
};

// 新增轮播（POST 请求，body 中传递数据）
export const addBanner = (data: Banner) => {
    return request.post('/banner/add', data);
};

// 更新轮播（POST 请求，body 中传递数据，使用 id 区分）
export const updateBanner = (data: Banner): Promise<ApiResponse> => {
    return request.post('/banner/update', data) as Promise<ApiResponse>;
};

// 删除轮播（POST 请求，id 通过查询参数传递）
export const deleteBanner = (id: number): Promise<ApiResponse> => {
    return request.post('/banner/delete', null, { params: { id } }) as Promise<ApiResponse>;
};

// 上传轮播媒体文件（图片/视频）- 需要根据后端实际上传接口调整
export const uploadBannerMedia = (file: File, siteId: number) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('siteId', String(siteId));
    return request.post('/banner/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
};
