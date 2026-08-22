<!--
  企业数据模块管理页面。
  维护首页展示的数据指标，包含列表、表单、图片上传、排序、预览和删除。
  所有记录都按当前站点读取，切换站点后会自动刷新。
-->
<template>
  <div class="fact-manage viewport-page type-management-page">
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
        <el-empty v-if="!loading && factGroups.length === 0" description="暂无企业数据" />
        <section v-for="group in factGroups" :key="group.key" class="type-group">
          <div class="type-group-header">
            <span class="type-icon" aria-hidden="true"><el-icon><Grid /></el-icon></span>
            <h2 class="type-title">{{ group.label }}</h2>
          </div>
          <el-table :data="group.items" border stripe>
            <el-table-column prop="mainTitle" label="主标题" min-width="180">
              <template #default="{ row }">
                <div class="two-line-text" :title="row.mainTitle">{{ row.mainTitle }}</div>
              </template>
            </el-table-column>
            <el-table-column prop="mainSubtitle" label="副标题" min-width="220">
              <template #default="{ row }">
                <div class="two-line-text" :title="row.mainSubtitle">{{ row.mainSubtitle }}</div>
              </template>
            </el-table-column>
            <el-table-column prop="mainDescription" label="描述" min-width="260">
              <template #default="{ row }">
                <div class="two-line-text" :title="row.mainDescription">{{ row.mainDescription }}</div>
              </template>
            </el-table-column>
            <el-table-column prop="slogan" label="标语" min-width="180">
              <template #default="{ row }">
                <div class="two-line-text" :title="row.slogan">{{ row.slogan }}</div>
              </template>
            </el-table-column>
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
        width="740px"
        destroy-on-close
        :close-on-click-modal="false"
        :close-on-press-escape="false"
        @closed="resetForm"
    >
      <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-width="100px"
          label-position="right"
          size="default"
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

        <!-- 主标题 -->
        <el-form-item label="主标题" prop="mainTitle">
          <el-input
              v-model="form.mainTitle"
              placeholder="请输入主标题，最多 500 字"
              maxlength="500"
              show-word-limit
              clearable
          />
        </el-form-item>

        <!-- 副标题 -->
        <el-form-item label="副标题" prop="mainSubtitle">
          <el-input
              v-model="form.mainSubtitle"
              placeholder="请输入副标题，最多 500 字"
              maxlength="500"
              show-word-limit
              clearable
          />
          <div style="font-size:12px; color:#909399; margin-top:4px;">
            用于组合显示，如“20 th”
          </div>
        </el-form-item>

        <!-- 描述 -->
        <el-form-item label="描述" prop="mainDescription">
          <el-input
              v-model="form.mainDescription"
              type="textarea"
              :rows="4"
              placeholder="请输入描述文字，最多 500 字"
              maxlength="500"
              show-word-limit
          />
        </el-form-item>

        <!-- 标语 -->
        <el-form-item label="标语" prop="slogan">
          <el-input
              v-model="form.slogan"
              placeholder="请输入英文标语（如：20 YEARS OF INGENUITY）"
              maxlength="50"
              clearable
          />
        </el-form-item>

        <!-- 统计数据（动态增删） -->
        <el-form-item label="统计数据">
          <div style="display:flex; flex-direction:column; gap:10px;">
            <div
                v-for="(stat, index) in form.stats"
                :key="index"
                style="display:flex; align-items:center; gap:8px;"
            >
              <el-input
                  v-model="stat.label"
                  placeholder="标签（如：研发工程师）"
                  style="flex:1;"
                  maxlength="500"
                  show-word-limit
                  clearable
              />
              <el-input
                  v-model="stat.value"
                  placeholder="数值（如：160+）"
                  style="flex:1;"
                  maxlength="500"
                  show-word-limit
                  clearable
              />
              <el-button
                  v-if="form.stats.length > 1"
                  type="danger"
                  size="small"
                  icon="Minus"
                  circle
                  @click="removeStat(index)"
              />
            </div>
            <el-button
                type="primary"
                size="small"
                icon="Plus"
                plain
                @click="addStat"
                style="align-self:flex-start;"
            >
              添加统计项
            </el-button>
            <div style="font-size:12px; color:#909399;">
              每个统计项由“标签”和“数值”组成，至少保留一项
            </div>
          </div>
        </el-form-item>

        <!-- 展示图片（多图上传） -->
        <el-form-item label="展示图片">
          <div style="display:flex; flex-wrap:wrap; gap:12px; align-items:flex-start;">
            <!-- 已上传图片预览 -->
            <div
                v-for="(image, index) in form.images"
                :key="index"
                style="position:relative; width:100px; height:100px; border-radius:8px; overflow:hidden; border:1px solid #dcdfe6; flex-shrink:0;"
            >
              <img
                  :src="image"
                  :alt="`图片${index + 1}`"
                  style="width:100%; height:100%; object-fit:cover;"
              />
              <el-button
                  type="danger"
                  size="small"
                  icon="Delete"
                  circle
                  style="position:absolute; top:4px; right:4px;"
                  @click="removeImage(index)"
              />
            </div>

            <!-- 上传触发区域 -->
            <div
                @click="triggerImageUpload"
                style="width:100px; height:100px; border:2px dashed #dcdfe6; border-radius:8px; display:flex; flex-direction:column; align-items:center; justify-content:center; cursor:pointer; transition:border-color 0.2s; color:#909399; background:#fafafa;"
                @mouseenter="(e) => e.currentTarget.style.borderColor='#678FC0'"
                @mouseleave="(e) => e.currentTarget.style.borderColor='#dcdfe6'"
            >
              <i class="el-icon-upload" style="font-size:28px; margin-bottom:4px;"></i>
              <span style="font-size:12px;">点击上传</span>
              <span style="font-size:10px; color:#c0c4cc;">支持多图</span>
              <input
                  ref="imageInput"
                  type="file"
                  multiple
                  accept="image/*"
                  style="display:none;"
                  @change="handleImageUpload"
              />
            </div>
          </div>
        </el-form-item>

        <!-- 状态 -->
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
          <span style="font-size:12px; color:#909399; margin-left:16px;">
        启用后将在首页展示该事实数据
      </span>
        </el-form-item>
      </el-form>

      <template #footer>
        <div style="display:flex; justify-content:flex-end; gap:12px;">
          <el-button @click="dialogVisible = false" size="large">取消</el-button>
          <el-button type="primary" :loading="submitting" @click="submitForm" size="large">
            {{ submitting ? '提交中...' : '确 定' }}
          </el-button>
        </div>
      </template>
    </el-dialog>

  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Grid, Plus, Search, Upload } from '@element-plus/icons-vue'
