<!--
  新闻与文章管理页面。
  同时处理文章列表、编辑表单、图片与富文本、发布状态以及新闻分类维护。
  文章和分类使用不同接口，提交前应确认当前弹窗对应的业务类型。
-->
<template>
  <div class="news-manage viewport-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <div class="left-actions">
            <el-button type="primary" @click="handleAdd">发布资讯</el-button>
            <el-button @click="openCategoryDialog">分类管理</el-button>
          </div>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="分类">
          <el-select
              v-model="searchForm.categoryId"
              placeholder="全部分类"
              clearable
              style="width: 200px"
          >
            <el-option
                v-for="cat in categories"
                :key="cat.id"
                :label="cat.name"
                :value="cat.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="标题">
          <el-input
              v-model="searchForm.title"
              placeholder="请输入标题"
              clearable
              style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 资讯表格 -->
      <el-table
        :data="tableData"
        border
        stripe
        v-loading="loading"
        height="100%"
        class="viewport-table"
      >
        <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip/>
        <el-table-column label="媒体预览" width="120">
          <template #default="{ row }">
            <div class="preview-thumb">
              <el-image
                  v-if="row.coverImage && !isVideo(row.coverImage)"
                  :src="row.coverImage"
                  fit="cover"
              />
              <video
                  v-else-if="isVideo(row.coverImage)"
                  :src="row.coverImage"
                  muted
                  class="video-thumb"
              />
              <span v-else class="no-media">无</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="categoryName" label="分类" width="120"/>
        <el-table-column prop="author" label="作者" width="120"/>
        <el-table-column prop="publishTime" label="发布时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.publishTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="isPublished" label="发布状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.isPublished ? 'success' : 'info'">
              {{ row.isPublished ? '已发布' : '草稿' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row.id)">删除</el-button>
            <el-button link type="info" @click="handlePreview(row)">预览</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="fetchList"
          @size-change="fetchList"
          class="pagination"
      />
    </el-card>

    <!-- ============ 资讯新增/编辑弹窗 ============ -->
    <el-dialog
        v-model="dialogVisible"
        :title="dialogTitle"
        width="720px"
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
        <!-- 标题 -->
        <el-form-item label="标题" prop="title">
          <el-input
              v-model="form.title"
              placeholder="请输入新闻标题（建议30字以内）"
              maxlength="60"
              show-word-limit
              clearable
          />
        </el-form-item>

        <!-- 分类 -->
        <el-form-item label="分类" prop="categoryId">
          <div style="display: flex; gap: 8px; align-items: center;">
            <el-select
                v-model="form.categoryId"
                placeholder="请选择分类"
                style="width: 280px;"
                clearable
            >
              <el-option
                  v-for="cat in categories"
                  :key="cat.id"
                  :label="cat.name"
                  :value="cat.id"
              />
            </el-select>
            <el-button size="small" type="primary" plain @click="openCategoryDialog">
              管理分类
            </el-button>
          </div>
        </el-form-item>

        <!-- 封面图片 -->
        <el-form-item label="封面图片" prop="coverImage">
          <div style="display: flex; flex-direction: column; gap: 8px;">
            <div>
              <el-upload
                  :http-request="handleUpload"
                  :show-file-list="false"
                  :before-upload="beforeUpload"
                  accept="image/*"
              >
                <el-button type="primary" plain size="small">
                  <i class="el-icon-upload2" style="margin-right: 4px;"></i>上传封面
                </el-button>
              </el-upload>
              <span style="font-size: 12px; color: #909399; margin-left: 12px;">
            建议尺寸 800×600，支持 JPG/PNG
          </span>
            </div>
            <div
                v-if="form.coverImage"
                style="border: 1px solid #dcdfe6; border-radius: 8px; padding: 12px; background: #fafafa; display: flex; align-items: center; gap: 16px;"
            >
              <img
                  :src="form.coverImage"
                  style="max-width: 120px; max-height: 80px; object-fit: cover; border-radius: 4px;"
                  alt="封面预览"
              />
              <el-button size="small" type="danger" plain @click="form.coverImage = ''">
                清除
              </el-button>
            </div>
          </div>
        </el-form-item>

        <!-- 摘要 -->
        <el-form-item label="摘要" prop="summary">
          <el-input
              type="textarea"
              v-model="form.summary"
              rows="3"
              placeholder="请输入摘要（建议80字以内）"
              maxlength="200"
              show-word-limit
          />
        </el-form-item>

        <!-- 内容 -->
        <el-form-item label="内容" prop="content">
          <el-input
              type="textarea"
              v-model="form.content"
              rows="8"
              placeholder="请输入文章正文"
          />
        </el-form-item>

        <!-- 作者 -->
        <el-form-item label="作者" prop="author">
          <el-input v-model="form.author" placeholder="请输入作者姓名" clearable />
        </el-form-item>

        <!-- 发布状态 -->
        <el-form-item label="发布状态" prop="isPublished">
          <div style="display: flex; align-items: center; gap: 12px;">
            <el-switch v-model="form.isPublished" />
            <span style="font-size: 13px; color: #606266;">
          {{ form.isPublished ? '已发布' : '草稿' }}
        </span>
          </div>
        </el-form-item>

      </el-form>

      <template #footer>
        <div style="display: flex; justify-content: flex-end; gap: 12px;">
          <el-button @click="dialogVisible = false" size="large">取消</el-button>
          <el-button type="primary" :loading="submitting" @click="submitForm" size="large">
            {{ submitting ? '提交中...' : '确 定' }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- ============ 分类管理弹窗 ============ -->
    <el-dialog
        v-model="categoryDialogVisible"
        title="资讯分类管理"
        width="700px"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
        @closed="handleCategoryDialogClosed"
    >
      <div class="category-header">
        <el-button type="primary" @click="openCategoryAdd">新增分类</el-button>
      </div>
      <el-table :data="categoryList" border stripe v-loading="categoryLoading">
        <el-table-column prop="id" label="ID" width="60"/>
        <el-table-column prop="name" label="分类名称"/>
        <el-table-column prop="code" label="编码" width="120"/>
        <el-table-column prop="sortOrder" label="排序" width="80"/>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template #default="{ row }">
            <el-button link type="primary" @click="openCategoryEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="handleCategoryDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <!-- ============ 分类新增/编辑子对话框 ============ -->
    <el-dialog
        v-model="categoryFormDialogVisible"
        :title="categoryFormTitle"
        width="500px"
        append-to-body
        :close-on-click-modal="false"
        :close-on-press-escape="false"
    >
      <el-form ref="categoryFormRef" :model="categoryForm" :rules="categoryRules" label-width="80px">
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="categoryForm.name"/>
        </el-form-item>
        <el-form-item label="编码" prop="code">
          <el-input v-model="categoryForm.code" :disabled="!!categoryForm.id"/>
        </el-form-item>
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number v-model="categoryForm.sortOrder" :min="0"/>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <div class="category-status-control">
            <el-switch v-model="categoryForm.status" :active-value="1" :inactive-value="0"/>
            <span>{{ categoryForm.status === 1 ? '启用' : '禁用' }}</span>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="categoryFormDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="categorySubmitting" @click="submitCategoryForm">确定</el-button>
      </template>
    </el-dialog>

    <!-- ============ 预览弹窗 ============ -->
    <el-dialog
        v-model="previewVisible"
        title="资讯预览"
        width="800px"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
    >
      <div class="preview-content">
        <h2>{{ previewData.title }}</h2>
        <div class="preview-meta">
          <span>{{ formatDate(previewData.publishTime) }}</span>
          <span>作者：{{ previewData.author }}</span>
        </div>
        <img v-if="previewData.coverImage" :src="previewData.coverImage" class="preview-cover"/>
        <div class="preview-text" v-html="previewData.content"></div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useSiteStore } from '@/store/modules/site'
import {
  getNewsList,
  getNewsDetail,
  addNews,
  updateNews,
  deleteNews,
  getNewsCategoryList,
  addNewsCategory,
  updateNewsCategory,
  deleteNewsCategory,
  type NewsItem,
  type NewsCategory
} from '@/api/news'
import { uploadMainImage } from '@/api/upload'

const NEWS_CATEGORIES: NewsCategory[] = [
  { id: 1, name: '公司资讯', code: 'company-information', sortOrder: 1, status: 1 },
  { id: 2, name: '高光时刻', code: 'highlight-moments', sortOrder: 2, status: 1 }
]

// ==================== 站点 ====================
const siteStore = useSiteStore()
const currentSiteId = computed(() => siteStore.currentSiteId)

// ==================== 分类 ====================
const categories = ref<NewsCategory[]>([...NEWS_CATEGORIES])
const categoryDialogVisible = ref(false)
const categoryList = ref<NewsCategory[]>([])
const categoryLoading = ref(false)

// 分类表单
const categoryFormDialogVisible = ref(false)
const categoryFormTitle = ref('')
const categorySubmitting = ref(false)
const categoryFormRef = ref()
const categoryForm = ref<NewsCategory>({
  name: '',
  code: '',
  sortOrder: 0,
  status: 1
})
const categoryRules = {
  name: [{ required: true, message: '请输入分类名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入编码', trigger: 'blur' }]
}

// ==================== 资讯列表 ====================
const tableData = ref<NewsItem[]>([])
const loading = ref(false)

const searchForm = ref({
  categoryId: null as number | null,
  title: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

// ==================== 资讯表单 ====================
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref()

const isVideo = (url: string) => /\.(mp4|webm|ogg|mov)$/i.test(url)

const form = ref<NewsItem>({
  title: '',
  categoryId: null,
  coverImage: '',
  summary: '',
  content: '',
  author: '',
  isPublished: false,
  status: 1
})

const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  categoryId: [{ required: true, message: '请选择分类', trigger: 'change' }],
  content: [{ required: true, message: '请输入内容', trigger: 'blur' }]
}

// ==================== 预览 ====================
const previewVisible = ref(false)
const previewData = ref<NewsItem>({} as NewsItem)

// ==================== 方法 ====================

// ---- 资讯列表 ----
const fetchList = async () => {
  if (!currentSiteId.value) return
  loading.value = true
  try {
    const params = {
      siteId: currentSiteId.value,
      pageNum: pagination.value.current,
      pageSize: pagination.value.pageSize,
      ...(searchForm.value.categoryId && { categoryId: searchForm.value.categoryId }),
      ...(searchForm.value.title && { title: searchForm.value.title })
    }
    const res = await getNewsList(params)
    if (res.code === 200 && res.data) {
      tableData.value = (res.data.records || [])
        .map((item: NewsItem) => ({
          ...item,
          categoryName: categories.value.find(category => category.id === item.categoryId)?.name || ''
        }))
        .sort((a, b) => getPublishTimestamp(b.publishTime) - getPublishTimestamp(a.publishTime))
      pagination.value.total = res.data.total || 0
    }
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  fetchList()
}

const resetSearch = () => {
  searchForm.value = { categoryId: null, title: '' }
  pagination.value.current = 1
  fetchList()
}

// ---- 分类管理 ----
const fetchCategories = async () => {
  categoryLoading.value = true
  try {
    const res = await getNewsCategoryList(currentSiteId.value)
    if (res.code === 200) {
      const additionalCategories = (res.data || []).filter(
        (category: NewsCategory) => !NEWS_CATEGORIES.some(fixedCategory => fixedCategory.id === category.id)
      )
      categories.value = [...NEWS_CATEGORIES, ...additionalCategories]
      categoryList.value = [...categories.value]
    }
  } finally {
    categoryLoading.value = false
  }
}

const openCategoryDialog = () => {
  categoryDialogVisible.value = true
  fetchCategories()
}

const openCategoryAdd = () => {
  categoryForm.value = { name: '', code: '', sortOrder: 0, status: 1, siteId: currentSiteId.value! }
  categoryFormTitle.value = '新增分类'
  categoryFormDialogVisible.value = true
}

const openCategoryEdit = (row: NewsCategory) => {
  categoryForm.value = { ...row }
  categoryFormTitle.value = '编辑分类'
  categoryFormDialogVisible.value = true
}

const handleCategoryDelete = async (id: number) => {
  await ElMessageBox.confirm('确认删除该分类？删除后该分类下的资讯将无法归属。', '提示', { type: 'warning' })
  const res = await deleteNewsCategory(id)
  if (res.code === 200) {
    ElMessage.success('删除成功')
    await fetchCategories()
    if (searchForm.value.categoryId === id) {
      searchForm.value.categoryId = null
    }
  }
}

const submitCategoryForm = async () => {
  await categoryFormRef.value?.validate()
  categorySubmitting.value = true
  try {
    const data = {
      ...categoryForm.value,
      siteId: currentSiteId.value!
    }
    if (data.id) {
      await updateNewsCategory(data)
      ElMessage.success('更新成功')
    } else {
      await addNewsCategory(data)
      ElMessage.success('新增成功')
    }
    categoryFormDialogVisible.value = false
    await fetchCategories()
  } finally {
    categorySubmitting.value = false
  }
}

const handleCategoryDialogClosed = () => {
  fetchCategories()
}

// ---- 资讯 CRUD ----
const handleAdd = () => {
  isEdit.value = false
  form.value = {
    title: '',
    categoryId: null,
    coverImage: '',
    summary: '',
    content: '',
    author: '',
    isPublished: false,
    status: 1
  }
  dialogTitle.value = '发布资讯'
  dialogVisible.value = true
}

const handleEdit = async (row: NewsItem) => {
  isEdit.value = true
  const res = await getNewsDetail(row.id!)
  if (res.code === 200 && res.data) {
    const { sortOrder: _sortOrder, ...news } = res.data
    form.value = news
    dialogTitle.value = '编辑资讯'
    dialogVisible.value = true
  }
}

const handleDelete = async (id: number) => {
  await ElMessageBox.confirm('确认删除？', '提示', { type: 'warning' })
  await deleteNews(id)
  ElMessage.success('删除成功')
  fetchList()
}

const handlePreview = (row: NewsItem) => {
  previewData.value = row
  previewVisible.value = true
}

const resetForm = () => {
  formRef.value?.resetFields()
}

const submitForm = async () => {
  await formRef.value?.validate()
  submitting.value = true
  try {
    const { sortOrder: _sortOrder, ...news } = form.value
    const data = { ...news, siteId: currentSiteId.value }
    if (isEdit.value) {
      await updateNews(data)
      ElMessage.success('更新成功')
    } else {
      await addNews(data)
      ElMessage.success('发布成功')
    }
    dialogVisible.value = false
    fetchList()
  } finally {
    submitting.value = false
  }
}

// ---- 图片上传 ----
const beforeUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  if (!isImage) ElMessage.error('只能上传图片')
  return isImage
}

const handleUpload = async (options: any) => {
  try {
    const url = await uploadMainImage(options.file)
    form.value.coverImage = url
    ElMessage.success('上传成功')
  } catch {
    ElMessage.error('上传失败')
  }
}

// ---- 工具 ----
const formatDate = (date: string) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString()
}

const getPublishTimestamp = (publishTime?: string) => {
  const timestamp = new Date(publishTime || '').getTime()
  return Number.isNaN(timestamp) ? 0 : timestamp
}

siteStore.fetchSites()
watch(currentSiteId, async () => {
  pagination.value.current = 1
  searchForm.value.categoryId = null
  await fetchCategories()
  await fetchList()
}, { immediate: true })
</script>

<style scoped>
.news-manage {
}

.card-header {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.left-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.search-form {
  margin-bottom: 16px;
}

.pagination {
  margin-top: 16px;
  justify-content: flex-end;
}

.image-preview {
  margin-top: 10px;
}

.image-preview img {
  width: 100px;
  height: 100px;
  object-fit: cover;
  border-radius: 4px;
}

.preview-content {
  padding: 20px;
}

.preview-meta {
  margin: 12px 0;
  color: #999;
  font-size: 14px;
}

.preview-cover {
  max-width: 100%;
  margin-bottom: 20px;
}

.preview-text {
  line-height: 1.8;
}

.category-header {
  margin-bottom: 16px;
  text-align: right;
}

.category-status-control {
  display: flex;
  align-items: center;
  gap: 8px;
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
</style>
