<!--
  滚动展示模块管理页面。
  配置滚动方向、持续时间、展示项、图片和顺序，并支持完整预览。
  修改展示项后会重新整理排序值，保证提交数据连续且可预测。
-->
<template>
  <div class="scroll-row-manage">
    <el-card>
      <template #header>
        <div class="card-header">
          <el-button type="primary" @click="handleAdd">新增滚动模块</el-button>
        </div>
      </template>

      <el-table :data="scrollRowList" border stripe v-loading="loading">
        <el-table-column prop="direction" label="滚动方向" width="150">
          <template #default="{ row }">
            <el-tag :type="row.direction === 'left-to-right' ? 'primary' : 'success'">
              {{ row.direction === 'left-to-right' ? '从左到右' : '从右到左' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="duration" label="持续时间(秒)" width="120" />
        <el-table-column prop="itemCount" label="条目数量" width="100">
          <template #default="{ row }">{{ row.items?.length || 0 }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'warning'">{{ row.status === 1 ? '启用' : '禁用' }}</el-tag>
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
    </el-card>

    <el-dialog
        v-model="dialogVisible"
        :title="dialogTitle"
        width="820px"
        destroy-on-close
        :close-on-click-modal="false"
        :close-on-press-escape="false"
        @closed="resetForm"
    >
      <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-width="120px"
          label-position="right"
          size="default"
      >
        <!-- 滚动方向 -->
        <el-form-item label="滚动方向" prop="direction">
          <el-select
              v-model="form.direction"
              placeholder="请选择滚动方向"
              style="width: 220px;"
              clearable
          >
            <el-option value="left-to-right" label="从左到右" />
            <el-option value="right-to-left" label="从右到左" />
          </el-select>
          <span style="font-size:12px; color:#909399; margin-left:12px;">
        条目的滚动方向
      </span>
        </el-form-item>

        <!-- 持续时间 -->
        <el-form-item label="持续时间(秒)" prop="duration">
          <el-input-number
              v-model="form.duration"
              :min="1"
              :max="100"
              controls-position="right"
              style="width: 140px;"
          />
          <span style="font-size:12px; color:#909399; margin-left:12px;">
        单次滚动循环耗时
      </span>
        </el-form-item>

        <!-- 滚动条目列表 -->
        <el-form-item label="滚动条目">
          <div style="display:flex; flex-direction:column; gap:12px;">
            <!-- 每个条目 -->
            <div
                v-for="(item, index) in form.items"
                :key="index"
                style="display:flex; align-items:center; gap:10px; padding:12px; background:#fafafa; border-radius:8px; border:1px solid #ebeef5;"
            >
              <!-- 标题 -->
              <el-input
                  v-model="item.title"
                  placeholder="请输入标题"
                  style="flex:1; min-width:120px;"
                  clearable
                  maxlength="50"
                  show-word-limit
              />

              <!-- 图片上传/预览 -->
              <div style="display:flex; align-items:center; gap:8px; flex-shrink:0;">
                <div
                    v-if="item.imageUrl"
                    style="position:relative; width:56px; height:56px; border-radius:6px; overflow:hidden; border:1px solid #dcdfe6; flex-shrink:0;"
                >
                  <img
                      :src="item.imageUrl"
                      :alt="item.title || '图片'"
                      style="width:100%; height:100%; object-fit:cover;"
                  />
                  <el-button
                      type="danger"
                      size="small"
                      icon="Delete"
                      circle
                      style="position:absolute; top:2px; right:2px;"
                      @click="item.imageUrl = ''"
                  />
                </div>
                <div
                    v-else
                    @click="(e) => triggerItemImageUpload(e, index)"
                    style="width:56px; height:56px; border:2px dashed #dcdfe6; border-radius:6px; display:flex; flex-direction:column; align-items:center; justify-content:center; cursor:pointer; color:#909399; background:#fff; flex-shrink:0; transition:border-color 0.2s;"
                    @mouseenter="(e) => e.currentTarget.style.borderColor='#678FC0'"
                    @mouseleave="(e) => e.currentTarget.style.borderColor='#dcdfe6'"
                >
                  <i class="el-icon-upload" style="font-size:18px;"></i>
                  <span style="font-size:10px;">上传</span>
                </div>
                <input
                    type="file"
                    accept="image/*"
                    style="display:none;"
                    @change="(e) => handleItemImageUpload(e, index)"
                />
              </div>

              <!-- 排序 -->
              <el-input-number
                  v-model="item.sortOrder"
                  :min="1"
                  controls-position="right"
                  style="width:100px; flex-shrink:0;"
              />

              <!-- 删除按钮 -->
              <el-button
                  v-if="form.items.length > 1"
                  type="danger"
                  size="small"
                  icon="Minus"
                  circle
                  @click="removeItem(index)"
              />
            </div>

            <!-- 添加按钮 -->
            <div style="display:flex; gap:12px; align-items:center;">
              <el-button
                  type="primary"
                  size="small"
                  icon="Plus"
                  plain
                  @click="addItem"
              >
                添加条目
              </el-button>
              <span style="font-size:12px; color:#909399;">
            当前共 {{ form.items.length }} 个条目
          </span>
            </div>

            <div style="font-size:12px; color:#909399; margin-top:4px;">
              每个条目包含标题、图片（可选）和排序值，排序值越小越靠前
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
        禁用后将不在前端展示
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
import { Upload } from '@element-plus/icons-vue'
import { useSiteStore } from '@/store/modules/site'
import { uploadToOss } from '@/api/oss'
import { getScrollRowList, addScrollRow, updateScrollRow, deleteScrollRow, type ScrollRow, type ScrollRowItem } from '@/api/scrollRow'

const siteStore = useSiteStore()
const currentSiteId = computed(() => siteStore.currentSiteId)
const scrollRowList = ref<ScrollRow[]>([])
const loading = ref(false)

const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref()

const form = ref<ScrollRow>({
  direction: 'left-to-right',
  duration: 35,
  items: [{ title: '', imageUrl: '', sortOrder: 1 }],
  status: 1,
})

const rules = {
  direction: [{ required: true, message: '请选择滚动方向', trigger: 'change' }],
  duration: [{ required: true, message: '请输入持续时间', trigger: 'blur' }],
}

const fetchScrollRows = async () => {
  if (!currentSiteId.value) return
  loading.value = true
  try {
    const res = await getScrollRowList(currentSiteId.value)
    scrollRowList.value = (res.data?.records || res.data || []) as ScrollRow[]
  } catch (error) {
    console.error('获取滚动模块列表失败:', error)
    ElMessage.error('加载滚动模块列表失败')
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  isEdit.value = false
  form.value = {
    direction: 'left-to-right',
    duration: 35,
    items: [{ title: '', imageUrl: '', sortOrder: 1 }],
    status: 1,
  }
  dialogTitle.value = '新增滚动模块'
  dialogVisible.value = true
}

const handleEdit = (row: ScrollRow) => {
  isEdit.value = true
  form.value = {
    ...row,
    items: row.items ? row.items.map((item, idx) => ({ ...item, sortOrder: idx + 1 })) : [{ title: '', imageUrl: '', sortOrder: 1 }],
  }
  dialogTitle.value = '编辑滚动模块'
  dialogVisible.value = true
}

const handleDelete = async (id: number) => {
  await ElMessageBox.confirm('确认删除该滚动模块吗？', '提示', { type: 'warning' })
  await deleteScrollRow(id)
  ElMessage.success('删除成功')
  fetchScrollRows()
}

const addItem = () => {
  form.value.items.push({
    title: '',
    imageUrl: '',
    sortOrder: form.value.items.length + 1,
  })
}

const removeItem = (index: number) => {
  if (form.value.items.length > 1) {
    form.value.items.splice(index, 1)
    form.value.items.forEach((item, idx) => {
      item.sortOrder = idx + 1
    })
  }
}

const triggerItemImageUpload = (event: Event, index: number) => {
  const target = event.currentTarget as HTMLElement
  const input = target.nextElementSibling as HTMLInputElement
  input.click()
}

const handleItemImageUpload = async (event: Event, index: number) => {
  const target = event.target as HTMLInputElement
  const files = target.files
  if (!files || files.length === 0) return

  try {
    const url = await uploadToOss(files[0], 'scroll-row/images')
    form.value.items[index].imageUrl = url
    ElMessage.success('图片上传成功')
  } catch (error) {
    console.error('图片上传失败:', error)
    ElMessage.error('图片上传失败')
  } finally {
    if (target) {
      target.value = ''
    }
  }
}

const resetForm = () => {
  formRef.value?.resetFields()
  form.value = {
    direction: 'left-to-right',
    duration: 35,
    items: [{ title: '', imageUrl: '', sortOrder: 1 }],
    status: 1,
  }
}

const submitForm = async () => {
  await formRef.value?.validate()
  
  const validItems = form.value.items.filter(item => item.title && item.imageUrl)
  if (validItems.length === 0) {
    ElMessage.warning('请至少添加一个有效条目（标题和图片都不能为空）')
    return
  }

  submitting.value = true
  try {
    const submitData = {
      ...form.value,
      siteId: currentSiteId.value!,
      items: validItems,
    }

    if (isEdit.value) {
      await updateScrollRow(submitData)
      ElMessage.success('更新成功')
    } else {
      await addScrollRow(submitData)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchScrollRows()
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('操作失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

siteStore.fetchSites()
watch(currentSiteId, fetchScrollRows, { immediate: true })
</script>

<style scoped>
.scroll-row-manage {
}
.card-header {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}
.items-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.item-row {
  display: flex;
  gap: 12px;
  align-items: center;
}
.item-title {
  width: 200px;
}
.item-image-upload {
  position: relative;
}
.image-preview-small {
  position: relative;
  width: 80px;
  height: 60px;
}
.preview-mini {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
}
.upload-trigger-small {
  width: 80px;
  height: 60px;
  border: 2px dashed #d9d9d9;
  border-radius: 4px;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
}
.upload-trigger-small:hover {
  border-color: #409eff;
}
.item-sort {
  width: 80px;
}
.hidden-input {
  display: none;
}
</style>
