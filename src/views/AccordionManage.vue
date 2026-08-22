<!--
  手风琴内容管理页面。
  负责列表加载、新增、编辑、删除、状态切换和媒体预览。
  表单提交前会整理字段；接口失败时保留当前数据并向用户显示错误。
-->
<template>
  <div class="accordion-manage viewport-page">
    <el-card class="management-panel" shadow="never">
      <template #header>
        <div class="card-header">
          <el-input
              v-model="searchKeyword"
              class="search-input"
              clearable
              placeholder="搜索类型名称、标题"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-button type="primary" class="add-button" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增
          </el-button>
        </div>
      </template>

      <div class="type-lists" v-loading="loading">
        <el-empty v-if="!loading && accordionGroups.length === 0" description="暂无多功能数据" />
        <section v-for="group in accordionGroups" :key="group.key" class="type-group">
          <div class="type-group-header">
            <span class="type-icon" aria-hidden="true">
              <el-icon><Grid /></el-icon>
            </span>
            <h2 class="type-title">{{ group.label }}</h2>
          </div>
          <el-table :data="group.items" border stripe>
            <el-table-column prop="sortOrder" label="排序" width="100"/>
            <el-table-column prop="title" label="标题" width="150"/>
            <el-table-column prop="subtitle" label="副标题" width="150"/>
            <el-table-column prop="description" label="描述" show-overflow-tooltip/>
            <el-table-column prop="icon" label="图标" width="100"/>
            <el-table-column label="媒体预览" width="120">
              <template #default="{ row }">
                <div class="preview-thumb">
                  <el-image v-if="row.bgImage && !isVideo(row.bgImage)" :src="row.bgImage" fit="cover" />
                  <video v-else-if="isVideo(row.bgImage)" :src="row.bgImage" muted class="video-thumb" />
                  <span v-else class="no-media">无</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="colorClass" label="颜色类" width="150"/>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === 1 ? 'success' : 'warning'">{{ row.status === 1 ? '启用' : '禁用' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="180"/>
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
          <el-input-number v-model="form.sortOrder" :min="0"/>
        </el-form-item>
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入标题"/>
        </el-form-item>
        <el-form-item label="副标题" prop="subtitle">
          <el-input v-model="form.subtitle" placeholder="请输入副标题"/>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="4" placeholder="请输入描述"/>
        </el-form-item>
        <el-form-item label="图标" prop="icon">
          <el-select v-model="form.icon" placeholder="请选择图标">
            <el-option v-for="icon in iconOptions" :key="icon.value" :label="icon.label" :value="icon.value"/>
          </el-select>
        </el-form-item>
        <el-form-item label="背景图片">
          <div class="image-upload-area">
            <div v-if="form.bgImage" class="image-preview">
              <img
                  :src="form.bgImage"
                  alt="背景图片"
                  class="preview-img"
                  title="点击更换图片"
                  @click="triggerBgImageUpload"
              />
              <div class="image-actions">
                <el-button
                    type="primary"
                    size="small"
                    :loading="uploading"
                    @click="triggerBgImageUpload"
                >
                  更换图片
                </el-button>
                <el-button
                    type="danger"
                    size="small"
                    plain
                    :disabled="uploading"
                    @click="form.bgImage = ''"
                >
                  删除图片
                </el-button>
              </div>
            </div>
            <div v-else class="upload-trigger" :class="{disabled: uploading}" @click="triggerBgImageUpload">
              <el-icon class="upload-icon" size="48" color="#999">
                <Upload/>
              </el-icon>
              <span>{{ uploading ? '正在上传...' : '点击上传背景图片' }}</span>
            </div>
            <input
                ref="bgImageInput"
                type="file"
                accept="image/*"
                class="hidden-input"
                @change="handleBgImageUpload"
            />
          </div>
        </el-form-item>
        <el-form-item label="颜色类" prop="colorClass">
          <el-select v-model="form.colorClass" placeholder="请选择颜色">
            <el-option v-for="color in colorOptions" :key="color.value" :label="color.label" :value="color.value"/>
          </el-select>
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
import {computed, ref, watch} from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import {Grid, Plus, Search, Upload} from '@element-plus/icons-vue'
import {useSiteStore} from '@/store/modules/site'
import {uploadToOss} from '@/api/oss'
import {getAccordionList, addAccordion, updateAccordion, deleteAccordion, type Accordion} from '@/api/accordion'

