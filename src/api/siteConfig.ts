/**
 * 站点配置接口。
 * 用于读取和保存某个站点的基础配置、展示配置和扩展配置。
 * 配置页面负责组织表单，本文件负责保持请求格式稳定。
 */
import request from './request'

export interface SiteConfig {
  id?: number
  siteName: string
  siteKey: string
  domain: string
  status: number
  logoUrl?: string
  primaryColor?: string
  fontFamily?: string
  title?: string
  keywords?: string
  description?: string
  footerText?: string
  copyright?: string
  language?: string
  createTime?: string
  updateTime?: string
}

export const getSiteConfigList = (params: any) => {
  return request.get('/site-config/list', { params })
}

export const getSiteConfigById = (id: number) => {
  return request.get(`/site-config/${id}`)
}

export const addSiteConfig = (data: SiteConfig) => {
  return request.post('/site-config/add', data)
}

export const updateSiteConfig = (data: SiteConfig) => {
  return request.put('/site-config/update', data)
}

export const deleteSiteConfig = (id: number) => {
  return request.delete(`/site-config/${id}`)
}
