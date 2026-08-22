/**
 * 登录认证接口。
 * 负责登录、获取当前用户和退出登录，并声明认证相关的数据类型。
 * 登录状态的保存和页面跳转不在这里处理。
 */
// src/api/auth.ts
import request from './request'

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  code: number
  message: string
  success?: boolean
  data?: {
    token: string
    userInfo?: any
  }
  token?: string
  user?: any
}

// 登录
export const login = (data: LoginRequest) => {
  return request.post('/auth/login', data)
}

// 退出
export const logout = () => {
  localStorage.removeItem('adminToken')
  localStorage.removeItem('token')
  localStorage.removeItem('username')
  localStorage.removeItem('userInfo')
  return request.post('/auth/logout')
}

// 获取用户信息
export const getUserInfo = () => {
  return request.post('/auth/info')
}

// 注册
export const register = (data: LoginRequest) => {
  return request.post('/auth/register', data)
}
