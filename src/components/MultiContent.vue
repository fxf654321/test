<!--
  通用多内容管理组件。
  通过 title、contentType、siteId 和 dataSource 复用同一套列表、表单、上传与排序逻辑。
  dataSource 为 customerCases 时使用客户案例独立接口，其余场景继续使用通用内容接口。
-->
<template>
  <div class="multi-content">
    <el-button type="primary" class="add-button" @click="handleAdd">新增</el-button>
    <el-table :data="list" border height="100%">
      <el-table-column prop="sortOrder" label="排序" width="140">
        <template #default="{ row }">
          <el-input-number
              v-model="row.sortOrder"
              size="small"
              :min="0"
              class="sort-order-input"
              @change="updateSort(row)"
          />
        </template>
      </el-table-column>
      <el-table-column prop="title" label="标题" />
      <el-table-column
          v-if="props.dataSource === 'customerCases'"
          prop="type"
          label="类型"
          width="140"
      />
      <el-table-column prop="imageUrl" label="单图" width="80">
        <template #default="{ row }">
          <el-image v-if="row.imageUrl" :src="row.imageUrl" style="width: 50px; height: 50px" fit="cover" />
        </template>
      </el-table-column>
      <el-table-column
          v-if="isBackgroundManagement"
          prop="typeName"
          label="类型名称"
          width="150"
          show-overflow-tooltip
      />
      <el-table-column v-else label="多图预览" width="150">
        <template #default="{ row }">
          <el-image
              v-for="(img, idx) in (row.imageUrls || [])"
              :key="idx"
              :src="img"
              style="width: 40px; height: 40px; margin-right: 4px"
              fit="cover"
          />
        </template>
      </el-table-column>
      <el-table-column prop="content" label="描述" show-overflow-tooltip />
      <el-table-column label="操作" width="180" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      v-if="props.dataSource === 'customerCases'"
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :page-sizes="[10, 20, 50, 100]"
      :total="total"
      layout="total, sizes, prev, pager, next"
      class="multi-content-pagination"
      @current-change="handlePageChange"
      @size-change="handlePageSizeChange"
    />

    <!-- 编辑弹窗 -->
    <el-dialog
        v-model="dialogVisible"
        :title="dialogTitle"
        width="700px"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
    >
      <el-form :model="form" label-width="80px">
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" />
        </el-form-item>
        <el-form-item
            v-if="isBackgroundManagement"
            label="类型名称"
            prop="typeName"
        >
          <el-input v-model="form.typeName" placeholder="请输入类型名称" clearable />
        </el-form-item>
        <el-form-item
            v-if="props.dataSource === 'customerCases'"
            label="类型"
            prop="type"
        >
          <el-input v-model="form.type" placeholder="请输入类型，如：推荐" />
        </el-form-item>
        <el-form-item label="单图（可选）" prop="imageUrl">
          <el-upload
              :http-request="handleSingleUpload"
              :show-file-list="false"
              :before-upload="beforeUpload"
          >
            <img v-if="form.imageUrl" :src="form.imageUrl" style="width: 100px; height: 100px" />
            <el-button>上传单图</el-button>
          </el-upload>
        </el-form-item>
        <el-form-item label="多图（可批量）" prop="imageUrls">
          <el-upload
              :http-request="handleMultiUpload"
              list-type="picture-card"
              :on-remove="handleMultiRemove"
              :file-list="multiFileList"
              multiple
          >
            <el-icon><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        <el-form-item label="描述" prop="content">
          <el-input type="textarea" v-model="form.content" rows="5" />
        </el-form-item>
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number v-model="form.sortOrder" :min="0" />
        </el-form-item>
        <el-form-item
            v-if="props.dataSource === 'customerCases'"
            label="类型 URL"
            prop="typeUrl"
        >
          <div class="type-url-list">
            <div
                v-for="(url, index) in form.typeUrl"
                :key="index"
                class="type-url-item"
            >
              <div class="type-url-item-content">
                <el-input
                    v-model="form.typeUrl[index]"
                    placeholder="请输入类型 URL"
                    size="default"
                    class="type-url-value"
                />
                <div class="type-url-actions">
                  <el-button
                      type="primary"
                      link
                      title="上移"
                      aria-label="上移类型 URL"
                      :disabled="index === 0"
                      @click="moveTypeUrl(index, 'up')"
                  >
                    <el-icon><Top /></el-icon>
                  </el-button>
                  <el-button
                      type="primary"
                      link
                      title="下移"
                      aria-label="下移类型 URL"
                      :disabled="index === form.typeUrl.length - 1"
                      @click="moveTypeUrl(index, 'down')"
                  >
                    <el-icon><Bottom /></el-icon>
                  </el-button>
                  <el-button
                      type="danger"
                      link
                      title="删除"
                      aria-label="删除类型 URL"
                      @click="removeTypeUrl(index)"
                  >
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </div>
              </div>
            </div>
            <el-button type="primary" link class="add-type-url-button" @click="addTypeUrl">
              <el-icon><Plus /></el-icon>
              添加类型 URL
            </el-button>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Bottom, Delete, Plus, Top } from '@element-plus/icons-vue'
