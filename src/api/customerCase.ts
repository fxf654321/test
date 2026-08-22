/**
 * 客户案例管理接口。
 * 接口路径、请求方法和参数结构与客户案例管理后端保持一致。
 */
import request from './request'

export interface CustomerCasePayload {
  id?: number | null
  siteId: number
  type: string
  typeUrl: string
  title: string
  content: string
  imageUrl: string
  imageUrls: string
  sortOrder: number
  status: number
}

export const getCustomerCaseList = (siteId: number, pageNum = 1, pageSize = 10) =>
  request.get('/customer-cases/list', {
    params: { siteId, type: '', pageNum, pageSize }
  })

export const addCustomerCase = (data: CustomerCasePayload) =>
  request.post('/customer-cases/add', data)

export const updateCustomerCase = (data: CustomerCasePayload) =>
  request.post('/customer-cases/update', data)

export const deleteCustomerCase = (id: number) =>
  request.post('/customer-cases/delete', null, {
    params: { id }
  })
