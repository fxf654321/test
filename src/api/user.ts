/**
 * 后台用户管理接口。
 * 定义用户、角色、分页和保存参数，并封装用户查询、增删改及状态操作。
 * 密码等敏感字段只在确有需要时提交。
 */
import request from './request'

// ==================== 类型定义 ====================

export interface UserInfo {
    id: number
    username: string
    nickname: string
    email: string
    phone?: string
    avatar?: string
    role?: string
    status: number  // 0:禁用, 1:启用
    createTime?: string
    updateTime?: string
}

// 分页查询参数
export interface UserListParams {
    pageNum: number
    pageSize: number
    username?: string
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

// 新增用户参数
export interface AddUserParams {
    username: string
    password: string
    nickname: string
    email: string
    status: number  // 0:禁用, 1:启用
    phone?: string
    role?: string
}

// 编辑用户参数
export interface UpdateUserParams {
    id: number
    nickname: string
    avatar?: string
    email: string
    status: number
    phone?: string
    role?: string
}

// 修改密码参数
export interface UpdatePwdParams {
    userId: number
    oldPassword: string
    newPassword: string
}

// 重置密码参数
export interface ResetPwdParams {
    userId: number
    newPassword: string
}

// ==================== API 接口 ====================

// 获取用户分页列表
export const getUserList = (params: UserListParams) => {
    return request.get<PageResult<UserInfo>>('/user/list', { params })
}

// 新增用户
export const addUser = (data: AddUserParams) => {
    return request.post('/user/add', data)
}

// 编辑用户
export const updateUser = (data: UpdateUserParams) => {
    return request.post('/user/update', data)
}

// 修改密码
export const updatePassword = (data: UpdatePwdParams) => {
    return request.post('/user/update-pwd', data)
}

// 重置密码
export const resetPassword = (data: ResetPwdParams) => {
    return request.post('/user/reset-pwd', data)
}

// 删除用户
export const deleteUser = (id: number) => {
    return request.post('/user/delete', { id })
}
