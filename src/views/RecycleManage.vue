<!--
  回收内容管理页面。
  管理回收模块的标题、说明、图片或视频、排序和启用状态。
  新增和编辑共用同一表单，关闭弹窗时会清理临时预览数据。
-->
<template>
  <div class="recycle-manage viewport-page type-management-page">
    <el-card class="management-panel" shadow="never">
      <template #header>
        <div class="card-header">
          <el-input v-model="searchKeyword" class="search-input" clearable placeholder="搜索类型名称、标题">
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>
          <el-button type="primary" class="add-button" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增
          </el-button>
        </div>
      </template>

      <div class="type-lists" v-loading="loading">
        <el-empty v-if="!loading && recycleGroups.length === 0" description="暂无公共数据" />
        <section v-for="group in recycleGroups" :key="group.key" class="type-group">
          <div class="type-group-header">
            <span class="type-icon" aria-hidden="true"><el-icon><Grid /></el-icon></span>
            <h2 class="type-title">{{ group.label }}</h2>
          </div>
          <el-table :data="group.items" border stripe>
            <el-table-column prop="sortOrder" label="排序" width="100" />
            <el-table-column prop="title" label="标题" width="150" />
            <el-table-column prop="description" label="描述" show-overflow-tooltip />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === 1 ? 'success' : 'warning'">
                  {{ row.status === 1 ? '启用' : '禁用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="180" />
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
                <el-button link type="danger" @click="handleDelete(row.id)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </section>
      </div>
    </el-card>

    <el-dialog
        v-model="dialogVisible"
        :title="dialogTitle"
        width="700px"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
        @closed="resetForm"
    >
      <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-width="120px"
      >
        <el-form-item label="类型名称" prop="typeName">
          <el-select
              v-if="!isEdit"
              v-model="typeSelection"
              filterable
              allow-create
              default-first-option
              placeholder="请选择或输入类型名称"
              style="width: 100%"
              @change="handleTypeSelectionChange"
          >
            <el-option
                v-for="option in typeOptions"
                :key="option.value"
                :label="option.typeName"
                :value="String(option.value)"
            >
              <div class="type-option">
                <span class="type-option-name">{{ option.typeName }}</span>
                <span class="type-option-value">{{ option.value }}</span>
              </div>
            </el-option>
          </el-select>
          <el-input v-else :model-value="editingTypeDisplay" disabled />
          <div v-if="isEdit" class="form-tip">编辑时类型和类型名称不可修改</div>
        </el-form-item>
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number v-model="form.sortOrder" :min="0" />
        </el-form-item>
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入标题" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="4" placeholder="请输入描述" />
        </el-form-item>
        <el-form-item label="图片">
          <div class="media-upload-area">
            <div v-if="form.imageUrl" class="media-preview">
              <img :src="form.imageUrl" alt="图片" class="preview-img" />
              <el-button type="danger" size="small" icon="Delete" @click="clearImage">删除</el-button>
            </div>
            <div v-else class="upload-trigger" @click="triggerImageUpload">
              <el-icon class="upload-icon" size="48" color="#999">
                <Picture />
              </el-icon>
              <span>点击上传图片</span>
            </div>
            <input
                ref="imageInput"
                type="file"
                accept="image/*"
                class="hidden-input"
                @change="handleImageUpload"
            />
          </div>
        </el-form-item>
        <el-form-item label="视频">
          <div class="media-upload-area">
            <div v-if="form.imageVideo" class="media-preview video-preview">
              <video :src="form.imageVideo" controls class="preview-video"></video>
              <el-button type="danger" size="small" icon="Delete" @click="clearVideo">删除</el-button>
            </div>
            <div
                v-else
                class="upload-trigger"
                :class="{ 'is-uploading': videoUploading }"
                @click="triggerVideoUpload"
            >
              <el-icon v-if="videoUploading" class="upload-icon is-loading" size="48" color="#409eff">
                <Loading />
              </el-icon>
              <el-icon v-else class="upload-icon" size="48" color="#999">
                <VideoPlay />
              </el-icon>
              <span>{{ videoUploading ? '视频上传中...' : '点击上传视频' }}</span>
            </div>
            <input
                ref="videoInput"
                type="file"
                accept="video/*"
                class="hidden-input"
                @change="handleVideoUpload"
            />
            <div class="upload-tip">仅支持上传 1 个视频；如需更换，请先删除当前视频</div>
          </div>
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
        <el-button type="primary" :loading="submitting" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Grid, Loading, Picture, Plus, Search, VideoPlay } from '@element-plus/icons-vue'
import { useSiteStore } from '@/store/modules/site'
import { uploadToOss } from '@/api/oss'
import { getRecycleList, addRecycle, updateRecycle, deleteRecycle, type Recycle } from '@/api/recycle'
import '@/assets/type-management.css'

const siteStore = useSiteStore()
const currentSiteId = computed(() => siteStore.currentSiteId)

// 当前站点的列表数据和表格加载状态。
const recycleList = ref<Recycle[]>([])
const loading = ref(false)
const searchKeyword = ref('')

// 新增、编辑共用弹窗和表单，isEdit 用于区分提交接口。
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const editingType = ref<number | null>(null)
const typeSelection = ref('')
const submitting = ref(false)
const videoUploading = ref(false)
const formRef = ref()
const imageInput = ref<HTMLInputElement | null>(null)
const videoInput = ref<HTMLInputElement | null>(null)
let videoUploadRequestId = 0

const form = ref<Recycle>({
  type: null,
  typeName: '',
  sortOrder: 0,
  title: '',
  description: '',
  imageUrl: '',
  imageVideo: '',
  status: 1,
})

const validateTypeName = (_rule: unknown, value: unknown, callback: (error?: Error) => void) => {
  if (!isEdit.value && !String(value ?? '').trim()) {
    callback(new Error('请选择或输入类型名称'))
    return
  }
  callback()
}

const rules = {
  typeName: [{ validator: validateTypeName, trigger: 'change' }],
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  description: [{ required: true, message: '请输入描述', trigger: 'blur' }],
}

type RecycleGroup = {
  key: string
  label: string
  items: Recycle[]
}

const getTypeName = (recycle: Recycle) => {
  const typeName = String(recycle.typeName ?? '').trim()
  return typeName || '未命名类型'
}

const filteredRecycleList = computed(() => {
  const keyword = searchKeyword.value.trim().toLocaleLowerCase()
  if (!keyword) return recycleList.value

  return recycleList.value.filter(recycle => [
    getTypeName(recycle),
    recycle.title,
    recycle.description,
  ].some(value => String(value ?? '').toLocaleLowerCase().includes(keyword)))
})

const recycleGroups = computed<RecycleGroup[]>(() => {
  const groups = new Map<string, RecycleGroup>()

  filteredRecycleList.value.forEach(recycle => {
    const key = String(recycle.type ?? 'unclassified')
    const group = groups.get(key)

    if (group) {
      group.items.push(recycle)
      return
    }

    groups.set(key, {
      key,
      label: getTypeName(recycle),
      items: [recycle],
    })
  })

  return Array.from(groups.values())
    .map(group => ({
      ...group,
      items: [...group.items].sort((first, second) => (
        Number(first.sortOrder ?? 0) - Number(second.sortOrder ?? 0)
      )),
    }))
    .sort((first, second) => first.label.localeCompare(second.label, 'zh-CN', { numeric: true }))
})

const typeOptions = computed(() => {
  const namesByType = new Map<number, string>()

  recycleList.value.forEach(recycle => {
    if (recycle.type === null || recycle.type === undefined) return
    const value = Number(recycle.type)
    if (!Number.isInteger(value) || value < 0) return
    const typeName = String(recycle.typeName ?? '').trim()
    if (!namesByType.has(value) || (!namesByType.get(value) && typeName)) {
      namesByType.set(value, typeName)
    }
  })

  return Array.from(namesByType.entries())
    .map(([value, typeName]) => ({
      value,
      typeName: typeName || '未命名类型',
    }))
    .sort((first, second) => first.value - second.value)
})

const nextType = computed(() => {
  return typeOptions.value.reduce((maximum, option) => Math.max(maximum, option.value), -1) + 1
})

const editingTypeDisplay = computed(() => {
  const typeName = String(form.value.typeName ?? '').trim() || '未命名类型'
  return `${typeName}（${editingType.value ?? '-'}）`
})

const handleTypeSelectionChange = (value: string | number) => {
  const inputValue = String(value).trim()
  const selectedOption = typeOptions.value.find(option => (
    String(option.value) === inputValue || option.typeName === inputValue
  ))

  if (selectedOption) {
    form.value.type = selectedOption.value
    form.value.typeName = selectedOption.typeName
    typeSelection.value = String(selectedOption.value)
  } else {
    form.value.type = nextType.value
    form.value.typeName = inputValue
    typeSelection.value = inputValue
  }
  formRef.value?.clearValidate('typeName')
}

// 根据当前站点读取回收模块数据，任何请求结果都会在 finally 中结束加载状态。
const fetchRecycles = async () => {
  if (!currentSiteId.value) return
  loading.value = true
  try {
    const res = await getRecycleList(currentSiteId.value)
    recycleList.value = (res.data?.records || res.data || []) as Recycle[]
  } catch (error) {
    console.error('获取公共数据列表失败:', error)
    ElMessage.error('加载公共数据列表失败')
  } finally {
    loading.value = false
  }
}

// 新增时使用默认值，并把排序放到当前列表末尾。
const handleAdd = () => {
  isEdit.value = false
  editingType.value = null
  typeSelection.value = ''
  form.value = {
    type: null,
    typeName: '',
    sortOrder: recycleList.value.length,
    title: '',
    description: '',
    imageUrl: '',
    imageVideo: '',
    status: 1,
  }
  dialogTitle.value = '新增公共数据'
  dialogVisible.value = true
}

// 编辑时复制已有记录，用户取消弹窗不会污染表格中的原数据。
const handleEdit = (row: Recycle) => {
  isEdit.value = true
  editingType.value = Number(row.type ?? 0)
  typeSelection.value = String(editingType.value)
  form.value = { ...row, type: editingType.value, typeName: row.typeName ?? '' }
  dialogTitle.value = '编辑公共数据'
  dialogVisible.value = true
}

const handleDelete = async (id: number) => {
  await ElMessageBox.confirm('确认删除该公共数据项吗？', '提示', { type: 'warning' })
  await deleteRecycle(id)
  ElMessage.success('删除成功')
  fetchRecycles()
}

// 图片和视频使用独立的隐藏 input，上传成功后把 OSS 地址写入表单。
const triggerImageUpload = () => {
  imageInput.value?.click()
}

const clearImage = () => {
  form.value.imageUrl = ''
  if (imageInput.value) imageInput.value.value = ''
}

const handleImageUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const files = target.files
  if (!files || files.length === 0) return

  try {
    const url = await uploadToOss(files[0], 'recycle/images')
    form.value.imageUrl = url
    ElMessage.success('图片上传成功')
  } catch (error) {
    console.error('图片上传失败:', error)
    ElMessage.error('图片上传失败')
  } finally {
    if (target) {
      target.value = ''
    }
  }
}

