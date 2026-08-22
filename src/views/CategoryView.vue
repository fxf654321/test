<!--
  产品分类管理页面。
  以树形结构展示父子分类，支持搜索、新增子分类、编辑、删除和同级排序。
  排序列直接展示接口返回的 sortOrder 字段，并支持按钮调整顺序。
-->
<template>
  <div class="category-container">
    <el-card shadow="hover" class="main-card">
      <template #header>
        <div class="card-header">
          <!-- 左侧：标题 -->
          <div class="header-left">
            <div class="header-title">
              <el-icon><Folder /></el-icon>
              <span>分类管理</span>
            </div>
          </div>
          <!-- 右侧：新增按钮 -->
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增分类
          </el-button>
        </div>
      </template>

      <!-- 搜索表单 -->
      <div class="search-wrapper">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="分类名称">
            <el-input
                v-model="searchForm.name"
                placeholder="请输入分类名称"
                clearable
                style="width: 200px"
                @keyup.enter="handleSearch"
            />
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

      <!-- 分类树形表格 -->
      <el-table
          :data="tableData"
          v-loading="loading"
          border
          stripe
          row-key="id"
          :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
          :header-cell-style="{ background: '#f5f7fa', color: '#606266', height: '50px' }"
          :default-expand-all="false"
      >
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="name" label="分类名称" min-width="250" show-overflow-tooltip>
          <template #default="{ row }">
            <div class="category-name-cell">
              <el-icon v-if="row.children && row.children.length" class="folder-icon">
                <FolderOpened />
              </el-icon>
              <el-icon v-else class="file-icon">
                <Document />
              </el-icon>
              <span>{{ row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="排序" width="210" align="center">
          <template #default="{ row }">
            <div class="sort-actions">
              <el-input-number
                  :model-value="row.sortOrder ?? 0"
                  :min="0"
                  :max="999"
                  :step="1"
                  :precision="0"
                  :controls="false"
                  :disabled="!row.id || sortingCategoryId !== undefined"
                  class="sort-input"
                  aria-label="分类排序值"
                  @change="handleSortOrderChange(row, $event)"
              />
              <el-tooltip content="上移" placement="top">
                <el-button
                    link
                    type="primary"
                    :icon="ArrowUp"
                    :loading="isSorting(row, -1)"
                    :disabled="!canMoveCategory(row, -1)"
                    aria-label="上移"
                    @click="handleMoveCategory(row, -1)"
                />
              </el-tooltip>
              <el-tooltip content="下移" placement="top">
                <el-button
                    link
                    type="primary"
                    :icon="ArrowDown"
                    :loading="isSorting(row, 1)"
                    :disabled="!canMoveCategory(row, 1)"
                    aria-label="下移"
                    @click="handleMoveCategory(row, 1)"
                />
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" align="center">
          <template #default="{ row }">
            {{ formatDate(row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" align="center" fixed="right">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button link type="primary" size="small" @click="handleAddChild(row)">
                <el-icon><Plus /></el-icon>
                添加子类
              </el-button>
              <el-button link type="warning" size="small" @click="handleEdit(row)">
                <el-icon><Edit /></el-icon>
                编辑
              </el-button>
              <el-button link type="danger" size="small" @click="handleDelete(row)">
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
        v-model="dialogVisible"
        :title="dialogTitle"
        width="550px"
        @close="handleDialogClose"
        destroy-on-close
        :close-on-click-modal="false"
        :close-on-press-escape="false"
    >
      <el-form
          ref="formRef"
          :model="formData"
          :rules="formRules"
          label-width="100px"
          label-position="right"
      >
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入分类名称" />
        </el-form-item>

        <el-form-item label="父级分类">
          <el-tree-select
              v-model="formData.parentId"
              :data="parentCategoryOptions"
              :props="{ label: 'name', value: 'id', children: 'children' }"
              placeholder="请选择父级分类"
              clearable
              check-strictly
              :default-expand-all="true"
              :disabled="disableParentSelect"
              style="width: 100%"
          />
          <div class="form-tip">不选择默认为顶级分类</div>
        </el-form-item>

        <el-form-item label="排序">
          <el-input-number v-model="formData.sortOrder" :min="0" :max="999" style="width: 100%" />
          <div class="form-tip">数字越小越靠前</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ArrowDown,
  ArrowUp,
  Delete,
  Document,
  Edit,
  Folder,
  FolderOpened,
  Plus,
  Refresh,
  Search
} from '@element-plus/icons-vue'
import type { FormInstance } from 'element-plus'
import {
  getCategoryTree,
  addCategory,
  updateCategory,
  deleteCategory,
  type Category,
  type ApiResponse
} from '@/api/category'
import { useSiteStore } from '@/store/modules/site'

const siteStore = useSiteStore()
const currentSiteId = computed(() => siteStore.currentSiteId)

const formRef = ref<FormInstance | null>(null)

// 页面状态
const loading = ref(false)
const submitting = ref(false)
const dialogVisible = ref(false)
const isEditMode = ref(false)
const dialogTitle = ref('新增分类')
const disableParentSelect = ref(false)
const sortingCategoryId = ref<number>()
const sortingDirection = ref<-1 | 1>()

// 搜索表单
const searchForm = reactive({
  name: ''
})

// 原始树形数据
const originalTreeData = ref<Category[]>([])
// 表格数据（过滤后）
const tableData = ref<Category[]>([])

// 父级分类选项（树形）
const parentCategoryOptions = ref<Category[]>([])

// 表单数据（已移除 siteId）
const formData = reactive<Category>({
  name: '',
  parentId: undefined,
  sortOrder: 0
})

// 表单验证规则
const formRules = {
  name: [
    { required: true, message: '请输入分类名称', trigger: 'blur' },
    { min: 1, max: 50, message: '分类名称长度在1-50个字符之间', trigger: 'blur' }
  ]
}

const sortCategoryTree = (nodes: Category[]): Category[] => {
  return nodes
      .map(node => ({
        ...node,
        children: node.children ? sortCategoryTree(node.children) : []
      }))
      .sort((a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0))
}

const applyCurrentSearch = () => {
  const keyword = searchForm.name.trim()
  tableData.value = keyword
      ? filterTree(originalTreeData.value, keyword)
      : originalTreeData.value
}

// 获取排除自身及子节点的树形数据
const getExcludeSelfTree = (nodes: Category[], excludeId: number): Category[] => {
  const filterNodes = (nodes: Category[]): Category[] => {
    return nodes
        .filter(node => node.id !== excludeId)
        .map(node => ({
          ...node,
          children: node.children ? filterNodes(node.children) : []
        }))
        .filter(node => node.id !== excludeId)
  }
  return filterNodes(nodes)
}

// 格式化日期
const formatDate = (dateStr?: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`
}

// 获取完整分类树。站点筛选会遗漏历史二级分类，导致树表只剩一级节点。
const fetchCategoryTree = async () => {
  loading.value = true
  try {
    const response = await getCategoryTree() as ApiResponse<Category[]>
    if (response.code === 200) {
      originalTreeData.value = sortCategoryTree(response.data || [])
      applyCurrentSearch()
    } else {
      ElMessage.error(response.message || '获取分类失败')
    }
  } catch (error) {
    console.error('获取分类失败:', error)
    ElMessage.error('获取分类失败')
  } finally {
    loading.value = false
  }
}

// 递归过滤树（搜索时保持树形结构）
const filterTree = (nodes: Category[], keyword: string): Category[] => {
  const result: Category[] = []
  for (const node of nodes) {
    const children = node.children ? filterTree(node.children, keyword) : []
    if (node.name.includes(keyword) || children.length > 0) {
      result.push({
        ...node,
        children: children.length > 0 ? children : node.children
      })
    }
  }
  return result
}

// 搜索
const handleSearch = () => {
  if (!searchForm.name.trim()) {
    tableData.value = originalTreeData.value
    return
  }
  tableData.value = filterTree(originalTreeData.value, searchForm.name.trim())
}

// 重置搜索
const resetSearch = () => {
  searchForm.name = ''
  tableData.value = originalTreeData.value
}

const getSiblingCategories = (row: Category, nodes = originalTreeData.value): Category[] | undefined => {
  if (nodes.some(node => node.id === row.id)) return nodes

  for (const node of nodes) {
    if (!node.children?.length) continue
    const siblings = getSiblingCategories(row, node.children)
    if (siblings) return siblings
  }

  return undefined
}

const getCategoryPosition = (row: Category) => {
  const siblings = getSiblingCategories(row)
  const index = siblings?.findIndex(category => category.id === row.id) ?? -1
  return index >= 0 ? index + 1 : undefined
}

const getSiblingCount = (row: Category) => {
  return Math.max(getSiblingCategories(row)?.length ?? 0, 1)
}

const isSorting = (row: Category, direction: -1 | 1) => {
  return sortingCategoryId.value === row.id && sortingDirection.value === direction
}

const canMoveCategory = (row: Category, direction: -1 | 1) => {
  if (!row.id || sortingCategoryId.value !== undefined) return false
  const position = getCategoryPosition(row)
  if (position === undefined) return false
  const targetPosition = position + direction
  return targetPosition >= 1 && targetPosition <= getSiblingCount(row)
}

// 输入框直接展示并保存接口的 sortOrder，不再把同级位置序号当成排序值。
const handleSortOrderChange = async (row: Category, value?: number) => {
  if (!row.id || typeof value !== 'number' || sortingCategoryId.value !== undefined) return

  const nextSortOrder = Math.min(Math.max(Math.round(value), 0), 999)
  if (nextSortOrder === Number(row.sortOrder ?? 0)) return

  sortingCategoryId.value = row.id
  sortingDirection.value = undefined

  try {
    const response = await updateCategory({
      id: row.id,
      name: row.name,
      parentId: row.parentId,
      sortOrder: nextSortOrder
    })
    if (response.code !== 200) {
      throw new Error(response.message || '分类排序保存失败')
    }

    ElMessage.success('分类排序已更新')
  } catch (error) {
    console.error('分类排序保存失败:', error)
    ElMessage.error(error instanceof Error ? error.message : '分类排序保存失败')
  } finally {
    await fetchCategoryTree()
    sortingCategoryId.value = undefined
    sortingDirection.value = undefined
  }
}

const replaceSiblingCategories = (
    nodes: Category[],
    categoryId: number,
    reorderedSiblings: Category[]
): Category[] => {
  if (nodes.some(node => node.id === categoryId)) {
    return reorderedSiblings
  }

  let changed = false
  const nextNodes = nodes.map(node => {
    if (!node.children?.length) return node

    const nextChildren = replaceSiblingCategories(node.children, categoryId, reorderedSiblings)
    if (nextChildren === node.children) return node

    changed = true
    return {...node, children: nextChildren}
  })

  return changed ? nextNodes : nodes
}

const saveSiblingOrder = async (
    row: Category,
    reorderedSiblings: Category[],
    successMessage: string
) => {
  if (!row.id) return

  const normalizedSiblings = reorderedSiblings.map((category, index) => ({
    ...category,
    sortOrder: index
  }))

  originalTreeData.value = replaceSiblingCategories(
      originalTreeData.value,
      row.id,
      normalizedSiblings
  )
  applyCurrentSearch()

  try {
    const responses = await Promise.all(normalizedSiblings.map(category => (
        updateCategory({
          id: category.id!,
          name: category.name,
          parentId: category.parentId,
          sortOrder: category.sortOrder
        })
    )))

    const failedResponse = responses.find(response => response.code !== 200)
    if (failedResponse) {
      throw new Error(failedResponse.message || '分类排序保存失败')
    }

    ElMessage.success(successMessage)
  } catch (error) {
    console.error('分类排序保存失败:', error)
    ElMessage.error(error instanceof Error ? error.message : '分类排序保存失败')
    await fetchCategoryTree()
  } finally {
    sortingCategoryId.value = undefined
    sortingDirection.value = undefined
  }
}

const handleMoveCategory = async (row: Category, direction: -1 | 1) => {
  if (!row.id) return

  const siblings = getSiblingCategories(row)
  const currentIndex = siblings?.findIndex(category => category.id === row.id) ?? -1
  const targetIndex = currentIndex + direction
  if (!siblings || currentIndex < 0 || targetIndex < 0 || targetIndex >= siblings.length) return

  const reorderedSiblings = [...siblings]
  const [currentCategory] = reorderedSiblings.splice(currentIndex, 1)
  reorderedSiblings.splice(targetIndex, 0, currentCategory)

  sortingCategoryId.value = row.id
  sortingDirection.value = direction
  await saveSiblingOrder(
      row,
      reorderedSiblings,
      direction === -1 ? '分类已上移并保存' : '分类已下移并保存'
  )
}

// 新增顶级分类
const handleAdd = () => {
  isEditMode.value = false
  dialogTitle.value = '新增分类'
  disableParentSelect.value = false
  parentCategoryOptions.value = originalTreeData.value
  Object.assign(formData, {
    id: undefined,
    name: '',
    parentId: undefined,
    sortOrder: 0
  })
  dialogVisible.value = true
}

// 添加子分类
const handleAddChild = (row: Category) => {
  isEditMode.value = false
  dialogTitle.value = `添加子分类 - ${row.name}`
  disableParentSelect.value = false
  parentCategoryOptions.value = originalTreeData.value
  Object.assign(formData, {
    id: undefined,
    name: '',
    parentId: row.id,
    sortOrder: 0
  })
  dialogVisible.value = true
}

// 编辑分类
const handleEdit = (row: Category) => {
  isEditMode.value = true
  dialogTitle.value = '编辑分类'
  parentCategoryOptions.value = getExcludeSelfTree(originalTreeData.value, row.id!)
  disableParentSelect.value = false
  Object.assign(formData, {
    id: row.id,
    name: row.name,
    parentId: row.parentId,
    sortOrder: row.sortOrder
  })
  dialogVisible.value = true
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    const valid = await formRef.value.validate()
    if (!valid) return

    submitting.value = true

    let response: ApiResponse
    if (isEditMode.value) {
      response = await updateCategory({
        id: formData.id!,
        name: formData.name,
        parentId: formData.parentId,
        sortOrder: formData.sortOrder
      })
    } else {
      response = await addCategory({
        name: formData.name,
        parentId: formData.parentId,
        sortOrder: formData.sortOrder,
        siteId: currentSiteId.value
      })
    }

    if (response.code === 200) {
      ElMessage.success(isEditMode.value ? '编辑成功' : '新增成功')
      dialogVisible.value = false
      await fetchCategoryTree()
    } else {
      ElMessage.error(response.message || '操作失败')
    }
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('提交失败')
  } finally {
    submitting.value = false
  }
}

// 删除分类
const handleDelete = async (row: Category) => {
  if (row.children && row.children.length > 0) {
    ElMessage.warning('请先删除子分类')
    return
  }

  try {
    await ElMessageBox.confirm(
        `确定要删除分类 "${row.name}" 吗？`,
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
    )

    const response = await deleteCategory(row.id!) as ApiResponse
    if (response.code === 200) {
      ElMessage.success('删除成功')
      await fetchCategoryTree()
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

// 对话框关闭
const handleDialogClose = () => {
  formRef.value?.resetFields()
}

watch(currentSiteId, () => {
  searchForm.name = ''
  fetchCategoryTree()
}, { immediate: true })
</script>

<style scoped>
.category-container {
  background-color: #f5f7fa;
  min-height: 100%;
  box-sizing: border-box;
}

.main-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

/* 卡片头部布局 */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 0;
  gap: 16px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.header-title .el-icon {
  font-size: 20px;
  color: #409eff;
}

.search-wrapper {
  margin: 20px 0;
  padding: 16px 20px;
  background-color: #f8f9fa;
  border-radius: 8px;
}

.search-form {
  margin: 0;
}

.search-form .el-form-item {
  margin-bottom: 0;
}

.category-name-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.folder-icon {
  color: #e6a23c;
}

.file-icon {
  color: #909399;
}

.action-buttons {
  display: flex;
  gap: 8px;
  justify-content: center;
  flex-wrap: wrap;
}

.sort-actions {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.sort-input {
  width: 72px;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

/* 深度修改Element默认样式 */
:deep(.el-table th.el-table__cell) {
  font-weight: 600;
}

:deep(.el-table .cell) {
  line-height: 1.5;
}

:deep(.el-dialog__header) {
  border-bottom: 1px solid #e4e7ed;
  padding: 20px 24px;
  margin: 0;
}

:deep(.el-dialog__body) {
  padding: 24px;
}

:deep(.el-dialog__footer) {
  border-top: 1px solid #e4e7ed;
  padding: 16px 24px;
}

:deep(.el-form-item) {
  margin-bottom: 22px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}

:deep(.el-tree-node__content) {
  height: 32px;
}

:deep(.el-tree) {
  --el-tree-node-hover-bg-color: #f5f7fa;
}
</style>