const siteStore = useSiteStore()
const currentSiteId = computed(() => siteStore.currentSiteId)

// 列表状态：accordionList 保存当前站点的数据，loading 控制表格加载提示。
const accordionList = ref<Accordion[]>([])
const loading = ref(false)
const searchKeyword = ref('')

// 弹窗状态：新增和编辑共用一个表单，通过 isEdit 判断最终调用哪个接口。
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const editingType = ref<number | null>(null)
const typeSelection = ref('')
const submitting = ref(false)
const uploading = ref(false)
const formRef = ref()
const bgImageInput = ref<HTMLInputElement | null>(null)

const isVideo = (url: string) => /\.(mp4|webm|ogg|mov)$/i.test(url)


const form = ref<Accordion>({
  type: null,
  typeName: '',
  sortOrder: 0,
  title: '',
  subtitle: '',
  description: '',
  icon: '',
  bgImage: '',
  colorClass: '',
  status: 1,
})

const iconOptions = [
  {label: 'HomeIcon', value: 'HomeIcon'},
  {label: 'Zap', value: 'Zap'},
  {label: 'Droplets', value: 'Droplets'},
  {label: 'ShieldCheck', value: 'ShieldCheck'},
  {label: 'Leaf', value: 'Leaf'},
  {label: 'LayoutGrid', value: 'LayoutGrid'},
  {label: 'Building', value: 'Building'},
  {label: 'Wrench', value: 'Wrench'},
  {label: 'Cpu', value: 'Cpu'},
  {label: 'Lightbulb', value: 'Lightbulb'},
]

const colorOptions = [
  {label: '蓝色 bg-blue-900/80', value: 'bg-blue-900/80'},
  {label: '翡翠绿 bg-emerald-800/80', value: 'bg-emerald-800/80'},
  {label: '深蓝灰 bg-slate-800/80', value: 'bg-slate-800/80'},
  {label: '青色 bg-cyan-800/80', value: 'bg-cyan-800/80'},
  {label: '绿色 bg-green-800/80', value: 'bg-green-800/80'},
  {label: '靛蓝 bg-indigo-900/80', value: 'bg-indigo-900/80'},
]

const validateTypeName = (_rule: unknown, value: unknown, callback: (error?: Error) => void) => {
  if (!isEdit.value && !String(value ?? '').trim()) {
    callback(new Error('请选择或输入类型名称'))
    return
  }
  callback()
}

const rules = {
  typeName: [{validator: validateTypeName, trigger: 'change'}],
  title: [{required: true, message: '请输入标题', trigger: 'blur'}],
  subtitle: [{required: true, message: '请输入副标题', trigger: 'blur'}],
  description: [{required: true, message: '请输入描述', trigger: 'blur'}],
  icon: [{required: true, message: '请选择图标', trigger: 'change'}],
  colorClass: [{required: true, message: '请选择颜色', trigger: 'change'}],
}

type AccordionGroup = {
  key: string
  label: string
  items: Accordion[]
}

const getTypeName = (accordion: Accordion) => {
  const typeName = String(accordion.typeName ?? '').trim()
  return typeName || '未命名类型'
}

const filteredAccordionList = computed(() => {
  const keyword = searchKeyword.value.trim().toLocaleLowerCase()
  if (!keyword) return accordionList.value

  return accordionList.value.filter(accordion => [
    accordion.typeName,
    accordion.title,
    accordion.subtitle,
    accordion.description,
  ].some(value => String(value ?? '').toLocaleLowerCase().includes(keyword)))
})

