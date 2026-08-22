<!--
  特色内容管理页面。
  管理特色卡片的标题、图标、描述和排序，并提供新增、编辑、预览与删除。
  表格负责快速查看，弹窗负责完整数据录入。
-->
<template>
  <div class="features-manage viewport-page type-management-page">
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
        <el-empty v-if="!loading && featureGroups.length === 0" description="暂无特色数据" />
        <section v-for="group in featureGroups" :key="group.key" class="type-group">
          <div class="type-group-header">
            <span class="type-icon" aria-hidden="true"><el-icon><Grid /></el-icon></span>
            <h2 class="type-title">{{ group.label }}</h2>
          </div>
          <el-table :data="group.items" border stripe>
            <el-table-column prop="sortOrder" label="排序" width="100" />
            <el-table-column prop="title" label="标题" width="150" />
            <el-table-column prop="icon" label="图标名称" width="150" />
            <el-table-column prop="description" label="描述" show-overflow-tooltip />
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
                <el-button link type="danger" @click="handleDelete(row.id)">删除</el-button>
                <el-button link type="info" @click="handlePreview(row)">预览</el-button>
              </template>
            </el-table-column>
          </el-table>
        </section>
      </div>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
        v-model="dialogVisible"
        :title="dialogTitle"
        width="600px"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
        @closed="resetForm"
    >
      <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-width="100px"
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
          <el-input
              v-else
              :model-value="editingTypeDisplay"
              disabled
          />
          <div v-if="isEdit" class="form-tip">编辑时类型和类型名称不可修改</div>
        </el-form-item>
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入特色标题" />
        </el-form-item>
        <el-form-item label="图标名称" prop="icon">
          <el-select
              v-model="form.icon"
              filterable
              allow-create
              default-first-option
              placeholder="请选择或输入图标名称"
          >
            <el-option label="Zap" value="Zap" />
            <el-option label="Shield" value="Shield" />
            <el-option label="Truck" value="Truck" />
            <el-option label="Award" value="Award" />
            <el-option label="Clock" value="Clock" />
            <el-option label="Settings" value="Settings" />
            <el-option label="Star" value="Star" />
            <el-option label="Heart" value="Heart" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input type="textarea" v-model="form.description" rows="4" />
        </el-form-item>
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number v-model="form.sortOrder" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitForm">
          确定
        </el-button>
      </template>
    </el-dialog>

    <!-- 预览弹窗 -->
    <el-dialog
        v-model="previewVisible"
        title="特色预览"
        width="500px"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
    >
      <div class="preview-container">
        <div class="preview-icon">
          <span class="icon-placeholder">{{ previewData.icon }}</span>
        </div>
        <h3 class="preview-title">{{ previewData.title }}</h3>
        <p class="preview-description">{{ previewData.description }}</p>
        <div class="preview-meta">
          <el-tag size="small">{{ getTypeName(previewData) }}</el-tag>
          <span>排序：{{ previewData.sortOrder }}</span>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Grid, Plus, Search } from '@element-plus/icons-vue'
import { useSiteStore } from '@/store/modules/site'
import { getFeaturesList, addFeature, updateFeature, deleteFeature, type Feature } from '@/api/feature'
import '@/assets/type-management.css'

const siteStore = useSiteStore()
const currentSiteId = computed(() => siteStore.currentSiteId)
const featuresList = ref<Feature[]>([])
const loading = ref(false)
const searchKeyword = ref('')

const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const editingType = ref<number | null>(null)
const typeSelection = ref('')
const submitting = ref(false)
const formRef = ref()

const previewVisible = ref(false)
const previewData = ref<Feature>({ type: 0, typeName: '', title: '', icon: '', description: '', sortOrder: 0 })

