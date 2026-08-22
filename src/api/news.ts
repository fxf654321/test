/**
 * 新闻与文章接口。
 * 提供文章列表、详情、发布状态和新闻分类相关请求。
 * 页面通过这里的类型约束提交参数，避免直接拼接接口数据。
 */
import request from './request'

export interface NewsItem {
    id?: number
    siteId?: number
    categoryId: number | null
    title: string
    summary?: string
    content?: string
    coverImage?: string
    author?: string
    viewCount?: number
    isPublished?: boolean
    publishTime?: string
    sortOrder?: number
    status?: number
}

export interface NewsCategory {
    id: number
    name: string
    code: string
    sortOrder: number
    status: number
}

// 后台管理接口
export const getNewsList = (params: any) => request.get('/news/list', { params })
export const getNewsDetail = (id: number) => request.get(`/news/detail/${id}`)
export const addNews = (data: NewsItem) => request.post('/news/add', data)
export const updateNews = (data: NewsItem) => request.post('/news/update', data)
export const deleteNews = (id: number) => request.post('/news/delete', null, { params: { id } })

// 分类
export const getNewsCategoryList = (siteId?: number) => request.get('/news/category/list', { params: { siteId } })
export const addNewsCategory = (data: any) => request.post('/news/category/add', data)
export const updateNewsCategory = (data: any) => request.post('/news/category/update', data)
export const deleteNewsCategory = (id: number) => request.post('/news/category/delete', null, { params: { id } })

// 网站前台接口
export const getWebNewsList = (params: any) => request.get('/news/web/list', { params })
export const getWebNewsDetail = (id: number) => request.get(`/news/web/detail/${id}`)