const triggerVideoUpload = () => {
  if (videoUploading.value || form.value.imageVideo) return
  videoInput.value?.click()
}

const clearVideo = () => {
  form.value.imageVideo = ''
  if (videoInput.value) videoInput.value.value = ''
}

const handleVideoUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const files = target.files
  if (!files || files.length === 0) return

  if (videoUploading.value || form.value.imageVideo) {
    target.value = ''
    ElMessage.warning('只能上传一个视频，请先删除当前视频')
    return
  }

  const file = files[0]
  if (!file.type.startsWith('video/')) {
    target.value = ''
    ElMessage.error('请选择视频文件')
    return
  }

  const requestId = ++videoUploadRequestId
  videoUploading.value = true
  try {
    ElMessage.info('正在上传视频...')
    const url = await uploadToOss(file, 'recycle/videos')
    if (requestId !== videoUploadRequestId || !dialogVisible.value) return
    form.value.imageVideo = url
    ElMessage.success('视频上传成功')
  } catch (error) {
    console.error('视频上传失败:', error)
    ElMessage.error('视频上传失败')
  } finally {
    if (requestId === videoUploadRequestId) {
      videoUploading.value = false
    }
    if (target) {
      target.value = ''
    }
  }
}

const resetForm = () => {
  formRef.value?.resetFields()
  videoUploadRequestId += 1
  videoUploading.value = false
  editingType.value = null
  typeSelection.value = ''
  form.value = {
    type: null,
    typeName: '',
    sortOrder: 0,
    title: '',
    description: '',
    imageUrl: '',
    imageVideo: '',
    status: 1,
  }
}

