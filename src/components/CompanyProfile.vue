<!-- 关于我们列表管理：支持多条公司简介以及单图、多图上传。 -->
<template>
  <div class="company-profile">
    <div class="toolbar">
      <el-button type="primary" @click="handleAdd">新增</el-button>
    </div>

    <el-table :data="profileList" border stripe v-loading="loading">
      <el-table-column prop="sortOrder" label="排序" width="80" />
      <el-table-column prop="title" label="标题" min-width="180" show-overflow-tooltip />
      <el-table-column label="单图" width="90">
        <template #default="{ row }">
          <el-image
              v-if="row.imageUrl"
              :src="row.imageUrl"
              :preview-src-list="[row.imageUrl]"
              preview-teleported
              fit="cover"
              class="table-image"
          />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="多图" min-width="190">
        <template #default="{ row }">
          <div v-if="row.imageUrls.length" class="table-image-list">
            <el-image
                v-for="(url, index) in row.imageUrls"
                :key="`${url}-${index}`"
                :src="url"
                :preview-src-list="row.imageUrls"
                :initial-index="index"
                preview-teleported
                fit="cover"
                class="table-image"
            />
          </div>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column prop="content" label="内容" min-width="240" show-overflow-tooltip />
      <el-table-column prop="status" label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">
            {{ row.status === 1 ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
        v-model="dialogVisible"
        :title="dialogTitle"
        class="profile-dialog"
        width="760px"
        destroy-on-close
        :close-on-click-modal="false"
        :close-on-press-escape="false"
        @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入标题" />
        </el-form-item>

        <el-form-item label="单图" prop="imageUrl">
          <el-upload
              class="single-image-upload"
              :http-request="handleSingleUpload"
              :show-file-list="false"
              :before-upload="beforeUpload"
              accept="image/*"
          >
            <div
                v-if="form.imageUrl"
                class="single-image-item"
                style="width: 120px; height: 120px; max-width: 120px; max-height: 120px; overflow: hidden"
            >
              <img
                  :src="form.imageUrl"
                  alt="单图预览"
                  width="120"
                  height="120"
                  style="display: block; width: 120px; height: 120px; max-width: 120px; max-height: 120px; object-fit: cover"
              />
              <el-button
                  class="image-remove"
                  type="danger"
                  size="small"
                  circle
                  aria-label="删除单图"
                  @click.stop="form.imageUrl = ''"
              >
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
            <div v-else class="single-upload-trigger">
              <el-icon v-if="singleUploading" class="is-loading"><Loading /></el-icon>
              <el-icon v-else><Plus /></el-icon>
              <span>{{ singleUploading ? '上传中' : '上传单图' }}</span>
            </div>
          </el-upload>
        </el-form-item>

        <el-form-item label="多图" prop="imageUrls">
          <div class="multi-image-upload">
            <div class="multi-image-grid">
              <div
                  v-for="(url, index) in form.imageUrls"
                  :key="`${url}-${index}`"
                  class="multi-image-item"
              >
                <img :src="url" :alt="`关于我们图片${index + 1}`" />
                <el-button
                    class="image-remove"
                    type="danger"
                    size="small"
                    circle
                    aria-label="删除图片"
                    @click="removeMultiImage(index)"
                >
                  <el-icon><Delete /></el-icon>
                </el-button>
              </div>

              <div
                  v-for="image in pendingImages"
                  :key="image.id"
                  class="multi-image-item"
              >
                <img :src="image.previewUrl" :alt="image.name" />
                <div class="uploading-mask">
                  <el-icon class="is-loading"><Loading /></el-icon>
                  <span>上传中</span>
                </div>
              </div>

              <button
                  type="button"
                  class="multi-upload-trigger"
                  :disabled="multiUploading"
                  @click="triggerMultiImageUpload"
              >
                <el-icon><Plus /></el-icon>
                <span>选择多张图片</span>
              </button>
            </div>
            <input
                ref="multiImageInput"
                class="hidden-file-input"
                type="file"
                accept="image/*"
                multiple
                @change="handleMultiSelection"
            />
            <div class="upload-tip">可一次选择多张图片，单张不能超过 10MB</div>
          </div>
        </el-form-item>

        <el-form-item label="内容" prop="content">
          <el-input v-model="form.content" type="textarea" :rows="8" placeholder="请输入公司简介内容" />
        </el-form-item>
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number v-model="form.sortOrder" :min="0" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button
            type="primary"
            :loading="submitting"
            :disabled="singleUploading || multiUploading"
            @click="submitForm"
        >
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, Loading, Plus } from '@element-plus/icons-vue'
import { addContent, deleteContent, editContent, listByType } from '@/api/content'
import { uploadAboutImage } from '@/api/upload'

interface CompanyProfileItem {
  id?: number
  title: string
  imageUrl: string
  imageUrls: string[]
  content: string
  sortOrder: number
  status: number
  createTime?: string
}

const props = defineProps<{ siteId: number }>()

const createEmptyForm = (): CompanyProfileItem => ({
  title: '',
  imageUrl: '',
  imageUrls: [],
  content: '',
  sortOrder: 0,
  status: 1
})

const profileList = ref<CompanyProfileItem[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const submitting = ref(false)
const singleUploading = ref(false)
const multiUploading = ref(false)
const formRef = ref()
const form = ref<CompanyProfileItem>(createEmptyForm())
const multiImageInput = ref<HTMLInputElement | null>(null)
const pendingImages = ref<Array<{ id: string; name: string; previewUrl: string }>>([])
let uploadBatchId = 0

const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入公司简介内容', trigger: 'blur' }]
}

const parseImageUrls = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value
      .filter((url): url is string => typeof url === 'string' && Boolean(url.trim()))
      .map(url => url.trim())
  }
  if (typeof value !== 'string' || !value.trim()) return []

  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed)
      ? parsed
          .filter((url): url is string => typeof url === 'string' && Boolean(url.trim()))
          .map(url => url.trim())
      : [value.trim()]
  } catch {
    return [value.trim()]
  }
}

