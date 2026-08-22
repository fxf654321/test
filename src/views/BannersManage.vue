<!--
  轮播图管理页面。
  展示当前站点的轮播列表，并处理图片上传、表单校验、预览、排序和删除。
  站点变化时会重新加载数据，避免把一个站点的轮播保存到另一个站点。
-->
<template>
  <div class="banners-manage">
    <el-card>
      <template #header>
        <div class="card-header">
          <el-button type="primary" @click="handleAdd">新增轮播</el-button>
        </div>
      </template>

      <el-table :data="bannersList" border stripe v-loading="loading">
        <el-table-column prop="title" label="标题" width="180" />
        <el-table-column label="媒体预览" width="120">
          <template #default="{ row }">
            <div class="preview-thumb">
              <el-image
                  v-if="row.imageUrl && !isVideo(row.imageUrl)"
                  :src="row.imageUrl"
                  fit="cover"
              />
              <video
                  v-else-if="isVideo(row.imageUrl)"
                  :src="row.imageUrl"
                  muted
                  class="video-thumb"
              />
              <span v-else class="no-media">无</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column width="100px" prop="linkUrl" label="链接路径" show-overflow-tooltip />
        <el-table-column prop="imageUrl" label="url地址" show-overflow-tooltip />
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
                  :disabled="!row.id || sortingBannerId !== undefined"
                  class="sort-input"
                  aria-label="轮播排序值"
                  @change="handleSortOrderChange(row, $event)"
              />
              <el-tooltip content="上移" placement="top">
                <el-button
                    link
                    type="primary"
                    :icon="ArrowUp"
                    :loading="isSorting(row, -1)"
                    :disabled="!canMoveBanner(row, -1)"
                    aria-label="上移"
                    @click="handleMoveBanner(row, -1)"
                />
              </el-tooltip>
              <el-tooltip content="下移" placement="top">
                <el-button
                    link
                    type="primary"
                    :icon="ArrowDown"
                    :loading="isSorting(row, 1)"
                    :disabled="!canMoveBanner(row, 1)"
                    aria-label="下移"
                    @click="handleMoveBanner(row, 1)"
                />
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-switch
                :model-value="isBannerActive(row) ? 1 : 0"
                :active-value="1"
                :inactive-value="0"
                :loading="statusUpdatingIds.includes(row.id)"
                :disabled="!row.id || statusUpdatingIds.includes(row.id)"
                inline-prompt
                active-text="上架"
                inactive-text="下架"
                @change="handleStatusChange(row, $event)"
            />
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
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <!-- 新增/编辑弹窗（排版优化版 · 无额外 CSS） -->
    <el-dialog
        v-model="dialogVisible"
        :title="dialogTitle"
        width="620px"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
        destroy-on-close
        @closed="resetForm"
    >
      <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-width="100px"
          label-position="right"
      >
        <!-- 标题 -->
        <el-form-item label="标题" prop="title">
          <el-input
              v-model="form.title"
              placeholder="请输入轮播标题（100字以内）"
              maxlength="100"
              show-word-limit
              clearable
          />
        </el-form-item>

        <!-- 媒体文件 -->
        <el-form-item label="媒体文件" prop="imageUrl">
          <div style="display:flex; flex-direction:column; gap:12px;">
            <div>
              <el-upload
                  :http-request="handleUpload"
                  :show-file-list="false"
                  :before-upload="beforeUpload"
                  accept="image/*,video/*"
              >
                <el-button type="primary" plain size="default">
                  <i class="el-icon-upload2" style="margin-right:6px;"></i>
                  上传图片或视频
                </el-button>
              </el-upload>
              <span style="font-size:12px; color:#909399; margin-left:12px;">
            支持 JPG/PNG/MP4，建议 1920×1080
          </span>
            </div>

            <!-- 预览区域（无自定义样式，仅用内联） -->
            <div v-if="form.imageUrl" style="border:1px solid #dcdfe6; border-radius:8px; padding:12px; background:#fafafa;">
              <div style="display:flex; justify-content:center; align-items:center; min-height:120px; max-height:280px;">
                <img
                    v-if="!isVideo(form.imageUrl)"
                    :src="form.imageUrl"
                    style="max-width:100%; max-height:260px; object-fit:contain; border-radius:4px;"
                    alt="预览图"
                />
                <video
                    v-else
                    :src="form.imageUrl"
                    controls
                    style="max-width:100%; max-height:260px; border-radius:4px;"
                />
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px; padding-top:8px; border-top:1px solid #ebeef5;">
                <el-button size="small" type="danger" plain @click="form.imageUrl = ''">
                  <i class="el-icon-delete"></i> 清除
                </el-button>
                <span style="font-size:12px; color:#909399;">
              {{ isVideo(form.imageUrl) ? '视频文件' : '图片文件' }}
            </span>
              </div>
            </div>
          </div>
        </el-form-item>

        <!-- 链接地址 -->
        <el-form-item label="链接地址" prop="linkUrl">
          <el-input
              v-model="form.linkUrl"
              placeholder="例如 /products 或 https://example.com"
              clearable
          />
          <div style="font-size:12px; color:#909399; margin-top:4px;">
            支持内部路径或外部URL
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
          <span style="font-size:12px; color:#909399; margin-left:12px;">数值越小越靠前</span>
        </el-form-item>

        <!-- 上架状态 -->
        <el-form-item label="上架状态" prop="status">
          <el-switch
              v-model="form.status"
              :active-value="1"
              :inactive-value="0"
              inline-prompt
              active-text="上架"
              inactive-text="下架"
          />
          <span style="font-size:12px; color:#909399; margin-left:12px;">
            下架后该轮播将不在前端展示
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

    <!-- 预览弹窗 -->
    <el-dialog
        v-model="previewVisible"
        title="轮播预览"
        width="800px"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
    >
      <div class="preview-container">
        <div v-if="previewData.imageUrl && !isVideo(previewData.imageUrl)">
          <img :src="previewData.imageUrl" class="preview-full-img" />
        </div>
        <video
            v-else-if="previewData.imageUrl && isVideo(previewData.imageUrl)"
            :src="previewData.imageUrl"
            controls
            class="preview-full-video"
        />
        <div class="preview-info">
          <p><strong>标题：</strong>{{ previewData.title }}</p>
          <p><strong>链接：</strong>{{ previewData.linkUrl || '无' }}</p>
          <p><strong>排序：</strong>{{ previewData.sortOrder }}</p>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowDown, ArrowUp } from '@element-plus/icons-vue'
