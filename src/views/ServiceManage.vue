<!--
  服务支持管理页面。
  管理服务条目的标题、说明、图片、排序和启用状态，并支持预览。
  每次新增或编辑成功后重新获取列表，避免保留过期的本地数据。
-->
<template>
  <div class="service-manage">
    <el-card>
      <template #header>
        <div class="card-header">
          <el-button type="primary" @click="handleAdd">新增服务</el-button>
        </div>
      </template>

      <el-table :data="list" border stripe v-loading="loading">
<!--        <el-table-column prop="sortOrder" label="排序" width="100">-->
<!--          <template #default="{ row }">-->
<!--            <el-input-number-->
<!--                v-model="row.sortOrder"-->
<!--                size="small"-->
<!--                :min="0"-->
<!--                @change="updateSort(row)"-->
<!--            />-->
<!--          </template>-->
<!--        </el-table-column>-->
        <el-table-column prop="title" label="标题" width="200"/>
        <el-table-column prop="description" label="描述" show-overflow-tooltip/>
        <el-table-column label="图片" width="100">
          <template #default="{ row }">
            <el-image
                v-if="row.imageUrl"
                :src="row.imageUrl"
                style="width: 50px; height: 50px; object-fit: cover;"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row.id)">删除</el-button>
            <el-button link type="info" @click="handlePreview(row)">预览</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
        v-model="dialogVisible"
        :title="dialogTitle"
        width="620px"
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
              placeholder="请输入标题（建议20字以内）"
              maxlength="50"
              show-word-limit
              clearable
          />
        </el-form-item>

        <!-- 描述 -->
        <el-form-item label="描述" prop="description">
          <el-input
              type="textarea"
              v-model="form.description"
              rows="4"
              placeholder="请输入描述内容"
              maxlength="200"
              show-word-limit
          />
        </el-form-item>

        <!-- 图片上传 -->
        <el-form-item label="图片" prop="imageUrl">
          <div style="display:flex; flex-direction:column; gap:10px;">
            <div>
              <el-upload
                  :http-request="handleUpload"
                  :show-file-list="false"
                  :before-upload="beforeUpload"
                  accept="image/*"
              >
                <el-button type="primary" plain size="small">
                  <i class="el-icon-upload2" style="margin-right:4px;"></i>上传图片
                </el-button>
              </el-upload>
              <span style="font-size:12px; color:#909399; margin-left:12px;">
            支持 JPG/PNG，建议尺寸 800×600
          </span>
            </div>
            <div
                v-if="form.imageUrl"
                style="border:1px solid #dcdfe6; border-radius:8px; padding:12px; background:#fafafa; display:flex; align-items:center; gap:16px;"
            >
              <img
                  :src="form.imageUrl"
                  style="max-width:120px; max-height:80px; object-fit:cover; border-radius:4px;"
                  alt="预览"
              />
              <el-button size="small" type="danger" plain @click="form.imageUrl = ''">
                清除
              </el-button>
            </div>
          </div>
        </el-form-item>

        <!-- 排序 -->
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number
              v-model="form.sortOrder"
              :min="0"
              controls-position="right"
              style="width:140px;"
          />
          <span style="font-size:12px; color:#909399; margin-left:12px;">
        数值越小越靠前
      </span>
        </el-form-item>

        <!-- 状态 -->
        <el-form-item label="状态" prop="status">
          <div style="display:flex; align-items:center; gap:12px;">
            <el-switch
                v-model="form.status"
                :active-value="1"
                :inactive-value="0"
            />
            <span style="font-size:13px; color:#606266;">
          {{ form.status === 1 ? '已启用' : '已禁用' }}
        </span>
          </div>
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

    <!-- 预览弹窗 -->
    <el-dialog
        v-model="previewVisible"
        title="服务预览"
        width="600px"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
    >
      <div class="preview-content">
        <img :src="previewData.imageUrl" class="preview-img"/>
        <h3>{{ previewData.title }}</h3>
        <p>{{ previewData.description }}</p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {computed, ref, watch} from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import {useSiteStore} from '@/store/modules/site'
import {
  getServicesList,
  addService,
  updateService,
  deleteService,
  type Service
} from '@/api/service'
import {uploadMainImage} from '@/api/upload'

const siteStore = useSiteStore()
const currentSiteId = computed(() => siteStore.currentSiteId)
const list = ref<Service[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref()
const previewVisible = ref(false)
const previewData = ref<Service>({} as Service)

const form = ref<Service>({
  title: '',
  description: '',
  imageUrl: '',
  sortOrder: 0,
  status: 1
})

const rules = {
  title: [{required: true, message: '请输入标题', trigger: 'blur'}],
  description: [{required: true, message: '请输入描述', trigger: 'blur'}],
  imageUrl: [{required: true, message: '请上传图片', trigger: 'change'}]
}

// 获取服务列表
const fetchList = async () => {
  if (!currentSiteId.value) return
  loading.value = true
  try {
    const res = await getServicesList(currentSiteId.value)
    list.value = (res.data || []) as Service[]
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  isEdit.value = false
  form.value = {title: '', description: '', imageUrl: '', sortOrder: list.value.length, status: 1}
  dialogTitle.value = '新增服务'
  dialogVisible.value = true
}

const handleEdit = (row: Service) => {
  isEdit.value = true
  form.value = {...row}
  dialogTitle.value = '编辑服务'
  dialogVisible.value = true
}

const handleDelete = async (id: number) => {
  await ElMessageBox.confirm('确认删除？', '提示', {type: 'warning'})
  await deleteService(id)
  ElMessage.success('删除成功')
  fetchList()
}

const handlePreview = (row: Service) => {
  previewData.value = row
  previewVisible.value = true
}

const updateSort = async (row: Service) => {
  await updateService({id: row.id, sortOrder: row.sortOrder, siteId: currentSiteId.value})
  ElMessage.success('排序已更新')
}

const beforeUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  if (!isImage) ElMessage.error('只能上传图片')
  return isImage
}

const handleUpload = async (options: any) => {
  try {
    const url = await uploadMainImage(options.file)
    form.value.imageUrl = url
    ElMessage.success('上传成功')
  } catch {
    ElMessage.error('上传失败')
  }
}

const resetForm = () => {
  formRef.value?.resetFields()
  form.value = {title: '', description: '', imageUrl: '', sortOrder: 0, status: 1}
}

const submitForm = async () => {
  await formRef.value?.validate()
  submitting.value = true
  try {
    if (isEdit.value) {
      await updateService({...form.value, siteId: currentSiteId.value})
      ElMessage.success('更新成功')
    } else {
      await addService({...form.value, siteId: currentSiteId.value})
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchList()
  } finally {
    submitting.value = false
  }
}

siteStore.fetchSites()
watch(currentSiteId, fetchList, {immediate: true})
</script>

<style scoped>
.service-manage {
}

.card-header {
  display: flex;
  justify-content: flex-end;
  align-items: center;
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
  text-align: center;
}

.preview-img {
  max-width: 100%;
  max-height: 300px;
  object-fit: contain;
}
</style>