const getListData = (response: any): any[] => {
  const data = response?.data
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.records)) return data.records
  if (Array.isArray(data?.list)) return data.list
  if (Array.isArray(data?.rows)) return data.rows
  return []
}

const fetchData = async () => {
  if (!props.siteId) return
  loading.value = true
  try {
    const response = await listByType(props.siteId, 'company_profile')
    profileList.value = getListData(response)
      .map(item => ({
        ...item,
        title: item.title || '',
        imageUrl: item.imageUrl || '',
        imageUrls: parseImageUrls(item.imageUrls),
        content: item.content || '',
        sortOrder: Number(item.sortOrder ?? 0),
        status: Number(item.status ?? 1)
      }))
      .sort((first, second) => first.sortOrder - second.sortOrder)
  } catch (error) {
    console.error('获取关于我们列表失败:', error)
    ElMessage.error('加载关于我们列表失败')
  } finally {
    loading.value = false
  }
}

const beforeUpload = (file: File) => {
  if (!file.type.startsWith('image/')) {
    ElMessage.error(`${file.name} 不是图片文件`)
    return false
  }
  if (file.size / 1024 / 1024 >= 10) {
    ElMessage.error(`${file.name} 不能超过 10MB`)
    return false
  }
  return true
}

const handleSingleUpload = async (options: any) => {
  singleUploading.value = true
  try {
    const url = await uploadAboutImage(options.file, 'company')
    form.value.imageUrl = url
    ElMessage.success('单图上传成功')
    return { url }
  } catch (error) {
    ElMessage.error('单图上传失败')
    throw error
  } finally {
    singleUploading.value = false
  }
}

const triggerMultiImageUpload = () => {
  if (multiUploading.value) return
  multiImageInput.value?.click()
}

const handleMultiSelection = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const selectedFiles = Array.from(input.files || [])
  input.value = ''

  const files = selectedFiles.filter(beforeUpload)
  if (files.length === 0) return

  const batchId = ++uploadBatchId
  const siteId = props.siteId
  const previews = files.map((file, index) => ({
    id: `${batchId}-${index}`,
    name: file.name,
    previewUrl: URL.createObjectURL(file)
  }))

  pendingImages.value = previews
  multiUploading.value = true

  try {
    const results = await Promise.allSettled(
      files.map(file => uploadAboutImage(file, 'company/gallery'))
    )
    const urls = results.flatMap(result => result.status === 'fulfilled' ? [result.value] : [])
    const failedCount = results.length - urls.length

    if (batchId === uploadBatchId && siteId === props.siteId) {
      form.value.imageUrls.push(...urls)
    }

    if (urls.length > 0) ElMessage.success(`成功上传 ${urls.length} 张图片`)
    if (failedCount > 0) ElMessage.error(`${failedCount} 张图片上传失败`)
  } finally {
    previews.forEach(image => URL.revokeObjectURL(image.previewUrl))
    if (batchId === uploadBatchId) {
      pendingImages.value = []
      multiUploading.value = false
    }
  }
}