// 校验通过后提交完整表单；成功后关闭弹窗并刷新当前站点列表。
const submitForm = async () => {
  await formRef.value?.validate()
  submitting.value = true
  try {
    const submitData = {
      ...form.value,
      type: isEdit.value ? editingType.value! : Math.trunc(Number(form.value.type)),
      typeName: String(form.value.typeName ?? '').trim(),
      siteId: currentSiteId.value!,
    }

    if (isEdit.value) {
      await updateRecycle(submitData)
      ElMessage.success('更新成功')
    } else {
      await addRecycle(submitData)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchRecycles()
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('操作失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

siteStore.fetchSites()
// 首次进入和站点切换都会重新加载，避免展示上一个站点的内容。
watch(currentSiteId, fetchRecycles, { immediate: true })
</script>

<style scoped>
.recycle-manage {
}
.card-header {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}
.type-lists {
  min-height: 120px;
}
.type-group + .type-group {
  margin-top: 24px;
}
.type-group-header {
  display: flex;
  align-items: center;
  min-height: 32px;
  margin-bottom: 10px;
}
.type-badge {
  margin-right: 10px;
}
.form-tip {
  margin-top: 4px;
  color: #909399;
  font-size: 12px;
}
.type-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  width: 100%;
}
.type-option-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.type-option-value {
  flex-shrink: 0;
  color: #909399;
  font-variant-numeric: tabular-nums;
}
.media-upload-area {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}
.media-preview {
  width: 200px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}
.preview-img {
  width: 100%;
  height: 120px;
  object-fit: cover;
  border-radius: 4px;
}
.video-preview {
  height: auto;
}
.preview-video {
  width: 100%;
  height: 140px;
  object-fit: cover;
  border-radius: 4px;
}
.upload-trigger {
  width: 200px;
  height: 120px;
  border: 2px dashed #d9d9d9;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  transition: border-color 0.3s;
}
.upload-trigger:hover {
  border-color: #409eff;
}
.upload-trigger.is-uploading {
  cursor: not-allowed;
  border-color: #a0cfff;
  background: #ecf5ff;
}
.upload-tip {
  color: #909399;
  font-size: 12px;
  line-height: 1.5;
}
.hidden-input {
  display: none;
}
</style>
