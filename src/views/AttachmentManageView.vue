<!--
  产品附件管理页面。
  支持按类型和关键词筛选附件，并提供上传、新增、编辑、状态切换和删除功能。
  后端存在新旧字段差异，因此脚本中先标准化返回数据，再生成统一保存参数。
-->
<template>
  <div class="attachment-manage-container viewport-page">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <div class="header-title">
            <el-icon><Paperclip /></el-icon>
            <span>附具管理</span>
          </div>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增附具
          </el-button>
        </div>
      </template>

      <div class="search-wrapper">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="附具标题">
            <el-input
              v-model="searchForm.title"
              placeholder="请输入附具标题"
              clearable
              style="width: 200px"
              @clear="handleSearch"
              @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item label="分类">
            <el-select
              v-model="searchForm.category"
              placeholder="请选择分类"
              clearable
              filterable
              style="width: 150px"
              @change="handleSearch"
            >
              <el-option v-for="category in attachmentCategories" :key="category" :label="category" :value="category" />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select
              v-model="searchForm.status"
              placeholder="请选择状态"
              clearable
              style="width: 120px"
              @change="handleSearch"
            >
              <el-option label="全部" value="" />
              <el-option label="启用" :value="1" />
              <el-option label="禁用" :value="0" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button @click="resetSearch">
              <el-icon><Refresh /></el-icon>
              重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table
        :data="visibleTableData"
        v-loading="loading"
        border
        stripe
        height="100%"
        class="viewport-table"
        table-layout="fixed"
        style="width: 100%"
        :header-cell-style="{ background: '#f5f7fa', color: '#606266', height: '50px' }"
        :row-style="{ height: '60px' }"
      >
        <el-table-column type="index" label="ID" width="55" align="center" :index="getTableIndex" />
        <el-table-column prop="category" label="附具分类" width="85" show-overflow-tooltip />
        <el-table-column prop="title" label="附具标题" min-width="120" show-overflow-tooltip />
        <el-table-column prop="fileType" label="文件类型" width="105" show-overflow-tooltip />
        <el-table-column prop="attachmentUrl" label="文件地址" min-width="150" show-overflow-tooltip />
        <el-table-column label="封面图" width="72" align="center">
          <template #default="{ row }">
            <el-image
              v-if="row.coverImage"
              :src="row.coverImage"
              fit="cover"
              :preview-src-list="[row.coverImage]"
              preview-teleported
              class="cover-image"
            />
            <span v-else class="empty-cover">—</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="85" align="center">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="1"
              :inactive-value="0"
              active-text="启用"
              inactive-text="禁用"
              inline-prompt
              @change="handleStatusChange(row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="145" align="center">
          <template #default="{ row }">{{ formatDate(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="215" align="center">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button size="small" type="primary" plain @click="handleEdit(row)">
                <el-icon><Edit /></el-icon>
                编辑
              </el-button>
              <el-button size="small" type="success" plain @click="handleConfig">
                <el-icon><Paperclip /></el-icon>
                附具配置
              </el-button>
              <el-button size="small" type="danger" plain @click="handleDelete(row)">
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          :current-page="pagination.pageNum"
          :page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <el-dialog
        v-model="editDialogVisible"
        :title="dialogTitle"
        width="550px"
        destroy-on-close
        :close-on-click-modal="false"
        :close-on-press-escape="false"
    >
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="100px">
        <el-form-item label="附具分类" prop="category">
          <el-select v-model="form.category" placeholder="请选择附具分类" class="full-width">
            <el-option v-for="category in attachmentCategoryOptions" :key="category" :label="category" :value="category" />
          </el-select>
        </el-form-item>
        <el-form-item label="附具标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入附具标题" />
        </el-form-item>
        <el-form-item label="附具描述">
          <el-input v-model="form.description" placeholder="请输入附具描述（可选）" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="上传封面图">
          <div class="upload-field">
            <el-upload
              ref="coverUploadRef"
              class="single-file-upload"
              :auto-upload="false"
              :show-file-list="false"
              :multiple="false"
              :limit="1"
              accept="image/*"
              :on-change="handleCoverImageChange"
            >
              <el-button type="primary" :loading="coverUploading">
                <el-icon><Upload /></el-icon>
                上传封面图
              </el-button>
            </el-upload>
            <div v-if="coverImageChanged" class="upload-success">
              {{ dialogType === 'edit' ? '封面图已修改' : '封面图已上传' }}
            </div>
          </div>
        </el-form-item>
        <el-form-item label="上传画册" prop="fileUrl">
          <div class="upload-field">
            <el-upload
              ref="brochureUploadRef"
              class="single-file-upload"
              :auto-upload="false"
              :show-file-list="false"
              :multiple="false"
              :limit="1"
              :on-change="handleBrochureFileChange"
            >
              <el-button type="primary" :loading="brochureUploading">
                <el-icon><Upload /></el-icon>
                上传画册
              </el-button>
            </el-upload>
            <div v-if="brochureChanged" class="upload-success">
              {{ dialogType === 'edit' ? '画册已修改' : '画册已上传' }}
            </div>
          </div>
        </el-form-item>
        <el-form-item label="文件类型" prop="fileType">
          <span class="upload-value">{{ form.fileType || '上传画册后自动生成' }}</span>
        </el-form-item>
        <el-form-item label="文件大小">
          <span class="upload-value">{{ formatFileSize(form.fileSize) }}</span>
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" inline-prompt>
            <template #active>启用</template>
            <template #inactive>禁用</template>
          </el-switch>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="submitting" @click="submitForm">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { Delete, Edit, Paperclip, Plus, Refresh, Search, Upload } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, UploadFile, UploadInstance } from 'element-plus'