const removeMultiImage = (index: number) => {
  form.value.imageUrls.splice(index, 1)
}

const clearPendingImages = () => {
  uploadBatchId += 1
  pendingImages.value.forEach(image => URL.revokeObjectURL(image.previewUrl))
  pendingImages.value = []
  multiUploading.value = false
  if (multiImageInput.value) multiImageInput.value.value = ''
}

const handleAdd = () => {
  isEdit.value = false
  form.value = {
    ...createEmptyForm(),
    sortOrder: profileList.value.length
  }
  dialogTitle.value = '新增关于我们'
  dialogVisible.value = true
}

const handleEdit = (row: CompanyProfileItem) => {
  isEdit.value = true
  form.value = {
    ...row,
    imageUrls: [...row.imageUrls]
  }
  dialogTitle.value = '编辑关于我们'
  dialogVisible.value = true
}

const handleDelete = async (id?: number) => {
  if (!id) return
  await ElMessageBox.confirm('确认删除该关于我们内容吗？', '提示', { type: 'warning' })
  await deleteContent(id)
  ElMessage.success('删除成功')
  await fetchData()
}

const resetForm = () => {
  clearPendingImages()
  formRef.value?.resetFields()
  form.value = createEmptyForm()
  singleUploading.value = false
}

const submitForm = async () => {
  if (singleUploading.value || multiUploading.value) {
    ElMessage.warning('请等待图片上传完成')
    return
  }

  await formRef.value?.validate()
  submitting.value = true
  try {
    const params = {
      siteId: props.siteId,
      type: 'company_profile',
      title: form.value.title,
      content: form.value.content,
      imageUrl: form.value.imageUrl,
      imageUrls: form.value.imageUrls,
      status: form.value.status,
      sortOrder: form.value.sortOrder
    }

    if (isEdit.value && form.value.id) {
      await editContent({ id: form.value.id, ...params })
      ElMessage.success('更新成功')
    } else {
      await addContent(params)
      ElMessage.success('新增成功')
    }

    dialogVisible.value = false
    await fetchData()
  } catch (error) {
    console.error('保存关于我们内容失败:', error)
    ElMessage.error('保存失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

watch(() => props.siteId, newSiteId => {
  clearPendingImages()
  profileList.value = []
  if (newSiteId) fetchData()
}, { immediate: true })
</script>

<style scoped>
.toolbar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 16px;
}

.table-image-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.table-image {
  width: 52px;
  height: 52px;
  border-radius: 4px;
}

:deep(.profile-dialog .el-dialog__body) {
  overflow-x: hidden;
}

:deep(.profile-dialog .el-form-item__content) {
  min-width: 0;
}

:deep(.single-image-upload),
:deep(.single-image-upload .el-upload) {
  display: block;
  width: 120px;
  max-width: 120px;
  height: 120px;
  max-height: 120px;
  overflow: hidden;
}

:deep(.single-image-upload img) {
  display: block;
  width: 120px !important;
  max-width: 120px !important;
  height: 120px !important;
  max-height: 120px !important;
  object-fit: cover !important;
}

.single-image-item,
.single-upload-trigger,
.multi-image-item,
.multi-upload-trigger {
  position: relative;
  width: 120px;
  height: 120px;
  overflow: hidden;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  box-sizing: border-box;
  max-width: 120px;
  max-height: 120px;
}

.single-image-item img,
.multi-image-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.single-upload-trigger,
.multi-upload-trigger {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
  justify-content: center;
  color: #606266;
  cursor: pointer;
  background: #fafafa;
  border-style: dashed;
}

.single-upload-trigger:hover,
.multi-upload-trigger:hover:not(:disabled) {
  color: #409eff;
  border-color: #409eff;
}

.multi-image-upload {
  width: 100%;
}

.multi-image-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.image-remove {
  position: absolute;
  top: 6px;
  right: 6px;
}

.uploading-mask {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: rgb(0 0 0 / 50%);
}

.multi-upload-trigger:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.hidden-file-input {
  display: none;
}

.upload-tip {
  margin-top: 8px;
  color: #909399;
  font-size: 12px;
}
</style>
