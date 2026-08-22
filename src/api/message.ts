/**
 * 在线留言接口。
 * 声明留言记录、分页结果和查询参数，并封装查询、回复、状态更新等操作。
 * 用户输入的展示和校验由页面组件负责。
 */
import request from './request'

// ==================== 类型定义 ====================

// 留言信息
export interface MessageInfo {
    id: number
    name: string
    phone: string
    email: string
    content: string
    replyContent?: string
    status: number  // 0-未处理，1-已处理，2-已回复
    createTime: string
    replyTime?: string
}

// 分页查询参数
export interface MessageListParams {
    pageNum: number
    pageSize: number
    name?: string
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

// 添加留言参数
export interface MessageAddParams {
    name: string
    phone: string
    email: string
    content: string
}

// 回复留言参数
export interface MessageReplyParams {
    id: number
    replyContent: string
}

// 更新状态参数
export interface MessageUpdateStatusParams {
    id: number
    status: number
}

// 统一响应格式
export interface ApiResponse<T = any> {
    code: number
    message: string
    success?: boolean
    data?: T
}

// ==================== API 接口 ====================

// 获取留言列表
export const getMessageList = (params: MessageListParams) => {
    return request.get<ApiResponse<PageResult<MessageInfo>>>('/message/list', { params })
}

// 获取留言详情
export const getMessageDetail = (id: number) => {
    return request.get<ApiResponse<MessageInfo>>(`/message/detail/${id}`)
}

// 添加留言（前台使用）
export const addMessage = (data: MessageAddParams) => {
    return request.post<ApiResponse>('/message/add', data)
}

// 回复留言
export const replyMessage = (data: MessageReplyParams) => {
    return request.post<ApiResponse>('/message/reply', data)
}

// 更新留言状态
export const updateMessageStatus = (data: MessageUpdateStatusParams) => {
    return request.post<ApiResponse>('/message/update-status', data)
}

// 删除留言
export const deleteMessage = (id: number) => {
    return request.post<ApiResponse>('/message/delete', null, { params: { id } })
}