import { listByType, addContent, editContent, deleteContent } from '@/api/content'
import {
  addCustomerCase,
  deleteCustomerCase,
  getCustomerCaseList,
  updateCustomerCase,
  type CustomerCasePayload
} from '@/api/customerCase'
import { uploadAboutImage } from '@/api/upload'
import type { UploadFile } from 'element-plus'

const props = withDefaults(defineProps<{
  siteId: number
  type: string
  title: string
  dataSource?: 'content' | 'customerCases'
}>(), {
  dataSource: 'content'
})
const isBackgroundManagement = computed(() => (
  props.dataSource === 'content' && props.type === 'factory_appearance'
))
const list = ref<any[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('')
const form = ref({
  id: null,
  title: '',
  typeName: '',
  type: '',
  typeUrl: [] as string[],
  imageUrl: '',
  imageUrls: [] as string[],
  content: '',
  sortOrder: 0
})
const multiFileList = ref<UploadFile[]>([])
const isEdit = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const parseImageUrls = (imageUrls: unknown): string[] => {
  if (Array.isArray(imageUrls)) return imageUrls.filter((url): url is string => typeof url === 'string')
  if (typeof imageUrls !== 'string' || !imageUrls) return []

  try {
    const parsed = JSON.parse(imageUrls)
    return Array.isArray(parsed) ? parsed.filter((url): url is string => typeof url === 'string') : []
  } catch {
    return []
  }
}

const parseTypeUrls = (typeUrl: unknown): string[] => {
  if (Array.isArray(typeUrl)) {
    return typeUrl
      .filter((url): url is string => typeof url === 'string' && Boolean(url.trim()))
      .map(url => url.trim())
  }
  if (typeof typeUrl !== 'string' || !typeUrl.trim()) return []

  try {
    const parsed = JSON.parse(typeUrl)
    return Array.isArray(parsed)
      ? parsed
          .filter((url): url is string => typeof url === 'string' && Boolean(url.trim()))
          .map(url => url.trim())
      : [typeUrl.trim()]
  } catch {
    return [typeUrl.trim()]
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

const sortBySortOrder = (items: any[]) => [...items].sort((a, b) => {
  const orderA = Number(a.sortOrder ?? Number.MAX_SAFE_INTEGER)
  const orderB = Number(b.sortOrder ?? Number.MAX_SAFE_INTEGER)
  return orderA - orderB
})

const fetchList = async () => {
  if (!props.siteId) return
  const res = props.dataSource === 'customerCases'
    ? await getCustomerCaseList(props.siteId, currentPage.value, pageSize.value)
    : await listByType(props.siteId, props.type)
  const normalizedList = getListData(res).map((item: any) => ({
    ...item,
    imageUrls: parseImageUrls(item.imageUrls),
    typeUrl: parseTypeUrls(item.typeUrl)
  }))
  list.value = props.dataSource === 'customerCases'
    ? sortBySortOrder(normalizedList)
    : normalizedList
  if (props.dataSource === 'customerCases') {
    const data = res?.data
    total.value = Number(data?.total ?? data?.totalElements ?? list.value.length)
    pageSize.value = Number(data?.size ?? data?.pageSize ?? 10)
  }
}

const handlePageChange = (pageNum: number) => {
  currentPage.value = pageNum
  fetchList()
}

const handlePageSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  fetchList()
}

const beforeUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isLt10M = file.size / 1024 / 1024 < 10
  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt10M) {
    ElMessage.error('图片大小不能超过 10MB!')
    return false
  }
  return true
}

// 根据 type 映射子文件夹名称
const getSubFolder = () => {
  switch (props.type) {
    case 'qualification':
      return 'qualification'
    case 'factory_appearance':
      return 'factory'
    default:
      return 'other'
  }
}

// 单图上传
const handleSingleUpload = async (options: any) => {
  try {
    const url = await uploadAboutImage(options.file, getSubFolder())
    form.value.imageUrl = url
    ElMessage.success('上传成功')
  } catch (error) {
    ElMessage.error('上传失败')
  }
}

// 多图上传（逐个上传，也可改用批量）
const handleMultiUpload = async (options: any) => {
  try {
    const url = await uploadAboutImage(options.file, getSubFolder())
    form.value.imageUrls.push(url)
    multiFileList.value.push({
      uid: Date.now(),
      name: options.file.name,
      url: url,
      status: 'success'
    })
    ElMessage.success('上传成功')
  } catch (error) {
    ElMessage.error('上传失败')
  }
}

