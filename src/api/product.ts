/**
 * 产品管理接口与类型。
 * 包含产品、产品媒体、分页结果和增删改查参数的完整定义。
 * 产品列表、详情、发布状态及批量排序请求都从本文件统一导出。
 */
import request from './request'
import type {ApiResponse} from "@/api/site.ts";

// ==================== 类型定义 ====================

// 产品媒体
export interface ProductMedia {
    id?: number
    productId?: number
    siteId?: number
    mediaType: string  // image, video, gif
    mediaUrl: string
    thumbnailUrl?: string
    title?: string
    description?: string
    positionType: string  // banner, list, detail, gallery
    sortOrder: number
    isCover: number  // 0-否, 1-是
    fileSize?: number
    duration?: number
    createTime?: string
}

// 产品信息
export interface Product {
    id?: number
    siteId: number
    categoryId?: number
    categoryFullPath?: string
    productKey?: string
    name: string
    subtitle?: string
    summary?: string
    content?: string
    description?: string
    specifications?: Record<string, any>
    features?: Record<string, any>
    mainImage?: string
    images?: string
    detailImages?: string      // 详情图片列表（JSON数组字符串）
    richContent?: string       // 富文本内容
    tags?: string              // 标签（逗号分隔）
    tagsImage?: string         // 标签图片
    pdfUrl?: string              // 标签（逗号分隔）
    videoUrls?: string              // 标签（逗号分隔）
    isPublish: boolean
    isTop?: boolean
    sortOrder: number
    viewCount?: number
    createTime?: string
    updateTime?: string
    mediaList?: ProductMedia[]
    siteIds?: number[]
}

// 新增产品参数
export interface ProductAddParams {
    siteId: number
    categoryId?: number
    productKey?: string
    name: string
    subtitle?: string
    summary?: string
    content?: string
    description?: string
    specifications?: Record<string, any>
    features?: Record<string, any>
    mainImage?: string
    images?: string
    detailImages?: string
    richContent?: string
    tags?: string
    tagsImage?: string
    isPublish: boolean
    isTop?: boolean
    sortOrder: number
    mediaList?: ProductMedia[]
    siteIds?: number[]
}

// 编辑产品参数
export interface ProductUpdateParams {
    id: number
    siteId?: number
    categoryId?: number
    productKey?: string
    name?: string
    subtitle?: string
    summary?: string
    content?: string
    description?: string
    specifications?: Record<string, any>
    features?: Record<string, any>
    mainImage?: string
    images?: string
    detailImages?: string
    richContent?: string
    tags?: string
    tagsImage?: string
    isPublish?: boolean
    isTop?: boolean
    sortOrder?: number
    mediaList?: ProductMedia[]
    siteIds?: number[]
}

// 分页查询参数
export interface ProductListParams {
    pageNum: number
    pageSize: number
    siteId?: number
    categoryId?: number
    name?: string
    isPublish?: boolean
}

// 分页响应
export interface PageResult<T> {
    records: T[]
    total: number
    size: number
    current: number
    pages: number
}

// ==================== API 接口 ====================

// 获取产品分页列表
export const getProductList = (params: ProductListParams): Promise<ApiResponse<PageResult<Product>>> => {
    return request.get('/product/list', {params}) as Promise<ApiResponse<PageResult<Product>>>
}

// 获取网站端产品列表（标签产品管理使用）
export const getWebProducts = (siteId: number): Promise<ApiResponse<Product[]>> => {
    return request.get('/web/products', {params: {siteId}}) as Promise<ApiResponse<Product[]>>
}

// 获取产品详情
export const getProductDetail = (id: number): Promise<ApiResponse<Product>> => {
    return request.get(`/product/detail/${id}`) as Promise<ApiResponse<Product>>
}

// 新增产品
export const addProduct = (data: ProductAddParams): Promise<ApiResponse> => {
    return request.post('/product/add', data) as Promise<ApiResponse>
}

// 编辑产品
export const updateProduct = (data: ProductUpdateParams): Promise<ApiResponse> => {
    return request.post('/product/update', data) as Promise<ApiResponse>
}

// 删除产品
export const deleteProduct = (id: number): Promise<ApiResponse> => {
    return request.post('/product/delete', null, {params: {id}}) as Promise<ApiResponse>
}

// 更改发布状态
export const changeProductStatus = (id: number, isPublish: boolean): Promise<ApiResponse> => {
    return request.post('/product/change-status', null, {params: {id, isPublish}}) as Promise<ApiResponse>
}

// 批量更新排序
export const batchUpdateSort = (sortList: { id: number; sortOrder: number }[]): Promise<ApiResponse> => {
    return request.post('/product/batch-update-sort', sortList) as Promise<ApiResponse>
}
