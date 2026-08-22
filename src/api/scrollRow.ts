/**
 * 滚动展示模块接口。
 * 管理滚动方向、速度、展示项和排序等配置。
 * 数据模型与请求方法放在一起，便于页面保持统一的字段格式。
 */
import request from './request'

export interface ScrollRowItem {
  id?: number
  title: string
  imageUrl: string
  sortOrder: number
}

export interface ScrollRow {
  id?: number
  siteId?: number
  direction: 'left-to-right' | 'right-to-left'
  duration: number
  items: ScrollRowItem[]
  status: number
  createTime?: string
  updateTime?: string
}

export const getScrollRowList = (siteId: number) => {
  return request.get(`/scroll-row/list?siteId=${siteId}`)
}

export const getScrollRow = (id: number) => {
  return request.get(`/scroll-row/${id}`)
}

export const addScrollRow = (data: ScrollRow) => {
  return request.post('/scroll-row', data)
}

export const updateScrollRow = (data: ScrollRow) => {
  return request.post('/scroll-row/update', data, {
    params: {id: data.id},
  })
}

export const deleteScrollRow = (id: number) => {
  return request.delete(`/scroll-row/${id}`)
}