import { useSiteStore } from '@/store/modules/site'
import {
  getBannersList,
  addBanner,
  updateBanner,
  deleteBanner,
  type Banner,
} from '@/api/banner'
import { uploadMainImage } from '@/api/upload'

const siteStore = useSiteStore()
const currentSiteId = computed(() => siteStore.currentSiteId)
const bannersList = ref<Banner[]>([])
const loading = ref(false)
const statusUpdatingIds = ref<number[]>([])
const sortingBannerId = ref<number>()
const sortingDirection = ref<-1 | 1>()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref()

const previewVisible = ref(false)
const previewData = ref<Banner>({ title: '', imageUrl: '', linkUrl: '', sortOrder: 0 })

const form = ref<Banner>({
  title: '',
  imageUrl: '',
  linkUrl: '',
  sortOrder: 0,
  status: 1,
})

const rules = {
  title: [
    { required: true, message: '请输入标题', trigger: 'blur' },
    { max: 100, message: '标题不能超过100字', trigger: 'blur' },
  ],
  imageUrl: [{ required: true, message: '请上传媒体文件', trigger: 'change' }],
}

const isVideo = (url: string) => /\.(mp4|webm|ogg|mov)$/i.test(url)
const isBannerActive = (banner: Banner) => banner.status !== 0
const getBannerIndex = (row: Banner) => bannersList.value.findIndex(banner => banner.id === row.id)
const canMoveBanner = (row: Banner, direction: -1 | 1) => {
  if (!row.id || sortingBannerId.value !== undefined) return false
  const targetIndex = getBannerIndex(row) + direction
  return targetIndex >= 0 && targetIndex < bannersList.value.length
}
const isSorting = (row: Banner, direction: -1 | 1) => (
  sortingBannerId.value === row.id && sortingDirection.value === direction
)

const beforeUpload = (file: File) => {
  const isValidType = file.type.startsWith('image/') || file.type.startsWith('video/')
  if (!isValidType) {
    ElMessage.error('只能上传图片或视频文件')
    return false
  }
  const isLt10M = file.size / 1024 / 1024 < 10
  if (!isLt10M) {
    ElMessage.error('文件大小不能超过 10MB')
    return false
  }
  return true
}

const handleUpload = async (options: any) => {
  try {
    const url = await uploadMainImage(options.file)
    form.value.imageUrl = url
    ElMessage.success('上传成功')
  } catch (error) {
    console.error('上传失败:', error)
    ElMessage.error('上传失败，请稍后重试')
  }
}

