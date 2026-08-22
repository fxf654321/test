/**
 * 通用内容模块接口。
 * 用于读取和维护按站点、类型组织的内容块，例如公司信息和多内容模块。
 * 调用方需要传入正确的站点和内容类型，避免不同模块的数据混用。
 */
import request from './request'

// 获取关于我们数据（前台展示用）
export const getAboutInfo = (siteId: number) => {
    return request.get('/content/about', { params: { siteId } })
}

// 根据类型获取内容列表（后台管理用）
export const listByType = (siteId: number, type: string) => {
    return request.get('/content/listByType', { params: { siteId, type } })
}

// 新增内容
export const addContent = (data: any) => {
    return request.post('/content/add', data)
}

// 编辑内容
export const editContent = (data: any) => {
    return request.put('/content/edit', data)
}

// 删除内容
export const deleteContent = (id: number) => {
    return request.delete(`/content/delete/${id}`)
}