const handleMultiRemove = (file: UploadFile) => {
  const idx = form.value.imageUrls.findIndex(url => url === file.url)
  if (idx !== -1) form.value.imageUrls.splice(idx, 1)
}

const addTypeUrl = () => {
  form.value.typeUrl.push('')
}

const removeTypeUrl = (index: number) => {
  form.value.typeUrl.splice(index, 1)
}

const moveTypeUrl = (index: number, direction: 'up' | 'down') => {
  const targetIndex = direction === 'up' ? index - 1 : index + 1
  if (targetIndex < 0 || targetIndex >= form.value.typeUrl.length) return

  const [url] = form.value.typeUrl.splice(index, 1)
  form.value.typeUrl.splice(targetIndex, 0, url)
}

const handleAdd = () => {
  isEdit.value = false
  form.value = {
    id: null,
    title: '',
    typeName: '',
    type: '',
    typeUrl: [],
    imageUrl: '',
    imageUrls: [],
    content: '',
    sortOrder: 0
  }
  multiFileList.value = []
  dialogTitle.value = `新增${props.title}`
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  isEdit.value = true
  form.value = {
    id: row.id,
    title: row.title,
    typeName: row.typeName || '',
    type: row.type || '',
    typeUrl: parseTypeUrls(row.typeUrl),
    imageUrl: row.imageUrl || '',
    imageUrls: row.imageUrls || [],
    content: row.content,
    sortOrder: row.sortOrder
  }
  multiFileList.value = (form.value.imageUrls || []).map((url, idx) => ({
    uid: idx,
    name: url.split('/').pop() || 'image',
    url: url,
    status: 'success'
  }))
  dialogTitle.value = `编辑${props.title}`
  dialogVisible.value = true
}

const handleDelete = (id: number) => {
  ElMessageBox.confirm('确认删除？', '提示', { type: 'warning' }).then(async () => {
    if (props.dataSource === 'customerCases') {
      await deleteCustomerCase(id)
      if (list.value.length === 1 && currentPage.value > 1) {
        currentPage.value -= 1
      }
    } else {
      await deleteContent(id)
    }
    ElMessage.success('删除成功')
    fetchList()
  })
}

const toCustomerCasePayload = (
  values: typeof form.value,
  includeId = false
): CustomerCasePayload => ({
  ...(includeId ? { id: values.id } : {}),
  siteId: props.siteId,
  type: values.type,
  typeUrl: JSON.stringify(parseTypeUrls(values.typeUrl)),
  title: values.title,
  content: values.content,
  imageUrl: values.imageUrl,
  imageUrls: JSON.stringify(values.imageUrls),
  sortOrder: values.sortOrder,
  status: (values as typeof values & { status?: number }).status ?? 1
})

const submitForm = async () => {
  const params = {
    siteId: props.siteId,
    type: props.type,
    title: form.value.title,
    ...(isBackgroundManagement.value ? { typeName: form.value.typeName.trim() } : {}),
    content: form.value.content,
    imageUrl: form.value.imageUrl,
    imageUrls: form.value.imageUrls,
    sortOrder: form.value.sortOrder,
    status: 1
  }
  if (isEdit.value) {
    if (props.dataSource === 'customerCases') {
      await updateCustomerCase(toCustomerCasePayload(form.value, true))
    } else {
      await editContent({ id: form.value.id, ...params })
    }
    ElMessage.success('更新成功')
  } else {
    if (props.dataSource === 'customerCases') {
      await addCustomerCase(toCustomerCasePayload(form.value))
    } else {
      await addContent(params)
    }
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
  fetchList()
}

const updateSort = async (row: any) => {
  if (props.dataSource === 'customerCases') {
    await updateCustomerCase(toCustomerCasePayload(row, true))
    list.value = sortBySortOrder(list.value)
  } else {
    await editContent({ id: row.id, sortOrder: row.sortOrder })
  }
  ElMessage.success('排序已更新')
}

watch(() => props.siteId, () => {
  currentPage.value = 1
  fetchList()
}, { immediate: true })
</script>

<style scoped>
.multi-content {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.multi-content > .el-table {
  flex: 1;
  min-height: 0;
}

.add-button {
  align-self: flex-start;
  flex: 0 0 auto;
  margin-bottom: 16px;
}

.sort-order-input {
  width: 112px;
}

.multi-content-pagination {
  flex: 0 0 auto;
  justify-content: flex-end;
  margin-top: 16px;
}

.type-url-list {
  width: 100%;
}

.type-url-item-content {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.type-url-value {
  flex: 2;
  min-width: 200px;
}

.type-url-actions {
  display: flex;
  flex-shrink: 0;
  gap: 4px;
}

.type-url-actions :deep(.el-button) {
  margin-left: 0;
}

.add-type-url-button {
  margin-top: 4px;
}

:deep(.el-table .el-scrollbar__bar) {
  display: none;
}

.el-upload--picture-card {
  width: 100px;
  height: 100px;
}
</style>