import { useSiteStore } from '@/store/modules/site'
import { uploadMultipleToOss } from '@/api/oss'
import { getFactList, addFact, updateFact, deleteFact, type Fact, type StatItem } from '@/api/fact'
import '@/assets/type-management.css'

interface FactWithStats extends Fact {
  stats: StatItem[]
  images: string[]
}

const siteStore = useSiteStore()
const currentSiteId = computed(() => siteStore.currentSiteId)
const factList = ref<FactWithStats[]>([])
const loading = ref(false)
const searchKeyword = ref('')

const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const editingType = ref<number | null>(null)
const typeSelection = ref('')
const submitting = ref(false)
const formRef = ref()
const imageInput = ref<HTMLInputElement | null>(null)

const form = ref<FactWithStats>({
  type: null,
  typeName: '',
  mainTitle: '',
  mainSubtitle: '',
  mainDescription: '',
  slogan: '',
  stats: [{ label: '', value: '' }],
  images: [],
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
  mainTitle: [
    { required: true, message: '请输入主标题', trigger: 'blur' },
    { max: 500, message: '主标题不能超过 500 字', trigger: 'blur' },
  ],
  mainSubtitle: [
    { required: true, message: '请输入副标题', trigger: 'blur' },
    { max: 500, message: '副标题不能超过 500 字', trigger: 'blur' },
  ],
  mainDescription: [
    { required: true, message: '请输入描述', trigger: 'blur' },
    { max: 500, message: '描述不能超过 500 字', trigger: 'blur' },
  ],
}

type FactGroup = {
  key: string
  label: string
  items: FactWithStats[]
}

const getTypeName = (fact: Fact) => {
  const typeName = String(fact.typeName ?? '').trim()
  return typeName || '未命名类型'
}

const filteredFactList = computed(() => {
  const keyword = searchKeyword.value.trim().toLocaleLowerCase()
  if (!keyword) return factList.value

  return factList.value.filter(fact => [
    getTypeName(fact),
    fact.mainTitle,
    fact.mainSubtitle,
    fact.mainDescription,
    fact.slogan,
  ].some(value => String(value ?? '').toLocaleLowerCase().includes(keyword)))
})

const factGroups = computed<FactGroup[]>(() => {
  const groups = new Map<string, FactGroup>()

  filteredFactList.value.forEach(fact => {
    const key = String(fact.type ?? 'unclassified')
    const group = groups.get(key)

    if (group) {
      group.items.push(fact)
      return
    }

    groups.set(key, {
      key,
      label: getTypeName(fact),
      items: [fact],
    })
  })

  return Array.from(groups.values())
    .sort((first, second) => {
      const firstType = Number(first.key)
      const secondType = Number(second.key)
      const firstIsValid = Number.isFinite(firstType)
      const secondIsValid = Number.isFinite(secondType)

      if (!firstIsValid && !secondIsValid) return 0
      if (!firstIsValid) return 1
      if (!secondIsValid) return -1
      return secondType - firstType
    })
})

const typeOptions = computed(() => {
  const namesByType = new Map<number, string>()

  factList.value.forEach(fact => {
    if (fact.type === null || fact.type === undefined) return
    const value = Number(fact.type)
    if (!Number.isInteger(value) || value < 0) return
    const typeName = String(fact.typeName ?? '').trim()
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

const fetchFacts = async () => {
  if (!currentSiteId.value) return
  loading.value = true
  try {
    const res = await getFactList(currentSiteId.value)
    const data = res.data?.records || res.data || []
    factList.value = data.map((item: any) => ({
      ...item,
      stats: item.stats || [],
      images: item.images || [],
    }))
  } catch (error) {
    console.error('获取企业数据列表失败:', error)
    ElMessage.error('加载企业数据列表失败')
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
    mainTitle: '',
    mainSubtitle: '',
    mainDescription: '',
    slogan: '',
    stats: [{ label: '', value: '' }],
    images: [],
    status: 1,
  }
  dialogTitle.value = '新增企业数据'
  dialogVisible.value = true
}

const handleEdit = (row: FactWithStats) => {
  isEdit.value = true
  editingType.value = Number(row.type ?? 0)
  typeSelection.value = String(editingType.value)
  form.value = {
    ...row,
    type: editingType.value,
    typeName: row.typeName ?? '',
    stats: row.stats ? [...row.stats] : [{ label: '', value: '' }],
    images: row.images ? [...row.images] : [],
  }
  dialogTitle.value = '编辑企业数据'
  dialogVisible.value = true
}

const handleDelete = async (id: number) => {
  await ElMessageBox.confirm('确认删除该企业数据吗？', '提示', { type: 'warning' })
  await deleteFact(id)
  ElMessage.success('删除成功')
  fetchFacts()
}

const addStat = () => {
  form.value.stats.push({ label: '', value: '' })
}

const removeStat = (index: number) => {
  if (form.value.stats.length > 1) {
    form.value.stats.splice(index, 1)
  }
}

const triggerImageUpload = () => {
  imageInput.value?.click()
}

const handleImageUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const files = target.files
  if (!files || files.length === 0) return

  try {
    const fileArray = Array.from(files)
    const urls = await uploadMultipleToOss(fileArray, 'fact/images')
    form.value.images.push(...urls)
    ElMessage.success(`成功上传 ${urls.length} 张图片`)
  } catch (error) {
    console.error('图片上传失败:', error)
    ElMessage.error('图片上传失败')
  } finally {
    if (target) {
      target.value = ''
    }
  }
}

const removeImage = (index: number) => {
  form.value.images.splice(index, 1)
}

const resetForm = () => {
  formRef.value?.resetFields()
  editingType.value = null
  typeSelection.value = ''
  form.value = {
    type: null,
    typeName: '',
    mainTitle: '',
    mainSubtitle: '',
    mainDescription: '',
    slogan: '',
    stats: [{ label: '', value: '' }],
    images: [],
    status: 1,
  }
}

const submitForm = async () => {
  const invalidStatIndex = form.value.stats.findIndex(stat => (
    String(stat.label ?? '').length > 500 || String(stat.value ?? '').length > 500
  ))
  if (invalidStatIndex >= 0) {
    ElMessage.error(`第 ${invalidStatIndex + 1} 个统计项的标签或数值不能超过 500 字`)
    return
  }

  await formRef.value?.validate()
  submitting.value = true
  try {
    const submitData = {
      ...form.value,
      type: isEdit.value ? editingType.value! : Math.trunc(Number(form.value.type)),
      typeName: String(form.value.typeName ?? '').trim(),
      siteId: currentSiteId.value!,
      stats: form.value.stats.filter(s => s.label && s.value),
    }

    if (isEdit.value) {
      await updateFact(submitData)
      ElMessage.success('更新成功')
    } else {
      await addFact(submitData)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchFacts()
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('操作失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

siteStore.fetchSites()
watch(currentSiteId, fetchFacts, { immediate: true })
</script>

<style scoped>
.fact-manage {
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
.two-line-text {
  display: -webkit-box;
  overflow: hidden;
  line-height: 22px;
  overflow-wrap: anywhere;
  text-overflow: ellipsis;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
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
.stats-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.stat-item {
  display: flex;
  gap: 8px;
  align-items: center;
}
.stat-label,
.stat-value {
  width: 180px;
}
.upload-container {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.image-item {
  position: relative;
  width: 120px;
  height: 120px;
}
.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
}
.upload-area {
  width: 120px;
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
.upload-area:hover {
  border-color: #409eff;
}
.image-input {
  display: none;
}
</style>
