<!--
  SEO 配置页面。
  提供标题、关键词和描述等搜索引擎字段的编辑入口。
  页面当前以配置表单为主，真实保存逻辑应通过站点配置接口统一处理。
-->
<template>
  <div class="seo-container">
    <el-card>
      <template #header>
        <span>SEO 优化配置</span>
      </template>
      <el-form :model="seoForm" label-width="120px">
        <el-form-item label="网站标题">
          <el-input v-model="seoForm.title" placeholder="请输入网站标题"></el-input>
        </el-form-item>
        <el-form-item label="网站关键词">
          <el-input v-model="seoForm.keywords" type="textarea" :rows="3" placeholder="请输入网站关键词，用逗号分隔"></el-input>
        </el-form-item>
        <el-form-item label="网站描述">
          <el-input v-model="seoForm.description" type="textarea" :rows="5" placeholder="请输入网站描述"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSave">保存配置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { ElMessage } from 'element-plus'

const seoForm = reactive({
  title: '',
  keywords: '',
  description: ''
})

const handleSave = () => {
  // TODO: 调用保存接口
  ElMessage.success('保存成功')
}
</script>

<style scoped>
.seo-container {
}
</style>
