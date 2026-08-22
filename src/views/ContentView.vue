<!-- 文章发布：对接文档资料 CRUD 接口。 -->
<template>
  <div class="content-container viewport-page">
    <el-card class="content-card">
      <template #header>
        <div class="card-header">
          <span>文章管理</span>
          <el-button type="primary" @click="handleAdd">发布文章</el-button>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="分类">
          <el-input
              v-model="searchForm.category"
              placeholder="请输入分类"
              clearable
              @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="关键词">
          <el-input
              v-model="searchForm.keyword"
              placeholder="搜索标题或摘要"
              clearable
              @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table
          :data="tableData"
          border
          stripe
          v-loading="loading"
          height="100%"
          class="document-table viewport-table"
      >
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column prop="title" label="文章标题" min-width="220" show-overflow-tooltip />
        <el-table-column label="封面" width="90">
          <template #default="{ row }">
            <el-image
                v-if="row.image"
                :src="row.image"
                :preview-src-list="[row.image]"
                preview-teleported
                fit="cover"
                class="table-cover"
            />
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="分类" width="140" show-overflow-tooltip />
        <el-table-column prop="author" label="作者" width="120" show-overflow-tooltip />
        <el-table-column label="PDF" width="90">
          <template #default="{ row }">
            <el-link v-if="row.pdfUrl" :href="row.pdfUrl" target="_blank" type="primary">查看</el-link>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="发布时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.publishTime || row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="viewCount" label="浏览量" width="90" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'">
              {{ row.status === 1 ? '已发布' : '草稿' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
            v-model:current-page="pagination.pageNum"
            v-model:page-size="pagination.pageSize"
            :total="pagination.total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @current-change="fetchList"
            @size-change="handlePageSizeChange"
        />
      </div>
    </el-card>

    <el-dialog
        v-model="dialogVisible"
        :title="dialogTitle"
        class="document-dialog"
        width="720px"
        destroy-on-close
        :close-on-click-modal="false"
        :close-on-press-escape="false"
        @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="文章标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入文章标题" maxlength="100" show-word-limit />
        </el-form-item>
        <el-form-item label="分类" prop="category">
          <el-input v-model="form.category" placeholder="请输入文章分类" clearable />
        </el-form-item>
        <el-form-item label="作者" prop="author">
          <el-input v-model="form.author" placeholder="请输入作者" clearable />
        </el-form-item>

        <el-form-item label="封面图片" prop="image">
          <div class="upload-field">
            <el-upload
                class="cover-upload"
                :http-request="handleImageUpload"
                :show-file-list="false"
                :before-upload="beforeImageUpload"
                accept="image/*"
            >
              <el-button type="primary" plain :loading="imageUploading">上传封面</el-button>
            </el-upload>
            <div
                v-if="form.image"
                class="image-preview"
                style="max-width: 100%; overflow: hidden"
            >
              <img
                  :src="form.image"
                  alt="封面预览"
                  width="120"
                  height="80"
                  style="display: block; width: 120px; height: 80px; max-width: 120px; max-height: 80px; object-fit: cover"
              />
              <el-button type="danger" link @click="form.image = ''">删除</el-button>
            </div>
          </div>
        </el-form-item>

        <el-form-item label="PDF 文件" prop="pdfUrl">
          <div class="upload-field">
            <el-upload
                :http-request="handlePdfUpload"
                :show-file-list="false"
                :before-upload="beforePdfUpload"
                accept="application/pdf,.pdf"
            >
              <el-button type="primary" plain :loading="pdfUploading">上传 PDF</el-button>
            </el-upload>
            <div v-if="form.pdfUrl" class="file-preview">
              <el-link :href="form.pdfUrl" target="_blank" type="primary">查看当前 PDF</el-link>
              <el-button type="danger" link @click="form.pdfUrl = ''">删除</el-button>
            </div>
          </div>
        </el-form-item>

        <el-form-item label="摘要" prop="summary">
          <el-input
              v-model="form.summary"
              type="textarea"
              :rows="5"
              placeholder="请输入文章摘要"
              maxlength="1000"
              show-word-limit
          />
        </el-form-item>
        <el-form-item label="发布时间" prop="publishTime">
          <el-date-picker
              v-model="form.publishTime"
              type="datetime"
              value-format="YYYY-MM-DDTHH:mm:ss"
              placeholder="请选择发布时间"
              style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number v-model="form.sortOrder" :min="0" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">已发布</el-radio>
            <el-radio :value="0">草稿</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button
              type="primary"
              :loading="submitting"
              :disabled="imageUploading || pdfUploading"
              @click="submitForm"
          >
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  addDocument,
  deleteDocument,
  getDocumentDetail,
  getDocumentList,
  updateDocument,
  type DocumentItem
} from '@/api/document'
import { uploadToOss } from '@/api/oss'

const createEmptyForm = (): DocumentItem => ({
  title: '',
  image: '',
  pdfUrl: '',
  category: '',
  author: '',
  status: 1,
  summary: '',
  sortOrder: 0,
  viewCount: 0,
  publishTime: ''
})

const tableData = ref<DocumentItem[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const submitting = ref(false)
const imageUploading = ref(false)
const pdfUploading = ref(false)
const formRef = ref()
const form = ref<DocumentItem>(createEmptyForm())

const searchForm = ref({
  category: '',
  keyword: ''
})

const pagination = ref({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

const rules = {
  title: [{ required: true, message: '请输入文章标题', trigger: 'blur' }],
  category: [{ required: true, message: '请输入文章分类', trigger: 'blur' }]
}

const fetchList = async () => {
  loading.value = true
  try {
    const response = await getDocumentList({
      pageNum: pagination.value.pageNum,
      pageSize: pagination.value.pageSize,
      ...(searchForm.value.category.trim() ? { category: searchForm.value.category.trim() } : {}),
      ...(searchForm.value.keyword.trim() ? { keyword: searchForm.value.keyword.trim() } : {})
    })
    const data = response?.data
    tableData.value = Array.isArray(data?.records) ? data.records : []
    pagination.value.total = Number(data?.total ?? 0)
  } catch (error) {
    console.error('获取文章列表失败:', error)
    ElMessage.error('加载文章列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.pageNum = 1
  fetchList()
}

const resetSearch = () => {
  searchForm.value = { category: '', keyword: '' }
  pagination.value.pageNum = 1
  fetchList()
}

const handlePageSizeChange = () => {
  pagination.value.pageNum = 1
  fetchList()
}

const handleAdd = () => {
  isEdit.value = false
  form.value = {
    ...createEmptyForm(),
    sortOrder: tableData.value.length
  }
  dialogTitle.value = '发布文章'
  dialogVisible.value = true
}

const handleEdit = async (row: DocumentItem) => {
  if (!row.id) return
  try {
    const response = await getDocumentDetail(row.id)
    form.value = {
      ...createEmptyForm(),
      ...(response?.data || row)
    }
    isEdit.value = true
    dialogTitle.value = '编辑文章'
    dialogVisible.value = true
  } catch (error) {
    console.error('获取文章详情失败:', error)
    ElMessage.error('获取文章详情失败')
  }
}

const handleDelete = async (id?: number) => {
  if (!id) return
  await ElMessageBox.confirm('确认删除该文章吗？', '提示', { type: 'warning' })
  await deleteDocument(id)
  ElMessage.success('删除成功')
  if (tableData.value.length === 1 && pagination.value.pageNum > 1) {
    pagination.value.pageNum -= 1
  }
  await fetchList()
}

const beforeImageUpload = (file: File) => {
  if (!file.type.startsWith('image/')) {
    ElMessage.error('只能上传图片文件')
    return false
  }
  if (file.size / 1024 / 1024 >= 10) {
    ElMessage.error('图片不能超过 10MB')
    return false
  }
  return true
}

const beforePdfUpload = (file: File) => {
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  if (!isPdf) {
    ElMessage.error('只能上传 PDF 文件')
    return false
  }
  if (file.size / 1024 / 1024 >= 50) {
    ElMessage.error('PDF 文件不能超过 50MB')
    return false
  }
  return true
}

const handleImageUpload = async (options: any) => {
  imageUploading.value = true
  try {
    const url = await uploadToOss(options.file, 'documents/images')
    form.value.image = url
    ElMessage.success('封面上传成功')
    return { url }
  } catch (error) {
    ElMessage.error('封面上传失败')
    throw error
  } finally {
    imageUploading.value = false
  }
}

const handlePdfUpload = async (options: any) => {
  pdfUploading.value = true
  try {
    const url = await uploadToOss(options.file, 'documents/files')
    form.value.pdfUrl = url
    ElMessage.success('PDF 上传成功')
    return { url }
  } catch (error) {
    ElMessage.error('PDF 上传失败')
    throw error
  } finally {
    pdfUploading.value = false
  }
}

const resetForm = () => {
  formRef.value?.resetFields()
  form.value = createEmptyForm()
  imageUploading.value = false
  pdfUploading.value = false
}

const submitForm = async () => {
  if (imageUploading.value || pdfUploading.value) {
    ElMessage.warning('请等待文件上传完成')
    return
  }

  await formRef.value?.validate()
  submitting.value = true
  try {
    const data: DocumentItem = {
      ...form.value,
      title: form.value.title.trim(),
      category: form.value.category?.trim(),
      author: form.value.author?.trim(),
      summary: form.value.summary?.trim()
    }

    if (isEdit.value) {
      await updateDocument(data)
      ElMessage.success('更新成功')
    } else {
      await addDocument(data)
      ElMessage.success('发布成功')
    }

    dialogVisible.value = false
    await fetchList()
  } catch (error) {
    console.error('保存文章失败:', error)
    ElMessage.error('保存失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const formatDateTime = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('zh-CN', { hour12: false })
}

onMounted(fetchList)
</script>

<style scoped>
.content-container {
  min-height: 0;
}

.content-card {
  height: 100%;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.search-form {
  margin-bottom: 8px;
}

.document-table {
  width: 100%;
}

.table-cover {
  width: 52px;
  height: 52px;
  border-radius: 4px;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

:deep(.document-dialog .el-dialog__body) {
  max-width: 100%;
  max-height: calc(100vh - 180px);
  overflow-x: hidden;
  overflow-y: auto;
}

:deep(.document-dialog .el-form-item__content) {
  min-width: 0;
  max-width: 100%;
}

:deep(.cover-upload),
:deep(.cover-upload .el-upload) {
  max-width: 100%;
}

.upload-field {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-start;
}

.image-preview,
.file-preview {
  display: flex;
  max-width: 100%;
  gap: 12px;
  align-items: center;
}

.image-preview img {
  width: 120px;
  min-width: 120px;
  max-width: 120px;
  height: 80px;
  min-height: 80px;
  max-height: 80px;
  object-fit: cover;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
}
</style>
