/**
 * 站点管理接口。
 * 声明站点信息、分页结构和通用响应，并封装站点的查询与维护请求。
 * 当前站点的选择状态由 Pinia 的 site store 管理。
 */
import request from './request'

// ==================== 类型定义 ====================

// 站点信息
export interface SiteInfo {
    id?: number
    siteKey: string
    siteName: string
    domain: string
    status: number  // 0-禁用，1-启用
    region?: string
    createTime?: string
    updateTime?: string
    categoryIds: number[]

}

// 分页查询参数
export interface SiteListParams {
    pageNum: number
    pageSize: number
    siteName?: string
    status?: number | string
}

// 分页响应数据
export interface PageResult<T> {
    records: T[]
    total: number
    size: number
    current: number
    pages: number
}

// 新增站点参数
export interface SiteAddParams {
    siteKey: string
    siteName: string
    domain: string
    status: number
    region?: string
}

// 编辑站点参数
export interface SiteUpdateParams {
    id: number
    siteKey: string
    siteName: string
    domain: string
    status: number
    region?: string
}

// 更改状态参数
export interface SiteChangeStatusParams {
    id: number
    status: number
}

// 文本配置参数
export interface SiteTextConfigParams {
    siteId: number
    title: string
    keywords: string
    description: string
    footerText?: string
    copyright?: string
}

// 样式配置参数
export interface SiteStyleConfigParams {
    siteId: number
    logoUrl?: string
    primaryColor?: string
    fontFamily?: string
    language?: string
}

// 统一响应格式
export interface ApiResponse<T = any> {
    code: number
    message: string
    success?: boolean
    data?: T
}

// ==================== API 接口 ====================

// 获取站点分页列表
export const getSiteList = (params: SiteListParams) => {
    return request.get<ApiResponse<PageResult<SiteInfo>>>('/site/list', { params })
}

// 获取站点详情
export const getSiteDetail = (id: number) => {
    return request.get<ApiResponse<SiteInfo>>(`/site/detail/${id}`)
}

// 新增站点
export const addSite = (data: SiteAddParams) => {
    return request.post<ApiResponse>('/site/add', data)
}

// 编辑站点
export const updateSite = (data: SiteUpdateParams) => {
    return request.post<ApiResponse>('/site/update', data)
}

// 删除站点
export const deleteSite = (id: number) => {
    return request.post<ApiResponse>('/site/delete', { id })
}

// 更改站点状态
export const changeSiteStatus = (data: SiteChangeStatusParams) => {
    return request.post<ApiResponse>('/site/change-status', data)
}

// 保存文本配置
export const saveTextConfig = (data: SiteTextConfigParams) => {
    return request.post<ApiResponse>('/site/config/text', data)
}

// 保存样式配置
export const saveStyleConfig = (data: SiteStyleConfigParams) => {
    return request.post<ApiResponse>('/site/config/style', data)
}
