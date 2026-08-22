<!-- 客户案例使用独立接口，并复用通用内容管理页面布局。 -->
<template>
  <MultiContentPage
    title="客户案例"
    content-type="factory_appearance"
    data-source="customerCases"
    :site-id="1"
  />
</template>

<script setup lang="ts">
import MultiContentPage from '@/components/MultiContentPage.vue'
</script>
