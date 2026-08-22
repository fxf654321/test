/**
 * 产品附件接口。
 * 包含附件的类型定义、查询条件、保存参数和全部增删改查请求。
 * 字段兼容逻辑由使用方处理，这里只描述后端接口真实接受的数据。
 */
import request from './request'

export interface ProductAttachment {
  id?: number
  productId?: number
  attachmentType?: string
  attachmentUrl?: string
  coverImage?: string
  title?: string
  description?: string
  category?: string
  fieldType?: string
  fileUrl?: string
  fileType?: string
  fileSize?: number
  fileSizeFormatted?: string
  sortOrder: number
  status: number
  createTime?: string
  updateTime?: string
}

export interface ProductAttachmentListParams {
  pageNum: number
  pageSize: number
  category?: string
  title?: string
  status?: number
}

export interface ProductAttachmentAllParams {
  category?: string
  title?: string
  status?: number
}

export interface PageResult<T> {
  records: T[]
  total: number
  size: number
  current: number
  pages: number
}

export interface ApiResponse<T = unknown> {
  code: number
  message: string
  success?: boolean
  data?: T
}

export interface ProductAttachmentSaveParams {
  id?: number
  title: string
  description?: string
  coverImage?: string
  category: string
  fileUrl: string
  fileType: string
  fileSize: number
  sortOrder: number
  status: number
}

interface UploadUrlData {
  uploadUrl: string
  fileUrl: string
}

export interface AttachmentUploadResult {
  fileUrl: string
  fileType: string
  fileSize: number
}

export const getAttachmentList = (params: ProductAttachmentListParams) =>
  request.get<ApiResponse<PageResult<ProductAttachment>>>('/product-attachment/list', { params })

export const getAllAttachments = (params: ProductAttachmentAllParams) =>
  request.get<ApiResponse<ProductAttachment[]>>('/product-attachment/all', { params })

export const getAttachmentDetail = (id: number) =>
  request.get<ApiResponse<ProductAttachment>>(`/product-attachment/detail/${id}`)

export const getProductAttachments = (productId: number) =>
  request.get<ApiResponse<ProductAttachment[]>>(`/product-attachment/product/${productId}`)

export const getAttachmentCategories = () =>
  request.get<ApiResponse<unknown>>('/product-attachment/categories')

export const addAttachment = (data: ProductAttachmentSaveParams) =>
  request.post<ApiResponse>('/product-attachment/add', data)

export const updateAttachment = (data: ProductAttachmentSaveParams) =>
  request.post<ApiResponse>('/product-attachment/update', data)

export const deleteAttachment = (id: number) =>
  request.delete<ApiResponse>(`/product-attachment/delete/${id}`)

export const uploadAttachmentFile = async (file: File): Promise<AttachmentUploadResult> => {
  const response = await request.post<ApiResponse<UploadUrlData>>('/sys/upload-url', null, {
    params: { fileName: file.name, folder: 'attachments' }
  }) as ApiResponse<UploadUrlData>

  if ((response.code !== 200 && response.code !== 0) || !response.data?.uploadUrl || !response.data.fileUrl) {
    throw new Error(response.message || '获取上传地址失败')
  }

  const uploadResponse = await fetch(response.data.uploadUrl, {
    method: 'PUT',
    body: file,
    headers: { 'Content-Type': file.type || 'application/octet-stream' }
  })

  if (!uploadResponse.ok) {
    throw new Error(`文件上传失败（${uploadResponse.status}）`)
  }

  return {
    fileUrl: response.data.fileUrl,
    fileType: file.type || 'application/octet-stream',
    fileSize: file.size
  }
}