import {
  addAttachment,
  deleteAttachment,
  getAllAttachments,
  getAttachmentCategories,
  getAttachmentDetail,
  uploadAttachmentFile,
  updateAttachment,
  type ApiResponse,
  type ProductAttachment,
  type ProductAttachmentSaveParams
} from '@/api/attachment'

const formRef = ref<FormInstance>()
const coverUploadRef = ref<UploadInstance>()
const brochureUploadRef = ref<UploadInstance>()
const loading = ref(false)
const submitting = ref(false)
const coverUploading = ref(false)
const brochureUploading = ref(false)
const coverImageChanged = ref(false)
const brochureChanged = ref(false)
const editDialogVisible = ref(false)
const dialogType = ref<'add' | 'edit'>('add')
const tableData = ref<ProductAttachment[]>([])
const attachmentCategories = ref<string[]>([])
const attachmentCategoryOptions = ['1']

// 接口一次返回完整结果，页面在前端切片显示当前页。
// 搜索条件变化后会重新请求并把页码重置为第一页。
const visibleTableData = computed(() => {
  const start = (pagination.pageNum - 1) * pagination.pageSize
  return tableData.value.slice(start, start + pagination.pageSize)
})

const getTableIndex = (index: number) => (pagination.pageNum - 1) * pagination.pageSize + index + 1

const searchForm = reactive({
  title: '',
  category: '',
  status: '' as number | ''
})

const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

const form = reactive<ProductAttachment>({
  category: attachmentCategoryOptions[0],
  fileUrl: '',
  fileType: '',
  fileSize: 0,
  coverImage: '',
  title: '',
  description: '',
  sortOrder: 0,
  status: 1
})

const formRules = {
  category: [{ required: true, message: '请选择附具分类', trigger: 'change' }],
  title: [{ required: true, message: '请输入附具标题', trigger: 'blur' }],
  fileUrl: [{ required: true, message: '请输入文件地址', trigger: 'blur' }],
  fileType: [{ required: true, message: '请输入文件类型', trigger: 'blur' }]
}

const dialogTitle = computed(() => dialogType.value === 'add' ? '新增附具' : '编辑附具')

