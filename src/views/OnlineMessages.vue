<!--
  在线留言管理页面。
  支持分页查看用户留言、按条件筛选、查看详情、回复和更新处理状态。
  回复操作成功后重新加载当前页，确保界面与后端状态一致。
-->
<template>
  <div class="online-messages-container viewport-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>在线留言管理</span>
          <el-button type="primary" @click="handleExport">导出数据</el-button>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="留言人">
          <el-input v-model="searchForm.name" placeholder="请输入留言人姓名" clearable></el-input>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="全部" value=""></el-option>
            <el-option label="未处理" :value="0"></el-option>
            <el-option label="已处理" :value="1"></el-option>
            <el-option label="已回复" :value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据表格 -->
      <el-table
        :data="tableData"
        border
        stripe
        v-loading="loading"
        height="100%"
        class="viewport-table"
      >
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="name" label="留言人" width="120"></el-table-column>
        <el-table-column prop="phone" label="联系电话" width="130"></el-table-column>
        <el-table-column prop="email" label="邮箱" width="180"></el-table-column>
        <el-table-column prop="content" label="留言内容" min-width="200" show-overflow-tooltip></el-table-column>
        <el-table-column prop="createTime" label="留言时间" width="180"></el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <el-button type="success" link @click="handleReply(row)" :disabled="row.status === 2">回复</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
          v-model:current-page="pageParams.pageNum"
          v-model:page-size="pageParams.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          class="pagination"
      />
    </el-card>

    <!-- 查看/回复对话框 -->
    <el-dialog
        v-model="dialogVisible"
        :title="dialogTitle"
        width="600px"
        :close-on-click-modal="false"
        :close-on-press-escape="false"
        @close="handleDialogClose"
    >
      <el-form :model="formData" label-width="80px">
        <el-form-item label="留言人">
          <span>{{ formData.name }}</span>
        </el-form-item>
        <el-form-item label="联系电话">
          <span>{{ formData.phone }}</span>
        </el-form-item>
        <el-form-item label="邮箱">
          <span>{{ formData.email }}</span>
        </el-form-item>
        <el-form-item label="留言内容">
          <div class="content-box">{{ formData.content }}</div>
        </el-form-item>
        <el-form-item label="回复内容" v-if="dialogType === 'reply'">
          <el-input v-model="replyContent" type="textarea" :rows="5" placeholder="请输入回复内容"></el-input>
        </el-form-item>
        <el-form-item label="回复内容" v-if="dialogType === 'view' && formData.replyContent">
          <div class="content-box reply-box">{{ formData.replyContent }}</div>
        </el-form-item>
        <el-form-item label="回复时间" v-if="dialogType === 'view' && formData.replyTime">
          <span>{{ formData.replyTime }}</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitReply" v-if="dialogType === 'reply'" :loading="submitting">提交回复</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getMessageList, replyMessage, deleteMessage, type MessageInfo, type ApiResponse, type PageResult } from '@/api/message'

// 搜索表单
const searchForm = reactive({
  name: '',
  status: '' as number | string
})

// 分页参数
const pageParams = reactive({
  pageNum: 1,
  pageSize: 20
})

const total = ref(0)
const loading = ref(false)
const submitting = ref(false)
const tableData = ref<MessageInfo[]>([])

// 对话框
const dialogVisible = ref(false)
const dialogType = ref<'view' | 'reply'>('view')
const dialogTitle = ref('')
const formData = ref<MessageInfo>({
  id: 0,
  name: '',
  phone: '',
  email: '',
  content: '',
  replyContent: '',
  status: 0,
  createTime: ''
})
const replyContent = ref('')

// 获取状态类型
const getStatusType = (status: number) => {
  const types: Record<number, string> = {
    0: 'warning',
    1: 'info',
    2: 'success'
  }
  return types[status] || 'info'
}

// 获取状态文本
const getStatusText = (status: number) => {
  const texts: Record<number, string> = {
    0: '未处理',
    1: '已处理',
    2: '已回复'
  }
  return texts[status] || '未知'
}

// 获取留言列表
const fetchMessageList = async () => {
  loading.value = true
  try {
    const params = {
      pageNum: pageParams.pageNum,
      pageSize: pageParams.pageSize,
      ...(searchForm.name && { name: searchForm.name }),
      ...(searchForm.status !== '' && { status: Number(searchForm.status) })
    }

    const response = await getMessageList(params) as ApiResponse<PageResult<MessageInfo>>
    if (response.code === 200 && response.data) {
      tableData.value = response.data.records || []
      total.value = response.data.total || 0
    } else {
      ElMessage.error(response.message || '获取留言列表失败')
    }
  } catch (error) {
    console.error('获取留言列表失败:', error)
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pageParams.pageNum = 1
  fetchMessageList()
}

// 重置搜索
const resetSearch = () => {
  searchForm.name = ''
  searchForm.status = ''
  handleSearch()
}

// 查看留言
const handleView = (row: MessageInfo) => {
  dialogType.value = 'view'
  dialogTitle.value = '查看留言'
  formData.value = { ...row }
  dialogVisible.value = true
}

// 回复留言
const handleReply = (row: MessageInfo) => {
  dialogType.value = 'reply'
  dialogTitle.value = '回复留言'
  formData.value = { ...row }
  replyContent.value = ''
  dialogVisible.value = true
}

// 提交回复
const submitReply = async () => {
  if (!replyContent.value.trim()) {
    ElMessage.warning('请输入回复内容')
    return
  }

  submitting.value = true
  try {
    const response = await replyMessage({
      id: formData.value.id,
      replyContent: replyContent.value
    }) as ApiResponse

    if (response.code === 200) {
      ElMessage.success('回复成功')
      dialogVisible.value = false
      fetchMessageList()
    } else {
      ElMessage.error(response.message || '回复失败')
    }
  } catch (error) {
    console.error('回复失败:', error)
    ElMessage.error('回复失败')
  } finally {
    submitting.value = false
  }
}

// 删除留言
const handleDelete = async (row: MessageInfo) => {
  try {
    await ElMessageBox.confirm('确定要删除该留言吗？删除后不可恢复！', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const response = await deleteMessage(row.id) as ApiResponse

    if (response.code === 200) {
      ElMessage.success('删除成功')
      fetchMessageList()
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

// 导出数据
const handleExport = async () => {
  try {
    // TODO: 实现导出功能
    ElMessage.info('导出功能开发中')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  }
}

// 关闭对话框时重置
const handleDialogClose = () => {
  replyContent.value = ''
}

// 分页
const handleSizeChange = (val: number) => {
  pageParams.pageSize = val
  fetchMessageList()
}

const handleCurrentChange = (val: number) => {
  pageParams.pageNum = val
  fetchMessageList()
}

onMounted(() => {
  fetchMessageList()
})
</script>

<style scoped>
.online-messages-container {
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.content-box {
  background-color: #f5f7fa;
  padding: 10px;
  border-radius: 4px;
  line-height: 1.5;
}

.reply-box {
  background-color: #e8f4e8;
  color: #67c23a;
}
</style>
