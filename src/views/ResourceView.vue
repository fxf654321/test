<!--
  资源管理页面。
  用于维护站点资源文件，包含筛选、上传、列表展示、编辑、预览和删除。
  上传完成后保存资源地址；删除记录不会自动删除 OSS 中的原始文件。
-->
<template>
  <div class="resource-container viewport-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <div class="header-title">
            <el-icon><Picture /></el-icon>
            <span>资源管理管理</span>
            <el-tag type="info" size="small">共 {{ pagination.total }} 个素材</el-tag>
          </div>
          <div class="header-actions">
            <el-select
                v-model="filterType"
                placeholder="文件类型"
                clearable
                style="width: 120px"
                @change="handleSearch"
            >
              <el-option label="全部" value="" />
              <el-option label="图片" value="image" />
              <el-option label="视频" value="video" />
              <el-option label="文档" value="application" />
            </el-select>
            <el-input
                v-model="searchKeyword"
                placeholder="搜索素材名称"
                clearable
                style="width: 200px"
                @clear="handleSearch"
                @keyup.enter="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
            <el-button type="primary" @click="handleUpload">
              <el-icon><Plus /></el-icon>
              上传素材
            </el-button>
          </div>
        </div>
      </template>

      <!-- 上传区域（拖拽上传） -->
      <el-upload
          class="upload-demo"
          drag
          :auto-upload="false"
          :show-file-list="false"
          :before-upload="handleBeforeUpload"
          :http-request="handleUploadRequest"
          multiple
          @change="handleFileChange"
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          将文件拖到此处，或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            支持 jpg、jpeg、png、gif、webp、mp4、pdf 等格式，单个文件不超过 10MB
          </div>
        </template>
      </el-upload>

      <!-- 上传进度 -->
      <div v-if="uploading" class="upload-progress">
        <div class="upload-progress-header">
          <span>正在上传...</span>
          <span>{{ uploadCompleted }}/{{ uploadTotal }}</span>
        </div>
        <el-progress :percentage="uploadProgress" :status="uploadProgress === 100 ? 'success' : ''" />
        <div class="upload-file-name">{{ uploadingFileName }}</div>
      </div>

      <!-- 素材表格 -->
      <el-table
        :data="tableData"
        border
        stripe
        v-loading="loading"
        height="100%"
        class="viewport-table"
        style="margin-top: 20px"
      >
        <el-table-column label="预览" width="80" align="center">
          <template #default="{ row }">
            <el-image
                v-if="isImage(row.fileUrl)"
                :src="row.fileUrl"
                fit="cover"
                style="width: 50px; height: 50px; border-radius: 4px"
                :preview-src-list="[row.fileUrl]"
                :preview-teleported="true"
            />
            <el-icon v-else-if="isVideo(row.fileUrl)" size="30" color="#409eff"><VideoCamera /></el-icon>
            <el-icon v-else-if="isPdf(row.fileUrl)" size="30" color="#f56c6c"><Document /></el-icon>
            <el-icon v-else size="30" color="#909399"><Files /></el-icon>
          </template>
        </el-table-column>
        <el-table-column prop="fileName" label="文件名称" min-width="80" show-overflow-tooltip />
        <el-table-column prop="filePath" label="相对路径" min-width="200" show-overflow-tooltip />
        <el-table-column prop="fileSize" label="文件大小" width="100">
          <template #default="{ row }">
            {{ formatFileSize(row.fileSize) }}
          </template>
        </el-table-column>
        <el-table-column prop="fileType" label="类型" width="100">
          <template #default="{ row }">
            <el-tag size="small">{{ getFileTypeLabel(row.fileType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="上传时间" width="160" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
<!--            <el-button type="primary" link @click="handlePreview(row)">-->
<!--              <el-icon><View /></el-icon>-->
<!--              预览-->
<!--            </el-button>-->
            <el-button type="success" link @click="handleCopyLink(row)">
              <el-icon><CopyDocument /></el-icon>
              复制链接
            </el-button>
            <el-button type="danger" link @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
            v-model:current-page="pagination.pageNum"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            background
        />
      </div>
    </el-card>

    <!-- 预览对话框 -->
    <el-dialog
        v-model="previewVisible"
        :title="previewTitle"
        width="800px"
        destroy-on-close
        :close-on-click-modal="false"
        :close-on-press-escape="false"
    >
      <div class="preview-content">
        <el-image
            v-if="isImage(previewUrl)"
            :src="previewUrl"
            fit="contain"
            style="width: 100%; max-height: 500px"
        />
        <video
            v-else-if="isVideo(previewUrl)"
            :src="previewUrl"
            controls
            style="width: 100%; max-height: 500px"
        />
        <iframe
            v-else-if="isPdf(previewUrl)"
            :src="previewUrl"
            style="width: 100%; height: 500px"
        />
        <div v-else class="preview-placeholder">
          <el-icon size="60"><Files /></el-icon>
          <p>无法预览此文件类型</p>
          <el-button type="primary" @click="handleDownload(previewUrl)">
            <el-icon><Download /></el-icon>
            下载文件
          </el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Picture, Plus, Search, UploadFilled, VideoCamera, Document, Files, CopyDocument, Delete, Download } from '@element-plus/icons-vue'
import { uploadToOss, getMaterialList, deleteMaterial, type ApiResponse } from '@/api/oss'

// 素材类型
interface Material {
  id: number
  originalName: string
  fileUrl: string
  fileSize: number
  fileType: string
  extension: string
  createTime: string
}

// 状态
const loading = ref(false)
const uploading = ref(false)
const uploadProgress = ref(0)
const uploadCompleted = ref(0)
const uploadTotal = ref(0)
const uploadingFileName = ref('')
const searchKeyword = ref('')
const filterType = ref('')
const previewVisible = ref(false)
const previewUrl = ref('')
const previewTitle = ref('')

// 分页
const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

// 表格数据
const tableData = ref<Material[]>([])

// 判断文件类型
const isImage = (url: string) => {
  return /\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(url)
}

const isVideo = (url: string) => {
  return /\.(mp4|avi|mov|webm)$/i.test(url)
}

const isPdf = (url: string) => {
  return /\.pdf$/i.test(url)
}

// 格式化文件大小
const formatFileSize = (bytes: number) => {
  if (!bytes || bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 获取文件类型标签
const getFileTypeLabel = (fileType: string) => {
  if (fileType.startsWith('image/')) return '图片'
  if (fileType.startsWith('video/')) return '视频'
  if (fileType === 'application/pdf') return 'PDF'
  return '其他'
}

// 获取素材列表
const fetchMaterialList = async () => {
  loading.value = true
  try {
    let fileType = filterType.value
    if (fileType === 'image') fileType = 'image/'
    if (fileType === 'video') fileType = 'video/'

    const response = await getMaterialList({
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize,
      keyword: searchKeyword.value || undefined,
      fileType: fileType || undefined
    }) as ApiResponse<{ records: Material[]; total: number }>

    if (response.code === 200 && response.data) {
      tableData.value = response.data.records || []
      pagination.total = response.data.total || 0
    } else {
      ElMessage.error(response.message || '获取素材列表失败')
    }
  } catch (error) {
    console.error('获取素材列表失败:', error)
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.pageNum = 1
  fetchMaterialList()
}

// 上传前校验
const handleBeforeUpload = (file: File) => {
  const maxSize = 30 * 1024 * 1024
  if (file.size > maxSize) {
    ElMessage.error('文件大小不能超过 30MB')
    return false
  }
  return true
}

// 文件选择变化（拖拽上传）
const handleFileChange = async (file: any, fileList: any[]) => {
  if (!file || !file.raw) return

  const fileObj = file.raw
  if (!handleBeforeUpload(fileObj)) return

  uploading.value = true
  uploadTotal.value = 1
  uploadCompleted.value = 0
  uploadProgress.value = 0
  uploadingFileName.value = fileObj.name

  try {
    const url = await uploadToOss(fileObj)
    uploadCompleted.value = 1
    uploadProgress.value = 100
    ElMessage.success(`上传成功: ${fileObj.name}`)
    fetchMaterialList()
  } catch (error: any) {
    ElMessage.error(error.message || `上传失败: ${fileObj.name}`)
  } finally {
    setTimeout(() => {
      uploading.value = false
      uploadProgress.value = 0
    }, 1000)
  }
}

// 打开上传对话框（按钮方式）
const handleUpload = () => {
  // 创建隐藏的 file input
  const input = document.createElement('input')
  input.type = 'file'
  input.multiple = true
  input.accept = 'image/*,video/*,application/pdf'
  input.onchange = async (e: Event) => {
    const files = (e.target as HTMLInputElement).files
    if (!files || files.length === 0) return

    uploading.value = true
    uploadTotal.value = files.length
    uploadCompleted.value = 0

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      if (!handleBeforeUpload(file)) continue

      uploadingFileName.value = file.name
      uploadProgress.value = Math.round((i / files.length) * 100)

      try {
        await uploadToOss(file)
        uploadCompleted.value = i + 1
        uploadProgress.value = Math.round(((i + 1) / files.length) * 100)
      } catch (error: any) {
        ElMessage.error(error.message || `上传失败: ${file.name}`)
      }
    }

    uploading.value = false
    uploadProgress.value = 0
    ElMessage.success(`上传完成，成功 ${uploadCompleted.value} 个文件`)
    fetchMaterialList()
  }
  input.click()
}

// 上传请求（兼容 el-upload 的 http-request）
const handleUploadRequest = async (options: any) => {
  const { file, onSuccess, onError } = options
  try {
    const url = await uploadToOss(file)
    onSuccess({ url })
  } catch (error) {
    onError(error)
  }
}

// 预览
// const handlePreview = (row: Material) => {
//   previewUrl.value = row.fileUrl
//   previewTitle.value = row.originalName
//   previewVisible.value = true
// }

// 复制链接
const handleCopyLink = async (row: Material) => {
  if (!row.fileUrl) {
    ElMessage.error('资源链接不存在')
    return
  }

  try {
    let copied = false

    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(row.fileUrl)
        copied = true
      } catch {
        // 受浏览器权限限制时，继续使用兼容方案复制
      }
    }

    if (!copied) {
      const textarea = document.createElement('textarea')
      textarea.value = row.fileUrl
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      textarea.setSelectionRange(0, textarea.value.length)
      copied = document.execCommand('copy')
      document.body.removeChild(textarea)
    }

    if (!copied) throw new Error('复制失败')
    ElMessage.success('链接已复制到剪贴板')
  } catch {
    ElMessage.error('复制失败')
  }
}

// 下载文件
const handleDownload = (url: string) => {
  window.open(url, '_blank')
}

// 删除素材
const handleDelete = async (row: Material) => {
  try {
    await ElMessageBox.confirm(`确定要删除 "${row.originalName}" 吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const response = await deleteMaterial(row.id) as ApiResponse
    if (response.code === 200) {
      ElMessage.success('删除成功')
      fetchMaterialList()
    } else {
      ElMessage.error(response.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 分页
const handleSizeChange = (val: number) => {
  pagination.pageSize = val
  fetchMaterialList()
}

const handleCurrentChange = (val: number) => {
  pagination.pageNum = val
  fetchMaterialList()
}

onMounted(() => {
  fetchMaterialList()
})
</script>

<style scoped>
.resource-container {
  background-color: #f5f7fa;
  min-height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.upload-demo {
  margin-bottom: 20px;
}

.upload-progress {
  margin: 16px 0;
  padding: 16px;
  background-color: #f8f9fa;
  border-radius: 8px;
}

.upload-progress-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 14px;
  color: #606266;
}

.upload-file-name {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
  text-align: center;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.preview-content {
  text-align: center;
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-placeholder {
  text-align: center;
  color: #909399;
}

.preview-placeholder p {
  margin: 16px 0;
}

:deep(.el-dialog__body) {
  padding: 20px;
}
</style>