// 后端时间可能缺少时区或格式不统一，统一转成页面需要的年月日时分秒。
const formatDate = (dateString?: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return dateString
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

const getAttachmentSortTime = (attachment: ProductAttachment) => {
  const timestamp = attachment.createTime ? new Date(attachment.createTime).getTime() : Number.NaN
  return Number.isNaN(timestamp) ? 0 : timestamp
}

const formatFileSize = (size?: number) => {
  if (!size) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const index = Math.min(Math.floor(Math.log(size) / Math.log(1024)), units.length - 1)
  return `${(size / Math.pow(1024, index)).toFixed(index === 0 ? 0 : 2)} ${units[index]}`
}

// 兼容后端曾使用过的同义字段，页面后续只使用标准字段。
// 这样模板不需要到处判断 attachmentUrl、fileUrl、category 等旧字段。
const normalizeAttachment = (attachment: ProductAttachment): ProductAttachment => ({
  ...attachment,
  attachmentType: attachment.attachmentType ?? attachment.category ?? attachment.fileType ?? attachment.fieldType ?? '',
  attachmentUrl: attachment.attachmentUrl ?? attachment.fileUrl ?? '',
  fileUrl: attachment.fileUrl ?? attachment.attachmentUrl ?? '',
  title: attachment.title ?? '',
  sortOrder: attachment.sortOrder ?? 0,
  status: attachment.status ?? 1
})

// 保存前只挑选后端接受的字段，避免把页面临时状态一起提交。
const toSavePayload = (attachment: ProductAttachment): ProductAttachmentSaveParams => ({
  id: attachment.id,
  title: attachment.title ?? '',
  description: attachment.description || undefined,
  coverImage: attachment.coverImage || undefined,
  category: attachment.category || attachmentCategoryOptions[0],
  fileUrl: attachment.fileUrl ?? attachment.attachmentUrl ?? '',
  fileType: attachment.fileType ?? '',
  fileSize: attachment.fileSize ?? 0,
  sortOrder: attachment.sortOrder ?? 0,
  status: attachment.status ?? 1
})

// 分类接口可能返回字符串、对象或嵌套结构，这里统一提取可显示的名称。
const toCategoryName = (item: unknown): string | undefined => {
  if (typeof item === 'string' || typeof item === 'number') return String(item)
  if (item && typeof item === 'object') {
    const category = item as Record<string, unknown>
    const value = category.name ?? category.title ?? category.label ?? category.value ?? category.category
    if (typeof value === 'string' || typeof value === 'number') return String(value)
  }
  return undefined
}

// 分类接口失败时保留默认选项，附件表单仍然可以正常打开。
const fetchAttachmentCategories = async () => {
  try {
    const response = await getAttachmentCategories() as ApiResponse<unknown>
    if (response.code === 200 && Array.isArray(response.data)) {
      attachmentCategories.value = [...new Set(response.data.map(toCategoryName).filter((value): value is string => Boolean(value)))]
    }
  } catch (error) {
    console.warn('获取附具分类失败:', error)
  }
}

// 加载后先标准化字段，再按更新时间倒序排列，确保最新内容在前。
const fetchAttachments = async () => {
  loading.value = true
  try {
    const response = await getAllAttachments({
      ...(searchForm.title ? { title: searchForm.title } : {}),
      ...(searchForm.category ? { category: searchForm.category } : {}),
      ...(searchForm.status === '' ? {} : { status: searchForm.status })
    }) as ApiResponse<ProductAttachment[]>

    if (response.code === 200 && Array.isArray(response.data)) {
      tableData.value = response.data
        .map(normalizeAttachment)
        .sort((left, right) => getAttachmentSortTime(right) - getAttachmentSortTime(left) || (right.id ?? 0) - (left.id ?? 0))
      pagination.total = tableData.value.length
      if ((pagination.pageNum - 1) * pagination.pageSize >= pagination.total) {
        pagination.pageNum = 1
      }
      return
    }
    ElMessage.error(response.message || '获取附具列表失败')
  } catch (error) {
    console.error('获取附具列表失败:', error)
    ElMessage.error('获取附具列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.pageNum = 1
  fetchAttachments()
}

const resetSearch = () => {
  searchForm.title = ''
  searchForm.category = ''
  searchForm.status = ''
  handleSearch()
}

// 新增时显式重置所有字段和上传状态，避免沿用上一次编辑的文件。
const handleAdd = () => {
  dialogType.value = 'add'
  coverImageChanged.value = false
  brochureChanged.value = false
  Object.assign(form, {
    id: undefined,
    category: attachmentCategoryOptions[0],
    fileUrl: '',
    fileType: '',
    fileSize: 0,
    coverImage: '',
    title: '',
    description: '',
    sortOrder: 0,
    status: 1
  })
  editDialogVisible.value = true
}

// 编辑前读取详情而不是只使用列表行，确保弹窗拿到完整附件信息。
const handleEdit = async (row: ProductAttachment) => {
  dialogType.value = 'edit'
  coverImageChanged.value = false
  brochureChanged.value = false
  Object.assign(form, normalizeAttachment(row))
  editDialogVisible.value = true

  if (!row.id) return
  try {
    const response = await getAttachmentDetail(row.id) as ApiResponse<ProductAttachment>
    if (response.code === 200 && response.data) {
      Object.assign(form, normalizeAttachment(response.data))
    }
  } catch (error) {
    console.warn('获取附具详情失败，使用列表数据编辑:', error)
  }
}

// 封面和画册上传分别维护 loading 与 changed 状态。
// changed 用于区分“保留旧文件”和“用户重新选择了文件”。
const handleCoverImageChange = async (uploadFile: UploadFile) => {
  const file = uploadFile.raw
  if (!file) return

  coverUploading.value = true
  try {
    const result = await uploadAttachmentFile(file)
    form.coverImage = result.fileUrl
    coverImageChanged.value = true
    ElMessage.success('封面图上传成功')
  } catch (error) {
    console.error('封面图上传失败:', error)
    ElMessage.error(error instanceof Error ? error.message : '封面图上传失败')
  } finally {
    coverUploading.value = false
    coverUploadRef.value?.clearFiles()
  }
}

const handleBrochureFileChange = async (uploadFile: UploadFile) => {
  const file = uploadFile.raw
  if (!file) return

  brochureUploading.value = true
  try {
    const result = await uploadAttachmentFile(file)
    form.fileUrl = result.fileUrl
    form.fileType = result.fileType
    form.fileSize = result.fileSize
    brochureChanged.value = true
  } catch (error) {
    console.error('画册上传失败:', error)
    ElMessage.error(error instanceof Error ? error.message : '画册上传失败')
  } finally {
    brochureUploading.value = false
    brochureUploadRef.value?.clearFiles()
  }
}

// 表单校验通过后生成标准参数；存在 id 调编辑接口，否则调用新增接口。
const submitForm = async () => {
  if (!formRef.value || !await formRef.value.validate()) return

  submitting.value = true
  try {
    const payload = toSavePayload(form)
    const response = (form.id ? await updateAttachment(payload) : await addAttachment(payload)) as ApiResponse

    if (response.code === 200) {
      ElMessage.success(form.id ? '更新成功' : '新增成功')
      editDialogVisible.value = false
      await fetchAttachments()
    } else {
      ElMessage.error(response.message || '保存失败')
    }
  } catch (error) {
    console.error('保存附具失败:', error)
    ElMessage.error('保存附具失败')
  } finally {
    submitting.value = false
  }
}

// 开关在界面中已先改变，接口失败时必须恢复 previousStatus。
const handleStatusChange = async (row: ProductAttachment) => {
  const previousStatus = row.status === 1 ? 0 : 1
  try {
    const response = await updateAttachment(toSavePayload(row)) as ApiResponse
    if (response.code !== 200) {
      row.status = previousStatus
      ElMessage.error(response.message || '状态变更失败')
    }
  } catch (error) {
    row.status = previousStatus
    console.error('状态变更失败:', error)
    ElMessage.error('状态变更失败')
  }
}

const handleConfig = () => {
  ElMessage.info('附具关联接口暂未接通，暂不可配置关联产品')
}

// 删除属于不可恢复操作，先显示确认框，用户确认后才调用接口。
const handleDelete = (row: ProductAttachment) => {
  if (!row.id) return
  ElMessageBox.confirm(`确定删除附具“${row.title}”吗？删除后不可恢复！`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    const response = await deleteAttachment(row.id!) as ApiResponse
    if (response.code === 200) {
      ElMessage.success('删除成功')
      await fetchAttachments()
    } else {
      ElMessage.error(response.message || '删除失败')
    }
  }).catch(() => undefined)
}

const handleSizeChange = (pageSize: number) => {
  pagination.pageSize = pageSize
  pagination.pageNum = 1
}

const handleCurrentChange = (pageNum: number) => {
  pagination.pageNum = pageNum
}

// 页面首次进入时并行准备分类和附件数据，两者互不依赖。
onMounted(() => {
  fetchAttachments()
  fetchAttachmentCategories()
})
</script>

<style scoped>
.attachment-manage-container {
  min-height: 100%;
  background-color: #f5f7fa;
  overflow-x: hidden;
}

.card-header,
.header-title,
.action-buttons,
.pagination-wrapper,
.dialog-footer {
  display: flex;
}

.card-header {
  align-items: center;
  justify-content: space-between;
}

.header-title {
  align-items: center;
  gap: 8px;
  color: #303133;
  font-size: 18px;
  font-weight: 600;
}

.header-title .el-icon {
  color: #409eff;
  font-size: 20px;
}

.search-wrapper {
  margin-bottom: 20px;
  padding: 16px 20px;
  background: #f8f9fa;
  border-radius: 8px;
}

.search-form,
.search-form .el-form-item {
  margin-bottom: 0;
}

.cover-image {
  width: 40px;
  height: 40px;
  border-radius: 4px;
}

.empty-cover {
  color: #909399;
}

.action-buttons {
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}

.action-buttons .el-button {
  margin: 0;
  padding: 5px 6px;
}

.pagination-wrapper {
  justify-content: flex-end;
  margin-top: 20px;
  padding: 16px 0 8px;
}

.dialog-footer {
  justify-content: flex-end;
  gap: 12px;
}

.full-width {
  width: 100%;
}

.form-tip,
.upload-success {
  margin-top: 4px;
  color: #909399;
  font-size: 12px;
}

.upload-success {
  color: #67c23a;
}

.upload-value {
  color: #606266;
  line-height: 32px;
}

.upload-field {
  min-height: 32px;
}

:deep(.el-table__body-wrapper) {
  overflow-x: hidden;
}

:deep(.single-file-upload) {
  display: block;
}

:deep(.el-dialog__header) {
  margin: 0;
  padding: 20px 24px;
  border-bottom: 1px solid #e4e7ed;
}

:deep(.el-dialog__body) {
  padding: 24px;
}

:deep(.el-dialog__footer) {
  padding: 16px 24px;
  border-top: 1px solid #e4e7ed;
}
</style>
