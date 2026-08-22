/**
 * OSS 文件上传封装。
 * 先向后端获取上传凭证，再将文件上传到对象存储，最后返回可访问地址。
 * 这里处理签名、文件名和上传过程；业务页面只需要传入 File 对象。
 */
import request from './request'
import { useSiteStore } from '@/store/modules/site'
import { ElMessage } from 'element-plus'

let activeImageUploadRequests = 0
let imageUploadMessage: ReturnType<typeof ElMessage> | null = null

const startImageUploadRequest = (file: File): boolean => {
    if (!file.type.startsWith('image/')) return false

    activeImageUploadRequests++
    if (!imageUploadMessage) {
        imageUploadMessage = ElMessage({
            message: '请求中...',
            type: 'info',
            duration: 0,
            customClass: 'image-upload-request-message'
        })
    }

    return true
}

const finishImageUploadRequest = (started: boolean) => {
    if (!started) return

    activeImageUploadRequests = Math.max(0, activeImageUploadRequests - 1)
    if (activeImageUploadRequests === 0) {
        imageUploadMessage?.close()
        imageUploadMessage = null
    }
}

// ==================== 素材保存参数 ====================

// 素材保存参数
interface MaterialSaveParams {
    originalName: string
    fileUrl: string
    fileSize: number
    fileType: string
    extension?: string
    filePath?: string
    siteId?: number
}

// ==================== OSS 上传接口 ====================

// 获取上传签名URL
export const getUploadUrl = (fileName: string, folder: string = 'images') => {
    return request.post('/sys/upload-url', null, {
        params: { fileName, folder }
    })
}

// 批量获取上传签名URL
export const getBatchUploadUrl = (fileNames: string[], folder: string = 'images') => {
    return request.post('/sys/batch-upload-url', { fileNames, folder })
}

// ==================== 资源管理接口 ====================

// 保存素材记录
export const saveMaterial = (data: MaterialSaveParams) => {
    return request.post('/material/save', data)
}

// 获取素材列表
export const getMaterialList = (params: {
    pageNum: number
    pageSize: number
    keyword?: string
    fileType?: string
}) => {
    return request.get('/material/list', { params })
}

// 删除素材
export const deleteMaterial = (id: number) => {
    return request.post('/material/delete', null, { params: { id } })
}

// ==================== 上传工具函数 ====================

/**
 * 根据文件类型获取存储文件夹
 */
const getFolderByFileType = (file: File): string => {
    const type = file.type
    if (type.startsWith('image/')) {
        return 'material/images'
    } else if (type.startsWith('video/')) {
        return 'material/videos'
    } else if (type === 'application/pdf') {
        return 'material/docs'
    } else {
        return 'material/others'
    }
}

/**
 * 上传文件到OSS并保存素材记录
 */
export const uploadToOss = async (file: File, folder?: string): Promise<string> => {
    const imageRequestStarted = startImageUploadRequest(file)

    try {
        console.log(`[OSS] 开始上传: ${file.name}`)

        // 确定存储文件夹
        const targetFolder = folder || getFolderByFileType(file)
        console.log(`[OSS] 存储文件夹: ${targetFolder}`)

        // 1. 获取签名URL
        const response = await getUploadUrl(file.name, targetFolder) as any
        console.log('[OSS] 签名URL响应:', response)

        // 判断响应
        if (response.code !== 200) {
            throw new Error(response.message || '获取上传地址失败')
        }

        // 获取上传信息
        const { uploadUrl, fileUrl, objectName } = response.data
        if (!uploadUrl) {
            throw new Error('签名URL为空')
        }
        console.log('[OSS] 签名URL获取成功')
        console.log('[OSS] 目标URL:', fileUrl)

        // 2. 执行PUT上传
        const uploadResponse = await fetch(uploadUrl, {
            method: 'PUT',
            body: file,
            headers: {
                'Content-Type': file.type,
            },
        })

        console.log('[OSS] PUT上传响应状态:', uploadResponse.status)

        if (uploadResponse.ok) {
            console.log('[OSS] 文件上传成功!')

            // 3. 保存素材记录到数据库
            const extension = file.name.split('.').pop() || ''
            const saveResult = await saveMaterial({
                originalName: file.name,
                fileUrl: fileUrl,
                fileSize: file.size,
                fileType: file.type,
                extension: extension,
                filePath: objectName,
                siteId: useSiteStore().currentSiteId
            }) as any

            if (saveResult.code === 200) {
                console.log('[OSS] 素材记录保存成功')
            } else {
                console.warn('[OSS] 素材记录保存失败:', saveResult.message)
            }

            return fileUrl
        } else {
            const errorText = await uploadResponse.text()
            console.error('[OSS] 上传失败详情:', errorText)
            throw new Error(`上传失败 (${uploadResponse.status})`)
        }
    } catch (error) {
        console.error('[OSS] 错误:', error)
        throw error
    } finally {
        finishImageUploadRequest(imageRequestStarted)
    }
}

/**
 * 批量上传文件到OSS
 */
export const uploadMultipleToOss = async (files: File[], folder?: string): Promise<string[]> => {
    console.log(`[OSS] 开始批量上传 ${files.length} 个文件`)

    let completed = 0
    const total = files.length

    const uploadPromises = files.map(async (file) => {
        const url = await uploadToOss(file, folder)
        completed++
        console.log(`[OSS] 批量上传进度: ${completed}/${total}`)
        return url
    })

    const results = await Promise.all(uploadPromises)
    console.log('[OSS] 批量上传完成')
    return results
}

/**
 * 带进度回调的批量上传
 */
export const uploadMultipleWithProgress = async (
    files: File[],
    onProgress?: (current: number, total: number, fileName: string) => void,
    folder?: string
): Promise<string[]> => {
    const total = files.length
    const results: string[] = []

    for (let i = 0; i < files.length; i++) {
        const file = files[i]
        onProgress?.(i + 1, total, file.name)
        const url = await uploadToOss(file, folder)
        results.push(url)
    }

    return results
}
