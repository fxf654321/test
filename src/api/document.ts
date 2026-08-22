/** 文档资料（文章发布）接口。 */
import request from './request'

export interface DocumentItem {
  id?: number
  title: string
  image?: string
  pdfUrl?: string
  category?: string
  author?: string
  status: number
  summary?: string
  sortOrder?: number
  viewCount?: number
  publishTime?: string
  createTime?: string
  updateTime?: string
}

export interface DocumentListParams {
  category?: string
  keyword?: string
  pageNum: number
  pageSize: number
}

export const getDocumentList = (params: DocumentListParams) => (
  request.get('/documents/list', { params })
)

export const getDocumentDetail = (id: number) => request.get(`/documents/${id}`)

export const addDocument = (data: DocumentItem) => request.post('/documents/add', data)

export const updateDocument = (data: DocumentItem) => request.post('/documents/update', data)

export const deleteDocument = (id: number) => (
  request.post('/documents/delete', null, { params: { id } })
)
