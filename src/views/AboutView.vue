<!--
  关于我们管理页面。
  公司荣誉和背景管理已拆为独立侧边栏页面，此处只维护公司简介。
-->
<template>
  <div class="about-container">
    <el-card shadow="never" class="about-card">
      <template #header>
        <div class="page-header">关于我们</div>
      </template>

      <CompanyProfile v-if="currentSiteId" :site-id="currentSiteId" />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import CompanyProfile from '@/components/CompanyProfile.vue'
import { useSiteStore } from '@/store/modules/site'

const siteStore = useSiteStore()
const currentSiteId = computed(() => siteStore.currentSiteId)
</script>

<style scoped>
.about-container {
  min-height: 100%;
  background-color: #f5f7fa;
}

.about-card {
  border-radius: 8px;
}

.page-header {
  color: #303133;
  font-size: 18px;
  font-weight: 600;
}
</style>
