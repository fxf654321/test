<!--
  系统设置页面。
  展示后台级别的通用设置入口，与具体站点内容配置分开。
  涉及全局行为的配置应在此维护，站点专属字段应放到站点配置页面。
-->
<template>
  <div class="system-container">
    <el-card>
      <template #header>
        <span>系统设置</span>
      </template>

      <el-tabs v-model="activeTab">
        <el-tab-pane label="基本设置" name="basic">
          <el-form :model="basicForm" label-width="120px">
            <el-form-item label="系统名称">
              <el-input v-model="basicForm.systemName"></el-input>
            </el-form-item>
            <el-form-item label="系统版本">
              <el-input v-model="basicForm.systemVersion" disabled></el-input>
            </el-form-item>
            <el-form-item label="网站地址">
              <el-input v-model="basicForm.siteUrl"></el-input>
            </el-form-item>
            <el-form-item label="ICP备案号">
              <el-input v-model="basicForm.icpNumber"></el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveBasic">保存设置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="安全设置" name="security">
          <el-form :model="securityForm" label-width="120px">
            <el-form-item label="登录失败次数限制">
              <el-input-number v-model="securityForm.maxLoginAttempts" :min="3" :max="10"></el-input-number>
              <span class="tips">次</span>
            </el-form-item>
            <el-form-item label="密码过期时间">
              <el-input-number v-model="securityForm.passwordExpireDays" :min="30" :max="365"></el-input-number>
              <span class="tips">天</span>
            </el-form-item>
            <el-form-item label="会话超时时间">
              <el-input-number v-model="securityForm.sessionTimeout" :min="15" :max="480"></el-input-number>
              <span class="tips">分钟</span>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveSecurity">保存设置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

// activeTab 只控制当前显示的设置分组，不会自动保存任何内容。
const activeTab = ref('basic')

// 基础设置与安全设置分开维护，避免一个表单的校验影响另一个表单。
const basicForm = ref({
  systemName: '管理后台系统',
  systemVersion: 'v1.0.1',
  siteUrl: 'http://139.129.194.192:50055/',
  icpNumber: '鲁ICP备12345678号'
})

const securityForm = ref({
  maxLoginAttempts: 5,
  passwordExpireDays: 90,
  sessionTimeout: 30
})

// 当前保存函数只提供交互反馈；接入系统配置接口后应改为异步提交。
const saveBasic = () => {
  ElMessage.success('保存成功')
}

const saveSecurity = () => {
  ElMessage.success('保存成功')
}
</script>

<style scoped>
.system-container {
}

.tips {
  margin-left: 10px;
  color: #909399;
}
</style>
