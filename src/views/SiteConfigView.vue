<!--
  站点配置管理页面。
  集中编辑站点基础信息、主题、联系方式、SEO 和各类展示配置。
  页面字段较多，脚本按功能区组织状态与提交数据；保存时只发送后端需要的结构。
  切换站点前应完成当前编辑，避免未保存内容被下一站点的数据覆盖。
-->
<template>
  <div class="site-config-container viewport-page">
    <el-card class="box-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <div class="header-title">
            <el-icon><Setting /></el-icon>
            <span>站点配置管理</span>
          </div>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增站点
          </el-button>
        </div>
      </template>

      <!-- 搜索表单 -->
      <div class="search-wrapper">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="站点名称">
            <el-input
                v-model="searchForm.siteName"
                placeholder="请输入站点名称"
                clearable
                style="width: 200px"
                @clear="handleSearch"
            />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px" @change="handleSearch">
              <el-option label="全部" value=""></el-option>
              <el-option label="启用" :value="1"></el-option>
              <el-option label="禁用" :value="0"></el-option>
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

      <!-- 数据表格 -->
      <el-table
          :data="tableData"
          style="width: 100%"
          v-loading="loading"
          border
          stripe
          height="100%"
          class="viewport-table"
          :header-cell-style="{ background: '#f5f7fa', color: '#606266', height: '50px' }"
          :row-style="{ height: '60px' }"
      >
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="siteKey" label="站点Key" width="180" show-overflow-tooltip />
        <el-table-column prop="siteName" label="站点名称" width="220" show-overflow-tooltip />
        <el-table-column prop="domain" label="域名" min-width="220" show-overflow-tooltip />
        <el-table-column prop="region" label="地区" width="100" align="center" />

        <!-- 关联分类列 -->
        <!-- 关联分类列（直接使用行内 categoryIds 匹配分类名称） -->
        <el-table-column label="关联分类" width="250" align="center">
          <template #default="{ row }">
            <div class="category-tags">
              <!-- 遍历当前站点的分类ID，匹配分类名称 -->
              <el-tag
                  v-for="cid in row.categoryIds"
                  :key="cid"
                  size="small"
                  type="info"
                  style="margin: 2px"
              >
                {{ getCategoryName(cid) }}
              </el-tag>
              <span v-if="!row.categoryIds || row.categoryIds.length === 0" style="color: #909399; font-size: 12px">
        未关联分类
      </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-switch
                v-model="row.status"
                :active-value="1"
                :inactive-value="0"
                active-text="启用"
                inactive-text="禁用"
                @change="handleStatusChange(row)"
                inline-prompt
            />
          </template>
        </el-table-column>

        <el-table-column prop="createTime" label="创建时间" width="180" align="center">
          <template #default="{ row }">
            {{ formatDate(row.createTime) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="320" align="center" fixed="right">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button size="small" type="primary" plain @click="handleEdit(row)">
                <el-icon><Edit /></el-icon>
                编辑
              </el-button>
              <el-button size="small" type="success" plain @click="handleCategoryConfig(row)">
                <el-icon><Folder /></el-icon>
                分类配置
              </el-button>
              <el-button size="small" type="info" plain @click="handleTextConfig(row)">
                <el-icon><Document /></el-icon>
                文本配置
              </el-button>
              <el-button size="small" type="warning" plain @click="handleStyleConfig(row)">
                <el-icon><Brush /></el-icon>
                样式配置
              </el-button>
              <el-button size="small" type="danger" plain @click="handleDelete(row)">
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pagination.pageNum"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="pagination.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
            background
        />
      </div>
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
      <el-form :model="form" :rules="formRules" ref="formRef" label-width="100px" label-position="right">
        <el-form-item label="站点Key" prop="siteKey">
          <el-input v-model="form.siteKey" placeholder="请输入站点Key" :disabled="dialogType === 'edit'" />
        </el-form-item>
        <el-form-item label="站点名称" prop="siteName">
          <el-input v-model="form.siteName" placeholder="请输入站点名称" />
        </el-form-item>
        <el-form-item label="域名" prop="domain">
          <el-input v-model="form.domain" placeholder="请输入域名" />
        </el-form-item>
        <el-form-item label="地区" prop="region">
          <el-input v-model="form.region" placeholder="请输入地区" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" inline-prompt>
            <template #active>启用</template>
            <template #inactive>禁用</template>
          </el-switch>
        </el-form-item>
        <!-- 编辑时显示关联分类 -->
        <!-- 编辑时显示关联分类 - 只显示一级分类 -->
        <el-form-item label="关联分类" v-if="dialogType === 'edit'">
          <el-select
              v-model="selectedCategoryIds"
              multiple
              filterable
              placeholder="请选择分类"
              style="width: 100%"
          >
            <el-option
                v-for="cat in topLevelCategories"
                :key="cat.id"
                :label="cat.name"
                :value="cat.id"
            />
          </el-select>
          <div class="form-tip">选择该站点需要展示的产品分类（仅限一级分类）</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">确定</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 分类配置对话框 -->
    <el-dialog
        v-model="categoryConfigVisible"
        :title="`分类配置 - ${currentSite?.siteName}`"
        width="600px"
        destroy-on-close
        :close-on-click-modal="false"
        :close-on-press-escape="false"
        @opened="handleCategoryDialogOpened"
    >
      <div class="category-config">
        <div class="config-tip">
          <el-alert title="选择需要在该站点展示的产品分类" type="info" :closable="false" show-icon />
        </div>
        <div class="category-tree-wrapper">
          <el-tree
              ref="categoryTreeRef"
              :data="categoryTree"
              show-checkbox
              node-key="id"
              :default-checked-keys="checkedCategoryIds"
              :props="{ label: 'name', children: 'children' }"
              default-expand-all
          />
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="categoryConfigVisible = false">取消</el-button>
          <el-button type="primary" @click="saveCategoryConfig" :loading="submitting">保存配置</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 文本配置对话框 -->
    <el-dialog
        v-model="textConfigVisible"
        title="文本配置"
        width="650px"
        destroy-on-close
        :close-on-click-modal="false"
        :close-on-press-escape="false"
    >
      <el-form :model="textConfigForm" label-width="100px" label-position="right">
        <el-form-item label="站点标题">
          <el-input v-model="textConfigForm.title" placeholder="请输入站点标题" />
        </el-form-item>
        <el-form-item label="SEO关键词">
          <el-input v-model="textConfigForm.keywords" placeholder="请输入SEO关键词，多个关键词用逗号分隔" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="站点描述">
          <el-input v-model="textConfigForm.description" placeholder="请输入站点描述" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="底部文本">
          <el-input v-model="textConfigForm.footerText" placeholder="请输入底部文本" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="版权信息">
          <el-input v-model="textConfigForm.copyright" placeholder="请输入版权信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="textConfigVisible = false">取消</el-button>
          <el-button type="primary" @click="submitTextConfig" :loading="submitting">保存</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 样式配置对话框 -->
    <el-dialog
        v-model="styleConfigVisible"
        title="样式配置"
        width="550px"
        destroy-on-close
        :close-on-click-modal="false"
        :close-on-press-escape="false"
    >
      <el-form :model="styleConfigForm" label-width="100px" label-position="right">
        <el-form-item label="Logo URL">
          <el-input v-model="styleConfigForm.logoUrl" placeholder="请输入Logo URL" />
          <div v-if="styleConfigForm.logoUrl" class="logo-preview">
            <span>预览：</span>
            <img :src="styleConfigForm.logoUrl" alt="Logo预览" class="preview-img" @error="handleImageError" />
          </div>
        </el-form-item>
        <el-form-item label="主色调">
          <div class="color-picker-wrapper">
            <el-input v-model="styleConfigForm.primaryColor" placeholder="请输入主色调，如：#409eff" style="width: 200px" />
            <el-color-picker v-model="styleConfigForm.primaryColor" show-alpha :predefine="predefineColors" />
          </div>
        </el-form-item>
        <el-form-item label="字体">
          <el-select v-model="styleConfigForm.fontFamily" placeholder="请选择字体" style="width: 100%">
            <el-option label="系统默认" value="system-ui, -apple-system, sans-serif" />
            <el-option label="微软雅黑" value="'Microsoft YaHei', '微软雅黑', sans-serif" />
            <el-option label="苹方" value="'PingFang SC', 'Microsoft YaHei', sans-serif" />
            <el-option label="宋体" value="'SimSun', '宋体', serif" />
            <el-option label="Arial" value="Arial, sans-serif" />
          </el-select>
        </el-form-item>
        <el-form-item label="语言">
          <el-radio-group v-model="styleConfigForm.language">
            <el-radio label="zh-CN">简体中文</el-radio>
            <el-radio label="zh-TW">繁体中文</el-radio>
            <el-radio label="en-US">English</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="styleConfigVisible = false">取消</el-button>
          <el-button type="primary" @click="submitStyleConfig" :loading="submitting">保存</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import {
  Setting, Plus, Search, Refresh, Edit, Document, Brush, Delete, Folder
} from '@element-plus/icons-vue'
import {
  getSiteList,
  addSite,
  updateSite,
  deleteSite,
  changeSiteStatus,
  saveTextConfig,
  saveStyleConfig,
  type SiteInfo,
  type ApiResponse,
  type PageResult
} from '@/api/site'
import { getCategoryTree, type Category } from '@/api/category'
import { useSiteStore } from '@/store/modules/site'

const siteStore = useSiteStore()
const formRef = ref<FormInstance | null>(null)
const categoryTreeRef = ref()

// 对话框类型
const dialogType = ref<'add' | 'edit'>('add')

// 预定义颜色
const predefineColors = [
  '#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399',
  '#ff69b4', '#00bcd4', '#9c27b0', '#ff9800', '#795548'
]

// 搜索表单
const searchForm = reactive({
  siteName: '',
  status: '' as number | string
})

// 分页参数
const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<SiteInfo[]>([])
const loading = ref(false)
const submitting = ref(false)

// 新增：一级分类选项
const topLevelCategories = ref<Category[]>([])

// 获取一级分类（顶级分类）
const getTopLevelCategories = (nodes: Category[]): Category[] => {
  return nodes.filter(node => node.parentId === null || node.parentId === 0)
}

// 根据分类ID 获取分类名称
const getCategoryName = (cid: number): string => {
  const allCat = allCategories.value.find(item => item.id === cid)
  return allCat ? allCat.name : `分类${cid}`
}

// 修改获取分类树方法
const fetchCategoryTree = async () => {
  try {
    const response = await getCategoryTree() as ApiResponse<Category[]>
    if (response.code === 200) {
      categoryTree.value = response.data || []
      // 扁平化用于下拉选择
      const flatten = (nodes: Category[]): Category[] => {
        let result: Category[] = []
        for (const node of nodes) {
          result.push({ id: node.id, name: node.name, siteId: node.siteId, sortOrder: node.sortOrder })
          if (node.children && node.children.length) {
            result = result.concat(flatten(node.children))
          }
        }
        return result
      }
      allCategories.value = flatten(categoryTree.value)
      // 设置一级分类选项
      topLevelCategories.value = getTopLevelCategories(categoryTree.value)
    }
  } catch (error) {
    console.error('获取分类失败:', error)
  }
}

// 新增/编辑对话框
const dialogVisible = ref(false)
const dialogTitle = ref('新增站点')
const form = reactive<SiteInfo>({
  siteKey: '',
  siteName: '',
  domain: '',
  status: 1,
  region: ''
})

// 分类相关
const allCategories = ref<Category[]>([])
const categoryTree = ref<Category[]>([])
const siteCategoriesMap = ref<Map<number, Category[]>>(new Map())
const selectedCategoryIds = ref<number[]>([])
const checkedCategoryIds = ref<number[]>([])
const categoryConfigVisible = ref(false)
const currentSite = ref<SiteInfo | null>(null)

// 文本配置对话框
const textConfigVisible = ref(false)
const currentSiteId = ref<number>(0)
const currentSiteName = ref<string>('')
const textConfigForm = reactive({
  siteId: 0,
  title: '',
  keywords: '',
  description: '',
  footerText: '',
  copyright: ''
})

// 样式配置对话框
const styleConfigVisible = ref(false)
const styleConfigForm = reactive({
  siteId: 0,
  logoUrl: '',
  primaryColor: '',
  fontFamily: '',
  language: 'zh-CN'
})

// 表单验证规则
const formRules = {
  siteKey: [
    { required: true, message: '请输入站点Key', trigger: 'blur' },
    { pattern: /^[a-z][a-z0-9-_]*$/, message: '站点Key只能包含小写字母、数字、中划线和下划线，且以字母开头', trigger: 'blur' }
  ],
  siteName: [
    { required: true, message: '请输入站点名称', trigger: 'blur' },
    { min: 2, max: 50, message: '站点名称长度在2-50个字符之间', trigger: 'blur' }
  ],
  domain: [
    { required: true, message: '请输入域名', trigger: 'blur' },
    { pattern: /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/, message: '请输入正确的域名格式', trigger: 'blur' }
  ]
}

// 格式化日期
const formatDate = (dateStr?: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`
}

// 获取站点列表
// 获取站点列表
const fetchSiteList = async () => {
  loading.value = true
  try {
    const params = {
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize,
      ...(searchForm.siteName && { siteName: searchForm.siteName }),
      ...(searchForm.status !== '' && { status: Number(searchForm.status) })
    }

    const response = await getSiteList(params) as ApiResponse<PageResult<SiteInfo>>
    if (response.code === 200 && response.data) {
      tableData.value = response.data.records || []
      pagination.total = response.data.total || 0
    } else {
      ElMessage.error(response.message || '获取站点列表失败')
    }
  } catch (error) {
    console.error('获取站点列表失败:', error)
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}
// 获取站点的分类配置
const fetchSiteCategories = async (siteId: number) => {
  try {
    // TODO: 替换为真实API调用
    // const response = await getSiteCategories(siteId)
    // siteCategoriesMap.value.set(siteId, response.data || [])

    // 模拟数据（实际使用时替换为真实接口）
    siteCategoriesMap.value.set(siteId, [
      { id: 1, name: '挖掘机', siteId: 1, sortOrder: 1 },
      { id: 2, name: '装载机', siteId: 1, sortOrder: 2 }
    ])
  } catch (error) {
    console.error('获取站点分类失败:', error)
    siteCategoriesMap.value.set(siteId, [])
  }
}

// 获取站点关联的分类名称列表
const getSiteCategories = (siteId: number): Category[] => {
  return siteCategoriesMap.value.get(siteId) || []
}

// 搜索
const handleSearch = () => {
  pagination.pageNum = 1
  fetchSiteList()
}

// 重置搜索
const resetSearch = () => {
  searchForm.siteName = ''
  searchForm.status = ''
  handleSearch()
}

// 新增站点
const handleAdd = () => {
  dialogType.value = 'add'
  dialogTitle.value = '新增站点'
  selectedCategoryIds.value = []
  Object.assign(form, {
    id: undefined,
    siteKey: '',
    siteName: '',
    domain: '',
    status: 1,
    region: ''
  })
  dialogVisible.value = true
}

// 编辑站点
// 编辑站点
const handleEdit = (row: SiteInfo) => {
  dialogType.value = 'edit'
  dialogTitle.value = '编辑站点'
  Object.assign(form, row)
  // 直接使用接口返回的 categoryIds 回显下拉框
  selectedCategoryIds.value = row.categoryIds || []
  dialogVisible.value = true
}
// 分类配置对话框打开时加载数据
const handleCategoryDialogOpened = () => {
  // 确保树组件已渲染，可以在这里做额外处理
  setTimeout(() => {
    if (categoryTreeRef.value) {
      // 可以在这里设置选中的节点
    }
  }, 100)
}

// 分类配置
const handleCategoryConfig = async (row: SiteInfo) => {
  currentSite.value = row
  try {
    // TODO: 替换为真实API调用
    // const response = await getSiteCategoryIds(row.id!)
    // checkedCategoryIds.value = response.data || []

    // 模拟数据（实际使用时替换为真实接口）
    checkedCategoryIds.value = [1, 2]
    categoryConfigVisible.value = true
  } catch (error) {
    console.error('获取站点分类失败:', error)
    ElMessage.error('获取分类配置失败')
    checkedCategoryIds.value = []
    categoryConfigVisible.value = true
  }
}

// 保存分类配置
const saveCategoryConfig = async () => {
  submitting.value = true
  try {
    const checkedKeys = categoryTreeRef.value?.getCheckedKeys() || []

    // TODO: 替换为真实API调用
    // await saveSiteCategories(currentSite.value!.id!, checkedKeys)

    // 更新本地缓存
    const selectedCategories = allCategories.value.filter(c => checkedKeys.includes(c.id))
    siteCategoriesMap.value.set(currentSite.value!.id!, selectedCategories)

    // 更新表格中对应行的分类显示
    const siteIndex = tableData.value.findIndex(s => s.id === currentSite.value!.id)
    if (siteIndex !== -1) {
      tableData.value[siteIndex] = { ...tableData.value[siteIndex] }
    }

    ElMessage.success(`站点「${currentSite.value?.siteName}」分类配置保存成功`)
    categoryConfigVisible.value = false
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  } finally {
    submitting.value = false
  }
}

// 提交表单
// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    const valid = await formRef.value.validate()
    if (!valid) return

    submitting.value = true

    let response: any
    // 构造提交参数：强制保证 categoryIds 为数组
    const submitData = {
      id: form.id,
      siteKey: form.siteKey,
      siteName: form.siteName,
      domain: form.domain,
      status: form.status,
      region: form.region,
      categoryIds: selectedCategoryIds.value ?? []
    }

    if (form.id) {
      response = await updateSite(submitData)
    } else {
      response = await addSite(submitData)
    }

    if (response.code === 200) {
      ElMessage.success(form.id ? '更新成功' : '新增成功')
      dialogVisible.value = false
      await fetchSiteList()
      await siteStore.fetchSites(true)
    } else {
      ElMessage.error(response.message || (form.id ? '更新失败' : '新增失败'))
    }
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('提交失败')
  } finally {
    submitting.value = false
  }
}
// 更改状态
const handleStatusChange = async (row: SiteInfo) => {
  try {
    const response = await changeSiteStatus({
      id: row.id!,
      status: row.status
    }) as ApiResponse

    if (response.code !== 200) {
      ElMessage.error(response.message || '状态变更失败')
      row.status = row.status === 1 ? 0 : 1
    } else {
      ElMessage.success(`站点已${row.status === 1 ? '启用' : '禁用'}`)
      await siteStore.fetchSites(true)
    }
  } catch (error) {
    console.error('状态变更失败:', error)
    row.status = row.status === 1 ? 0 : 1
    ElMessage.error('状态变更失败')
  }
}

// 删除站点
const handleDelete = (row: SiteInfo) => {
  ElMessageBox.confirm(`确定删除站点 "${row.siteName}" 吗？删除后不可恢复！`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const response = await deleteSite(row.id!) as ApiResponse
      if (response.code === 200) {
        ElMessage.success('删除成功')
        await fetchSiteList()
        await siteStore.fetchSites(true)
      } else {
        ElMessage.error(response.message || '删除失败')
      }
    } catch (error) {
      ElMessage.error('删除失败')
      console.error(error)
    }
  }).catch(() => {})
}

// 文本配置
const handleTextConfig = (row: SiteInfo) => {
  currentSiteId.value = row.id!
  currentSiteName.value = row.siteName
  textConfigForm.siteId = row.id!
  textConfigForm.title = ''
  textConfigForm.keywords = ''
  textConfigForm.description = ''
  textConfigForm.footerText = ''
  textConfigForm.copyright = ''
  textConfigVisible.value = true
}

// 提交文本配置
const submitTextConfig = async () => {
  submitting.value = true
  try {
    const response = await saveTextConfig({
      siteId: currentSiteId.value,
      title: textConfigForm.title,
      keywords: textConfigForm.keywords,
      description: textConfigForm.description,
      footerText: textConfigForm.footerText,
      copyright: textConfigForm.copyright
    }) as ApiResponse

    if (response.code === 200) {
      ElMessage.success(`站点「${currentSiteName.value}」文本配置保存成功`)
      textConfigVisible.value = false
    } else {
      ElMessage.error(response.message || '保存失败')
    }
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  } finally {
    submitting.value = false
  }
}

// 样式配置
const handleStyleConfig = (row: SiteInfo) => {
  currentSiteId.value = row.id!
  currentSiteName.value = row.siteName
  styleConfigForm.siteId = row.id!
  styleConfigForm.logoUrl = ''
  styleConfigForm.primaryColor = ''
  styleConfigForm.fontFamily = ''
  styleConfigForm.language = 'zh-CN'
  styleConfigVisible.value = true
}

// 图片加载错误处理
const handleImageError = (e: Event) => {
  const img = e.target as HTMLImageElement
  img.style.display = 'none'
}

// 提交样式配置
const submitStyleConfig = async () => {
  submitting.value = true
  try {
    const response = await saveStyleConfig({
      siteId: currentSiteId.value,
      logoUrl: styleConfigForm.logoUrl,
      primaryColor: styleConfigForm.primaryColor,
      fontFamily: styleConfigForm.fontFamily,
      language: styleConfigForm.language
    }) as ApiResponse

    if (response.code === 200) {
      ElMessage.success(`站点「${currentSiteName.value}」样式配置保存成功`)
      styleConfigVisible.value = false
    } else {
      ElMessage.error(response.message || '保存失败')
    }
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  } finally {
    submitting.value = false
  }
}

// 关闭对话框时重置表单
const handleDialogClose = () => {
  formRef.value?.resetFields()
}

// 分页
const handleSizeChange = (val: number) => {
  pagination.pageSize = val
  fetchSiteList()
}

const handleCurrentChange = (val: number) => {
  pagination.pageNum = val
  fetchSiteList()
}

onMounted(() => {
  fetchSiteList()
  fetchCategoryTree()
})
</script>

<style scoped>
.site-config-container {
  background-color: #f5f7fa;
  min-height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 0;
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
  margin-bottom: 20px;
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

.category-tags {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px;
}

.action-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}

.action-buttons .el-button {
  margin: 0;
  padding: 5px 10px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
  padding: 16px 0 8px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.category-config {
  padding: 10px 0;
}

.config-tip {
  margin-bottom: 16px;
}

.category-tree-wrapper {
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 12px;
}

.color-picker-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-preview {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #909399;
}

.preview-img {
  max-width: 100px;
  max-height: 40px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 4px;
  background-color: #fff;
}

:deep(.el-table th.el-table__cell) {
  font-weight: 600;
}

:deep(.el-table .cell) {
  line-height: 1.5;
}

:deep(.el-switch__label) {
  font-size: 12px;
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
</style>
