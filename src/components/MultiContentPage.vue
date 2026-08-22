<!--
  通用的独立内容管理页面外壳。
  公司荣誉、背景管理和客户案例共享相同的列表、上传、编辑、删除和排序布局。
  dataSource 用于让客户案例切换到独立的后端接口。
-->
<template>
  <div class="multi-content-page viewport-page">
    <el-card shadow="never" class="content-card">
      <template #header>
        <div class="page-header">
          <span>{{ title }}</span>
        </div>
      </template>

      <MultiContent
          v-if="effectiveSiteId"
          :site-id="effectiveSiteId"
          :type="contentType"
          :title="title"
          :data-source="dataSource"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MultiContent from '@/components/MultiContent.vue'
import { useSiteStore } from '@/store/modules/site'

const props = defineProps<{
  title: string
  contentType: string
  dataSource?: 'content' | 'customerCases'
  siteId?: number
}>()

const siteStore = useSiteStore()
const effectiveSiteId = computed(() => props.siteId ?? siteStore.currentSiteId)
</script>

<style scoped>
.multi-content-page {
  min-height: 100%;
  background-color: #f5f7fa;
}

.content-card {
  border-radius: 8px;
}

.page-header {
  color: #303133;
  font-size: 18px;
  font-weight: 600;
}
</style>
