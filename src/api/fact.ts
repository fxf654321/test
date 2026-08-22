/**
 * 企业数据（Fact）接口。
 * 定义数据项模型，并提供按站点查询、新增、编辑、删除的请求方法。
 * 所有请求都通过公共 request 实例处理认证和错误响应。
 */
import request from './request'

export interface StatItem {
  label: string
  value: string
}

export interface Fact {
  id?: number
  siteId?: number
  type?: number | null
  typeName?: string | null
  mainTitle: string
  mainSubtitle: string
  mainDescription: string
  slogan: string
  stats: StatItem[]
  images: string[]
  status: number
  createTime?: string
  updateTime?: string
}

export const getFactList = (siteId: number) => {
  return request.get(`/home-module/fact/list?siteId=${siteId}`)
}

export const getFact = (id: number) => {
  return request.get(`/home-module/fact/${id}`)
}

export const addFact = (data: Fact) => {
  return request.post('/home-module/fact', data)
}

export const updateFact = (data: Fact) => {
  return request.post(`/home-module/fact/${data.id}`, data)
}

export const deleteFact = (id: number) => {
  return request.post('/home-module/fact/delete', null, { params: { id } })
}
