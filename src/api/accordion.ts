/**
 * 手风琴内容接口。
 * 集中定义手风琴条目的数据结构，以及列表、新增、编辑、删除等请求。
 * 页面只负责展示和交互，接口地址与参数格式统一在这里维护。
 */
import request from './request'

export interface Accordion {
  id?: number
  siteId?: number
  type?: number | null
  typeName?: string | null
  sortOrder: number
  title: string
  subtitle: string
  description: string
  icon: string
  bgImage: string
  colorClass: string
  status: number
  createTime?: string
  updateTime?: string
}

export const getAccordionList = (siteId: number) => {
  return request.get('/home-module/accordion/list', {
    params: {
      siteId,
      pageNum: 1,
      pageSize: 1000,
    },
  })
}

export const getAccordion = (id: number) => {
  return request.get(`/home-module/accordion/${id}`)
}

export const addAccordion = (data: Accordion) => {
  return request.post('/home-module/accordion', data)
}

export const updateAccordion = (data: Accordion) => {
  return request.post('/home-module/accordion/update', data, {
    params: {id: data.id},
  })
}

export const deleteAccordion = (id: number) => {
  return request.post('/home-module/accordion/delete', null, {
    params: {id},
  })
}
