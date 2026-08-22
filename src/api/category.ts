/**
 * 产品分类接口。
 * 提供分类树、分类列表、全部分类及分类增删改查能力。
 * 树形下拉使用 tree 接口，普通分页管理使用 list 接口。
 */
import request from './request'

// ==================== 类型定义 ====================

export interface Category {
    id?: number
    siteId: number
    name: string
    parentId?: number
    sortOrder: number
    children?: Category[]
    createTime?: string
    updateTime?: string
}

export interface CategoryListParams {
    pageNum: number
    pageSize: number
    siteId?: number
    name?: string
}

export interface PageResult<T> {
    records: T[]
    total: number
    size: number
    current: number
    pages: number
}

export interface ApiResponse<T = any> {
    code: number
    message: string
    data?: T
}

// ==================== API 接口 ====================

// 获取分类树（用于树形表格）
export const getCategoryTree = (siteId?: number) => {
    return request.get<ApiResponse<Category[]>>('/category/tree', { params: { siteId } })
}

// 获取分类列表（分页）
export const getCategoryList = (params: CategoryListParams) => {
    return request.get<ApiResponse<PageResult<Category>>>('/category/list', { params })
}

// 获取所有分类（不分页，用于下拉选择）
export const getAllCategories = (siteId?: number) => {
    return request.get<ApiResponse<Category[]>>('/category/all', { params: { siteId } })
}

// 新增分类
export const addCategory = (data: { name: string; parentId?: number; sortOrder?: number; siteId?: number }) => {
    return request.post<ApiResponse>('/category/add', data)
}

// 编辑分类
export const updateCategory = (data: { id: number; name: string; parentId?: number; sortOrder?: number }) => {
    return request.post<ApiResponse>('/category/update', data)
}

// 删除分类
export const deleteCategory = (id: number) => {
    return request.post<ApiResponse>('/category/delete', null, { params: { id } })
}

// 获取分类详情
export const getCategoryDetail = (id: number) => {
    return request.get<ApiResponse<Category>>(`/category/detail/${id}`)
}