const accordionGroups = computed<AccordionGroup[]>(() => {
  const groups = new Map<string, AccordionGroup>()

  filteredAccordionList.value.forEach(accordion => {
    const key = String(accordion.type ?? 'unclassified')
    const group = groups.get(key)
    if (group) {
      group.items.push(accordion)
      return
    }
    groups.set(key, {
      key,
      label: getTypeName(accordion),
      items: [accordion],
    })
  })

  return Array.from(groups.values())
    .map(group => ({
      ...group,
      items: [...group.items].sort((first, second) => (
        Number(first.sortOrder ?? 0) - Number(second.sortOrder ?? 0)
      )),
    }))
    .sort((first, second) => first.label.localeCompare(second.label, 'zh-CN', {numeric: true}))
})

const typeOptions = computed(() => {
  const namesByType = new Map<number, string>()

  accordionList.value.forEach(accordion => {
    if (accordion.type === null || accordion.type === undefined) return
    const value = Number(accordion.type)
    if (!Number.isInteger(value) || value < 0) return
    const typeName = String(accordion.typeName ?? '').trim()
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

const normalizeAccordionRecords = (response: unknown): Accordion[] => {
  const payload = response && typeof response === 'object' && 'data' in response
    ? (response as {data?: unknown}).data
    : response

  if (Array.isArray(payload)) return payload as Accordion[]
  if (!payload || typeof payload !== 'object') return []

  const collection = payload as {
    records?: unknown
    list?: unknown
    content?: unknown
  }
  const records = collection.records ?? collection.list ?? collection.content
  if (Array.isArray(records)) return records as Accordion[]

  const record = payload as Partial<Accordion>
  if (record.id !== undefined || record.type !== undefined || record.title !== undefined) {
    return [record as Accordion]
  }

  return []
}

// 读取当前站点的全部手风琴条目。切换站点时 watch 会自动再次调用。
const fetchAccordions = async () => {
  if (!currentSiteId.value) return
  loading.value = true
  try {
    const res = await getAccordionList(currentSiteId.value)
    accordionList.value = normalizeAccordionRecords(res)
  } catch (error) {
    console.error('获取多功能列表失败:', error)
    ElMessage.error('加载多功能列表失败')
  } finally {
    loading.value = false
  }
}

// 打开新增弹窗前创建干净的默认值，避免残留上一次编辑的数据。
const handleAdd = () => {
  isEdit.value = false
  editingType.value = null
  typeSelection.value = ''
  form.value = {
    type: null,
    typeName: '',
    sortOrder: accordionList.value.length,
    title: '',
    subtitle: '',
    description: '',
    icon: '',
    bgImage: '',
    colorClass: '',
    status: 1,
  }
  dialogTitle.value = '新增多功能项'
  dialogVisible.value = true
}

// 编辑时复制行数据，不直接修改表格中的原对象；点击保存后才写入后端。
const handleEdit = (row: Accordion) => {
  isEdit.value = true
  editingType.value = Number(row.type ?? 0)
  typeSelection.value = String(editingType.value)
  form.value = {...row, type: editingType.value, typeName: row.typeName ?? ''}
  dialogTitle.value = '编辑多功能项'
  dialogVisible.value = true
}

const handleDelete = async (id: number) => {
  await ElMessageBox.confirm('确认删除该多功能项吗？', '提示', {type: 'warning'})
  await deleteAccordion(id)
  ElMessage.success('删除成功')
  fetchAccordions()
}

// 文件选择框保持隐藏，由按钮主动触发；上传成功后只保存返回的资源地址。
const triggerBgImageUpload = () => {
  if (uploading.value) return
  bgImageInput.value?.click()
}

const handleBgImageUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const files = target.files
  if (!files || files.length === 0) return

  try {
    uploading.value = true
    const url = await uploadToOss(files[0], 'accordion/images')
    form.value.bgImage = url
    ElMessage.success('图片上传成功')
  } catch (error) {
    console.error('图片上传失败:', error)
    ElMessage.error('图片上传失败')
  } finally {
    uploading.value = false
    if (target) {
      target.value = ''
    }
  }
}

const resetForm = () => {
  formRef.value?.resetFields()
  editingType.value = null
  typeSelection.value = ''
  form.value = {
    type: null,
    typeName: '',
    sortOrder: 0,
    title: '',
    subtitle: '',
    description: '',
    icon: '',
    bgImage: '',
    colorClass: '',
    status: 1,
  }
}

// 先执行表单校验，再根据 isEdit 调用新增或编辑接口。
// 请求完成后重新读取列表，确保页面显示后端最终保存的数据。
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
      await updateAccordion(submitData)
      ElMessage.success('更新成功')
    } else {
      await addAccordion(submitData)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    await fetchAccordions()
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('操作失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

siteStore.fetchSites()
// immediate 让页面首次进入时也执行一次，不需要额外调用 onMounted。
watch(currentSiteId, fetchAccordions, {immediate: true})
</script>

<style scoped>
.accordion-manage {
  color: #172b4d;
}

.management-panel {
  border: 1px solid #e6ecf5;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 10px 32px rgb(31 59 115 / 8%);
}

.management-panel :deep(.el-card__header) {
  padding: 18px 24px;
  border-bottom: 1px solid #e8edf5;
}

.management-panel :deep(.el-card__body) {
  padding: 20px 24px 24px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.search-input {
  width: min(360px, 60%);
}

.search-input :deep(.el-input__wrapper) {
  min-height: 40px;
  border-radius: 8px;
  box-shadow: 0 0 0 1px #dbe3ef inset, 0 3px 10px rgb(43 75 125 / 5%);
}

.add-button {
  min-width: 94px;
  height: 40px;
  border: 0;
  border-radius: 8px;
  background: #3478f6;
  box-shadow: 0 6px 14px rgb(52 120 246 / 22%);
  font-weight: 600;
}

.type-lists {
  flex: 1;
  min-height: 120px;
  overflow: auto;
  padding: 2px;
}

.type-group + .type-group {
  margin-top: 18px;
}

.type-group {
  overflow: hidden;
  border: 1px solid #e2e8f1;
  border-radius: 10px;
  background: #fff;
}

.type-group-header {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 72px;
  padding: 14px 18px;
  border-bottom: 1px solid #e8edf5;
}

.type-icon {
  display: inline-flex;
  flex: 0 0 42px;
  width: 42px;
  height: 42px;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: #3478f6;
  box-shadow: 0 6px 14px rgb(52 120 246 / 22%);
  color: #fff;
  font-size: 22px;
}

.type-title {
  overflow: hidden;
  margin: 0;
  color: #15294a;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.type-group :deep(.el-table) {
  --el-table-border-color: #e8edf5;
  --el-table-header-bg-color: #f6f8fc;
  --el-table-row-hover-bg-color: #f4f8ff;
  color: #243955;
}

.type-group :deep(.el-table th.el-table__cell) {
  height: 48px;
  color: #4b607d;
  font-weight: 600;
}

.type-group :deep(.el-table td.el-table__cell) {
  height: 60px;
}

.type-group :deep(.el-table--border::before),
.type-group :deep(.el-table--border::after),
.type-group :deep(.el-table__inner-wrapper::before) {
  display: none;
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

.image-upload-area {
}

.image-preview {
  width: 200px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.preview-img {
  width: 100%;
  height: 120px;
  object-fit: cover;
  border-radius: 4px;
  cursor: pointer;
}

.image-actions {
  display: flex;
  justify-content: center;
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

.upload-trigger.disabled {
  cursor: wait;
  opacity: 0.7;
}

.hidden-input {
  display: none;
}

.preview-thumb {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  border-radius: 4px;
  overflow: hidden;
}
.preview-thumb .el-image {
  width: 100%;
  height: 100%;
}
.video-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

@media (max-width: 768px) {
  .management-panel :deep(.el-card__header),
  .management-panel :deep(.el-card__body) {
    padding: 14px;
  }

  .card-header {
    align-items: stretch;
    flex-direction: column;
    gap: 12px;
  }

  .search-input,
  .add-button {
    width: 100%;
  }

  .type-group-header {
    min-height: 62px;
    padding: 10px 14px;
  }

  .type-icon {
    flex-basis: 38px;
    width: 38px;
    height: 38px;
  }

  .type-title {
    font-size: 18px;
  }
}
</style>
