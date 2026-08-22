/**
 * 回收模块接口。
 * 定义回收内容的数据字段，并封装列表、新增、编辑和删除请求。
 * 页面中的图片预览与表单交互不属于接口层职责。
 */
import request from './request'

export interface Recycle {
  id?: number
  siteId?: number
  type?: number | null
  typeName?: string | null
  sortOrder: number
  title: string
  description: string
  imageUrl: string
  imageVideo: string
  status: number
  createTime?: string
  updateTime?: string
}

export const getRecycleList = (siteId: number) => {
  return request.get(`/home-module/recycle/list?siteId=${siteId}`)
}

export const getRecycle = (id: number) => {
  return request.get(`/home-module/recycle/${id}`)
}

export const addRecycle = (data: Recycle) => {
  return request.post('/home-module/recycle', data)
}

export const updateRecycle = (data: Recycle) => {
  return request.post(`/home-module/recycle/${data.id}`, data)
}

export const deleteRecycle = (id: number) => {
  return request.post('/home-module/recycle/delete', null, { params: { id } })
}
