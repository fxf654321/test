/**
 * 服务支持内容接口。
 * 提供服务条目的列表查询和保存能力，供服务支持管理页面使用。
 * 排序值和启用状态随服务数据一起提交。
 */
import request from './request'

export interface Service {
    id?: number
    title: string
    description: string
    imageUrl: string
    sortOrder: number
    status: number
}

export const getServicesList = (siteId: number) =>
    request.get('/service/list', { params: { siteId } })

export const addService = (data: any) => request.post('/service/add', data)

export const updateService = (data: any) => request.post('/service/update', data)

export const deleteService = (id: number) =>
    request.post('/service/delete', null, { params: { id } })

// 网站端接口
export const getServices = (siteId: number) =>
    request.get('/web/services', { params: { siteId } })