const form = ref<Feature>({
  type: null,
  typeName: '',
  title: '',
  icon: '',
  description: '',
  sortOrder: 0,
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
  icon: [{ required: true, message: '请选择图标', trigger: 'change' }],
  description: [{ required: true, message: '请输入描述', trigger: 'blur' }],
}

type FeatureGroup = {
  key: string
  label: string
  items: Feature[]
}

const getTypeName = (feature: Feature) => {
  const typeName = String(feature.typeName ?? feature.type_name ?? '').trim()
  return typeName || '未命名类型'
}

const filteredFeaturesList = computed(() => {
  const keyword = searchKeyword.value.trim().toLocaleLowerCase()
  if (!keyword) return featuresList.value

  return featuresList.value.filter(feature => [
    getTypeName(feature),
    feature.title,
    feature.description,
    feature.icon,
  ].some(value => String(value ?? '').toLocaleLowerCase().includes(keyword)))
})

const featureGroups = computed<FeatureGroup[]>(() => {
  const groups = new Map<string, FeatureGroup>()

  filteredFeaturesList.value.forEach(feature => {
    const key = String(feature.type ?? 'unclassified')
    const group = groups.get(key)

    if (group) {
      group.items.push(feature)
      return
    }

    groups.set(key, {
      key,
      label: getTypeName(feature),
      items: [feature],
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

  featuresList.value.forEach(feature => {
    if (feature.type === null || feature.type === undefined) return
    const value = Number(feature.type)
    if (!Number.isInteger(value) || value < 0) return
    const typeName = getTypeName(feature)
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

const fetchFeatures = async () => {
  if (!currentSiteId.value) return
  loading.value = true
  try {
    const res = await getFeaturesList(currentSiteId.value)
    const records = (res.data?.records || res.data || []) as Feature[]
    featuresList.value = records.map(feature => ({
      ...feature,
      typeName: getTypeName(feature),
    }))
  } catch (error) {
    console.error('获取特色列表失败:', error)
    ElMessage.error('加载特色列表失败')
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  isEdit.value = false
  editingType.value = null
  typeSelection.value = ''
  form.value = {
    type: null,
    typeName: '',
    title: '',
    icon: '',
    description: '',
    sortOrder: featuresList.value.length,
  }
  dialogTitle.value = '新增特色'
  dialogVisible.value = true
}

const handleEdit = (row: Feature) => {
  isEdit.value = true
  editingType.value = Number(row.type ?? 0)
  typeSelection.value = String(editingType.value)
  form.value = { ...row, type: editingType.value, typeName: row.typeName ?? '' }
  dialogTitle.value = '编辑特色'
  dialogVisible.value = true
}

const handleDelete = async (id: number) => {
  await ElMessageBox.confirm('确认删除该特色吗？', '提示', { type: 'warning' })
  await deleteFeature(id)
  ElMessage.success('删除成功')
  fetchFeatures()
}

const handlePreview = (row: Feature) => {
  previewData.value = { ...row }
  previewVisible.value = true
}

const resetForm = () => {
  formRef.value?.resetFields()
  editingType.value = null
  typeSelection.value = ''
  form.value = { type: null, typeName: '', title: '', icon: '', description: '', sortOrder: 0 }
}

const submitForm = async () => {
  await formRef.value?.validate()
  submitting.value = true
  try {
    const normalizedTypeName = String(form.value.typeName ?? '').trim()
    const submitData = {
      title: form.value.title,
      icon: form.value.icon,
      description: form.value.description,
      sortOrder: form.value.sortOrder,
      typeName: normalizedTypeName,
      siteId: currentSiteId.value!,
    }

    if (isEdit.value) {
      await updateFeature({
        ...submitData,
        id: form.value.id,
        type: editingType.value!,
      })
      ElMessage.success('更新成功')
    } else {
      await addFeature({
        ...submitData,
        type: Math.trunc(Number(form.value.type)),
      })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchFeatures()
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('操作失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

siteStore.fetchSites()
watch(currentSiteId, fetchFeatures, { immediate: true })
</script>

<style scoped>
.features-manage {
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
.preview-container {
  text-align: center;
  padding: 20px;
}
.preview-icon {
  font-size: 48px;
  width: 80px;
  height: 80px;
  margin: 0 auto 16px;
  background-color: #ecf5ff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #409eff;
}
.icon-placeholder {
  font-size: 32px;
  font-weight: bold;
}
.preview-title {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 12px;
  color: #303133;
}
.preview-description {
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
  margin-bottom: 16px;
}
.preview-meta {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  font-size: 12px;
  color: #909399;
  border-top: 1px solid #ebeef5;
  padding-top: 12px;
}
</style>