const fetchBanners = async () => {
  if (!currentSiteId.value) return
  loading.value = true
  try {
    const res = await getBannersList(currentSiteId.value)
    bannersList.value = (res.data?.records || res.data || []) as Banner[]
  } catch (error) {
    console.error('获取轮播列表失败:', error)
    ElMessage.error('加载轮播列表失败')
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  isEdit.value = false
  form.value = {
    title: '',
    imageUrl: '',
    linkUrl: '',
    sortOrder: bannersList.value.length,
    status: 1,
  }
  dialogTitle.value = '新增轮播'
  dialogVisible.value = true
}

const handleEdit = (row: Banner) => {
  isEdit.value = true
  form.value = {
    ...row,
    status: isBannerActive(row) ? 1 : 0,
  }
  dialogTitle.value = '编辑轮播'
  dialogVisible.value = true
}

const handleDelete = async (id?: number) => {
  if (!id) {
    ElMessage.error('轮播ID不存在，无法删除')
    return
  }

  try {
    await ElMessageBox.confirm('确认删除该轮播吗？', '提示', { type: 'warning' })
    const response = await deleteBanner(id)
    if (response.code !== 200) {
      throw new Error(response.message || '删除失败')
    }

    ElMessage.success('删除成功')
    await fetchBanners()
  } catch (error) {
    if (error === 'cancel' || error === 'close') return
    console.error('删除轮播失败:', error)
    ElMessage.error(error instanceof Error ? error.message : '删除失败，请稍后重试')
  }
}

const handlePreview = (row: Banner) => {
  previewData.value = { ...row }
  previewVisible.value = true
}

const handleStatusChange = async (row: Banner, value: string | number | boolean) => {
  if (!row.id || statusUpdatingIds.value.includes(row.id)) return

  const nextStatus = Number(value) === 1 ? 1 : 0
  statusUpdatingIds.value.push(row.id)
  try {
    const response = await updateBanner({
      ...row,
      siteId: currentSiteId.value ?? row.siteId,
      status: nextStatus,
    })
    if (response.code !== 200) {
      throw new Error(response.message || '状态更新失败')
    }

    row.status = nextStatus
    ElMessage.success(nextStatus === 1 ? '轮播已上架' : '轮播已下架')
  } catch (error) {
    console.error('更新轮播状态失败:', error)
    ElMessage.error(error instanceof Error ? error.message : '状态更新失败，请稍后重试')
  } finally {
    statusUpdatingIds.value = statusUpdatingIds.value.filter(id => id !== row.id)
  }
}

const handleSortOrderChange = async (row: Banner, value?: number) => {
  if (!row.id || typeof value !== 'number' || sortingBannerId.value !== undefined) return

  const nextSortOrder = Math.min(Math.max(Math.round(value), 0), 999)
  if (nextSortOrder === Number(row.sortOrder ?? 0)) return

  sortingBannerId.value = row.id
  sortingDirection.value = undefined
  try {
    const response = await updateBanner({
      ...row,
      siteId: currentSiteId.value ?? row.siteId,
      sortOrder: nextSortOrder,
    })
    if (response.code !== 200) {
      throw new Error(response.message || '排序保存失败')
    }

    ElMessage.success('排序已更新')
  } catch (error) {
    console.error('保存轮播排序失败:', error)
    ElMessage.error(error instanceof Error ? error.message : '排序保存失败，请稍后重试')
  } finally {
    await fetchBanners()
    sortingBannerId.value = undefined
    sortingDirection.value = undefined
  }
}

const handleMoveBanner = async (row: Banner, direction: -1 | 1) => {
  if (!row.id || !canMoveBanner(row, direction)) return

  const currentIndex = getBannerIndex(row)
  const targetIndex = currentIndex + direction
  const reorderedBanners = [...bannersList.value]
  const [currentBanner] = reorderedBanners.splice(currentIndex, 1)
  reorderedBanners.splice(targetIndex, 0, currentBanner)
  const normalizedBanners = reorderedBanners.map((banner, index) => ({
    ...banner,
    sortOrder: index,
  }))

  sortingBannerId.value = row.id
  sortingDirection.value = direction
  bannersList.value = normalizedBanners
  try {
    const responses = await Promise.all(normalizedBanners.map(banner => updateBanner({
      ...banner,
      siteId: currentSiteId.value ?? banner.siteId,
    })))
    const failedResponse = responses.find(response => response.code !== 200)
    if (failedResponse) {
      throw new Error(failedResponse.message || '排序保存失败')
    }

    ElMessage.success(direction === -1 ? '轮播已上移' : '轮播已下移')
  } catch (error) {
    console.error('移动轮播失败:', error)
    ElMessage.error(error instanceof Error ? error.message : '排序保存失败，请稍后重试')
  } finally {
    await fetchBanners()
    sortingBannerId.value = undefined
    sortingDirection.value = undefined
  }
}

const resetForm = () => {
  formRef.value?.resetFields()
  form.value = { title: '', imageUrl: '', linkUrl: '', sortOrder: 0, status: 1 }
}

const submitForm = async () => {
  await formRef.value?.validate()
  submitting.value = true
  try {
    if (isEdit.value) {
      await updateBanner({
        ...form.value,
        siteId: currentSiteId.value!,
      })
      ElMessage.success('更新成功')
    } else {
      await addBanner({
        ...form.value,
        siteId: currentSiteId.value!,
      })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchBanners()
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('操作失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

siteStore.fetchSites()
watch(currentSiteId, fetchBanners, { immediate: true })
</script>

<style scoped>
.banners-manage {
}
.card-header {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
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
.no-media {
  color: #999;
  font-size: 12px;
}
.media-preview {
  margin-top: 12px;
  display: inline-block;
  text-align: center;
}
.preview-img {
  width: 120px;
  height: 120px;
  object-fit: cover;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
}
.preview-video {
  width: 240px;
  max-height: 160px;
  border-radius: 4px;
}
.preview-actions {
  margin-top: 8px;
}
.preview-container {
  text-align: center;
}
.preview-full-img {
  max-width: 100%;
  max-height: 400px;
  object-fit: contain;
}
.preview-full-video {
  width: 100%;
  max-height: 400px;
}
.preview-info {
  margin-top: 16px;
  text-align: left;
  background: #f5f7fa;
  padding: 12px;
  border-radius: 4px;
}
</style>
