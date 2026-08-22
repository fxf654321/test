<!--
  网站导航管理页面。
  以树形表格展示一级、二级导航，支持新增顶级导航、添加子导航、编辑和删除。
  后台自身的顶部菜单和侧边菜单来自 menu.config.ts，与本页面数据无关。
-->
<template>
  <div class="navs-manage">
    <el-card shadow="hover" class="main-card">
      <template #header>
        <div class="card-header">
          <div class="header-title">
            <el-icon><Link /></el-icon>
            <span>导航管理</span>
          </div>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增导航
          </el-button>
        </div>
      </template>

      <el-table
          :data="navsList"
          border
          stripe
          v-loading="loading"
          row-key="id"
          :tree-props="{ children: 'children' }"
          :default-expand-all="false"
          :header-cell-style="{ background: '#f5f7fa', color: '#606266', height: '50px' }"
      >
        <el-table-column prop="name" label="导航名称" min-width="220" show-overflow-tooltip>
          <template #default="{ row }">
            <div class="nav-name-cell">
              <el-icon v-if="row.children?.length" class="folder-icon"><FolderOpened /></el-icon>
              <el-icon v-else class="file-icon"><Document /></el-icon>
              <span>{{ row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="path" label="路径" min-width="260" show-overflow-tooltip />
        <el-table-column label="导航分类" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="row.navRole === 0 ? 'info' : 'primary'">
              {{ row.navRole === 0 ? '小导航' : '大导航' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="排序" width="100" align="center" />
        <el-table-column label="操作" width="310" align="center" fixed="right">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button
                  v-if="canAddChild(row)"
                  link
                  type="primary"
                  size="small"
                  @click="handleAddChild(row)"
              >
                <el-icon><Plus /></el-icon>
                添加子导航
              </el-button>
              <el-button link type="warning" size="small" @click="handleEdit(row)">
                <el-icon><Edit /></el-icon>
                编辑
              </el-button>
              <el-button link type="danger" size="small" @click="handleDelete(row)">
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
              <el-button link type="info" size="small" @click="handlePreview(row)">预览</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
        v-model="dialogVisible"
        :title="dialogTitle"
        width="550px"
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
      >
        <el-form-item label="导航名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入导航名称" maxlength="50" />
        </el-form-item>

        <el-form-item label="父级导航" prop="parentId">
          <el-tree-select
              v-model="form.parentId"
              :data="parentNavOptions"
              :props="{ label: 'name', value: 'id', children: 'children' }"
              placeholder="请选择父级导航"
              clearable
              check-strictly
              :default-expand-all="true"
              :disabled="parentSelectDisabled"
              style="width: 100%"
          />
          <div class="form-tip">
            {{ parentSelectDisabled ? '已有子导航的一级导航不能调整父级' : '不选择默认为一级导航，最多支持二级导航' }}
          </div>
        </el-form-item>

        <el-form-item label="路径" prop="path">
          <el-input
              v-model="form.path"
              placeholder="例如 /about 或 https://example.com"
          />
        </el-form-item>

        <el-form-item label="导航分类" prop="navRole">
          <el-select v-model="form.navRole" placeholder="请选择导航分类" style="width: 100%">
            <el-option label="大导航" :value="1" />
            <el-option label="小导航" :value="0" />
          </el-select>
        </el-form-item>

        <el-form-item label="排序" prop="sortOrder">
          <el-input-number
              v-model="form.sortOrder"
              :min="0"
              :max="999"
              style="width: 100%"
          />
          <div class="form-tip">数字越小越靠前，同级导航分别排序</div>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="submitting" @click="submitForm">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import {
  Delete,
  Document,
  Edit,
  FolderOpened,
  Link,
  Plus,
} from '@element-plus/icons-vue'
import { useSiteStore } from '@/store/modules/site'
import { getNavsList, addNav, updateNav, deleteNav, type Nav } from '@/api/nav'

const siteStore = useSiteStore()
const currentSiteId = computed(() => siteStore.currentSiteId)

const navsList = ref<Nav[]>([])
const loading = ref(false)
const submitting = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('新增导航')
const isEdit = ref(false)
const parentSelectDisabled = ref(false)
const formRef = ref<FormInstance | null>(null)

const createEmptyForm = (): Nav => ({
  name: '',
  path: '',
  parentId: null,
  sortOrder: 0,
  navRole: 1,
})

const form = ref<Nav>(createEmptyForm())

const rules = {
  name: [
    { required: true, message: '请输入导航名称', trigger: 'blur' },
    { min: 1, max: 50, message: '导航名称长度在 1-50 个字符之间', trigger: 'blur' },
  ],
  path: [{ required: true, message: '请输入路径', trigger: 'blur' }],
  navRole: [{ required: true, message: '请选择导航分类', trigger: 'change' }],
  sortOrder: [{ required: true, message: '请输入排序', trigger: 'change' }],
}

const sortNavTree = (nodes: Nav[]): Nav[] => nodes
  .map(node => ({
    ...node,
    children: node.children?.length ? sortNavTree(node.children) : [],
  }))
  .sort((first, second) => Number(first.sortOrder ?? 0) - Number(second.sortOrder ?? 0))

const parentNavOptions = computed<Nav[]>(() => navsList.value
  .filter(nav => nav.id !== form.value.id)
  .map(nav => ({
    ...nav,
    children: [],
  })))

const canAddChild = (row: Nav) => navsList.value.some(nav => nav.id === row.id)

const fetchNavs = async () => {
  if (!currentSiteId.value) {
    navsList.value = []
    return
  }

  loading.value = true
  try {
    const response = await getNavsList(currentSiteId.value)
    if (response.code !== 200) {
      throw new Error(response.message || '获取导航列表失败')
    }

    const responseData = response.data as Nav[] | { records?: Nav[] } | undefined
    const navs = Array.isArray(responseData) ? responseData : responseData?.records || []
    navsList.value = sortNavTree(navs)
  } catch (error) {
    console.error('获取导航列表失败:', error)
    ElMessage.error(error instanceof Error ? error.message : '加载导航列表失败')
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  isEdit.value = false
  parentSelectDisabled.value = false
  form.value = {
    ...createEmptyForm(),
    sortOrder: navsList.value.length,
  }
  dialogTitle.value = '新增导航'
  dialogVisible.value = true
}

const handleAddChild = (row: Nav) => {
  if (!row.id || !canAddChild(row)) return

  isEdit.value = false
  parentSelectDisabled.value = false
  form.value = {
    ...createEmptyForm(),
    parentId: row.id,
    sortOrder: row.children?.length || 0,
    navRole: row.navRole,
  }
  dialogTitle.value = `添加子导航 - ${row.name}`
  dialogVisible.value = true
}

const handleEdit = (row: Nav) => {
  isEdit.value = true
  parentSelectDisabled.value = Boolean(row.children?.length)
  form.value = {
    id: row.id,
    siteId: row.siteId,
    parentId: row.parentId ?? null,
    name: row.name,
    path: row.path,
    sortOrder: row.sortOrder,
    navRole: row.navRole ?? 1,
  }
  dialogTitle.value = '编辑导航'
  dialogVisible.value = true
}

const handleDelete = async (row: Nav) => {
  if (!row.id) return
  if (row.children?.length) {
    ElMessage.warning('请先删除该导航下的子导航')
    return
  }

  try {
    await ElMessageBox.confirm(`确定要删除导航“${row.name}”吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    const response = await deleteNav(row.id)
    if (response.code !== 200) {
      throw new Error(response.message || '删除失败')
    }

    ElMessage.success('删除成功')
    await fetchNavs()
  } catch (error) {
    if (error === 'cancel' || error === 'close') return
    console.error('删除导航失败:', error)
    ElMessage.error(error instanceof Error ? error.message : '删除失败')
  }
}

const handlePreview = (row: Nav) => {
  let url = row.path
  if (!url) {
    ElMessage.warning('该导航没有设置路径，无法预览')
    return
  }

  if (url.startsWith('/')) {
    const currentSite = siteStore.currentSite
    url = currentSite?.domain ? currentSite.domain + url : window.location.origin + url
  } else if (!url.startsWith('http://') && !url.startsWith('https://')) {
    ElMessage.error('路径格式不正确，无法预览')
    return
  }

  window.open(url, '_blank')
}

const resetForm = () => {
  formRef.value?.resetFields()
  form.value = createEmptyForm()
  parentSelectDisabled.value = false
}

const submitForm = async () => {
  if (!formRef.value || !currentSiteId.value) return

  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  try {
    submitting.value = true
    const submitData: Nav = {
      ...(isEdit.value ? { id: form.value.id } : {}),
      siteId: currentSiteId.value,
      parentId: form.value.parentId || null,
      name: form.value.name.trim(),
      path: form.value.path.trim(),
      sortOrder: Number(form.value.sortOrder),
      navRole: form.value.navRole,
    }
    const response = isEdit.value
      ? await updateNav(submitData)
      : await addNav(submitData)

    if (response.code !== 200) {
      throw new Error(response.message || '操作失败')
    }

    ElMessage.success(isEdit.value ? '更新成功' : '新增成功')
    dialogVisible.value = false
    await fetchNavs()
  } catch (error) {
    console.error('提交导航失败:', error)
    ElMessage.error(error instanceof Error ? error.message : '操作失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

siteStore.fetchSites()
watch(currentSiteId, fetchNavs, { immediate: true })
</script>

<style scoped>
.navs-manage {
  min-height: 100%;
  box-sizing: border-box;
}

.main-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 4px 0;
}

.header-title {
  display: flex;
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

.nav-name-cell {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  vertical-align: middle;
}

.folder-icon {
  color: #e6a23c;
}

.file-icon {
  color: #909399;
}

.action-buttons {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.form-tip {
  margin-top: 4px;
  color: #909399;
  font-size: 12px;
  line-height: 1.5;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
