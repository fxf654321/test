/**
 * 产品文件上传快捷方法。
 * 根据业务用途把主图和详情资源放到不同 OSS 目录。
 * 真正的凭证获取和上传过程由 oss.ts 完成。
 */
import { uploadToOss, uploadMultipleToOss } from './oss'

// 上传主图
export const uploadMainImage = async (file: File): Promise<string> => {
    return await uploadToOss(file, 'products/main')
}

// 上传详情图片（单张）
export const uploadDetailImage = async (file: File): Promise<string> => {
    return await uploadToOss(file, 'products/detail')
}

// 上传详情图片（批量）
export const uploadDetailImages = async (files: FileList | File[]): Promise<string[]> => {
    const fileArray = Array.from(files)
    return await uploadMultipleToOss(fileArray, 'products/detail')
}


// 关于我们 - 上传单张图片（指定子文件夹）
export const uploadAboutImage = async (file: File, subFolder: string): Promise<string> => {
    return await uploadToOss(file, `about/${subFolder}`);
}

// 关于我们 - 批量上传图片
export const uploadAboutImages = async (files: File[], subFolder: string): Promise<string[]> => {
    const promises = files.map(file => uploadAboutImage(file, subFolder));
    return await Promise.all(promises);
}
