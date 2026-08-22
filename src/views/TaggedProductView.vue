<!--
  标签产品管理页面。
  从网站端产品列表中筛出带标签的产品，并支持搜索、发布状态和展示顺序调整。
  调整顺序时先更新界面再批量保存；请求失败会恢复操作前的顺序。
-->
<template>
  <div class="tagged-product-container viewport-page">
    <el-card shadow="hover" class="search-card">
      <el-form :model="searchForm" inline class="search-form">
        <el-form-item label="产品名称">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入产品名称"
            clearable
            @keyup.enter="handleSearch"
            @clear="handleSearch"
          />
        </el-form-item>
        <el-form-item label="发布状态">
          <el-select
            v-model="searchForm.isPublish"
            placeholder="全部状态"
            clearable
            @change="handleSearch"
          >
            <el-option label="已发布" :value="true" />
            <el-option label="未发布" :value="false" />
          </el-select>
        </el-form-item>
        <el-form-item label="标签">
          <el-select
            v-model="searchForm.tag"
            placeholder="全部标签"
            clearable
            filterable
            @change="handleSearch"
          >
            <el-option
              v-for="tag in tagOptions"
              :key="tag"
              :label="tag"
              :value="tag"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><RefreshLeft /></el-icon>
            重置
          </el-button>
          <el-button :loading="loading" @click="fetchProducts">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <el-table
        :data="tableData"
        v-loading="loading"
        row-key="id"
        stripe
        height="100%"
        class="viewport-table"
      >
        <el-table-column label="主图" width="88" align="center">
          <template #default="{ row }">
            <el-image
              v-if="row.mainImage"
              :src="row.mainImage"
              :preview-src-list="[row.mainImage]"
              preview-teleported
              fit="cover"
              class="product-image"
            >
              <template #error>
                <div class="image-placeholder"><el-icon><Picture /></el-icon></div>
              </template>
            </el-image>
            <div v-else class="image-placeholder"><el-icon><Picture /></el-icon></div>
          </template>
        </el-table-column>
        <el-table-column label="产品名称" min-width="180" show-overflow-tooltip>
          <template #default="{ row }">
            <div class="product-name">{{ row.name || '-' }}</div>
            <div v-if="row.productKey" class="product-key">{{ row.productKey }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="tags" label="标签" min-width="130" show-overflow-tooltip>
          <template #default="{ row }">{{ row.tags || '-' }}</template>
        </el-table-column>
        <el-table-column prop="summary" label="摘要" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">{{ row.summary || '-' }}</template>
        </el-table-column>
        <el-table-column label="发布状态" width="130" align="center">
          <template #default="{ row }">
            <el-select
              v-model="row.isPublish"
              :loading="savingPublishIds.includes(row.id)"
              :disabled="!row.id || savingPublishIds.includes(row.id)"
              class="publish-select"
              @change="handlePublishStatusChange(row)"
            >
              <el-option label="已发布" :value="true" />
              <el-option label="未发布" :value="false" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="排序" width="210" align="center" fixed="right">
          <template #default="{ row }">
            <div class="sort-actions">
              <el-input-number
                :model-value="getProductPosition(row)"
                :min="1"
                :max="filteredProducts.length"
                :step="1"
                :precision="0"
                :controls="false"
                :disabled="!row.id || movingProductId !== undefined"
                class="sort-input"
                aria-label="排序位置"
                @change="handlePositionChange(row, $event)"
              />
              <el-tooltip content="上移" placement="top">
                <el-button
                  link
                  type="primary"
                  :icon="ArrowUp"
                  :loading="isMoving(row, -1)"
                  :disabled="!canMoveProduct(row, -1)"
                  aria-label="上移"
                  @click="handleMoveProduct(row, -1)"
                />
              </el-tooltip>
              <el-tooltip content="下移" placement="top">
                <el-button
                  link
                  type="primary"
                  :icon="ArrowDown"
                  :loading="isMoving(row, 1)"
                  :disabled="!canMoveProduct(row, 1)"
                  aria-label="下移"
                  @click="handleMoveProduct(row, 1)"
                />
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无符合条件的产品" />
        </template>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.pageNum"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="filteredProducts.length"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { ArrowDown, ArrowUp, Picture, Refresh, RefreshLeft, Search } from '@element-plus/icons-vue'
import {
  batchUpdateSort,
  changeProductStatus,
  getWebProducts,
  type Product
} from '@/api/product'
import { useSiteStore } from '@/store/modules/site'

const siteStore = useSiteStore()
const currentSiteId = computed(() => siteStore.currentSiteId)

const loading = ref(false)
const allProducts = ref<Product[]>([])
const savingPublishIds = ref<number[]>([])
const movingProductId = ref<number>()
const movingDirection = ref<-1 | 1>()

const searchForm = reactive({
  name: '',
  tag: '',
  isPublish: undefined as boolean | undefined
})

const pagination = reactive({
  pageNum: 1,
  pageSize: 10
})

const normalizeText = (value: string) => value.normalize('NFKC').toLocaleLowerCase().trim()

const parseProductTags = (tags?: string) => {
  const tagText = tags?.trim()
  if (!tagText) return []

  try {
    const parsedTags: unknown = JSON.parse(tagText)
    if (Array.isArray(parsedTags)) {
      return parsedTags.map(tag => String(tag).trim()).filter(Boolean)
    }
    if (typeof parsedTags === 'string' && parsedTags.trim()) {
      return [parsedTags.trim()]
    }
  } catch {
    // 普通逗号分隔标签不是 JSON，按文本继续解析。
  }

  return tagText.split(/[,，;；|]/).map(tag => tag.trim()).filter(Boolean)
}

const hasProductTags = (product: Product) => {
  return parseProductTags(product.tags).length > 0
}

const tagOptions = computed(() => (
  Array.from(new Set(allProducts.value.flatMap(product => parseProductTags(product.tags))))
))

const filteredProducts = computed(() => {
  const keyword = normalizeText(searchForm.name)

  // 保持接口返回顺序，不在前端根据 sortOrder 重新排序。
  return allProducts.value.filter(product => {
    const matchesName = !keyword || normalizeText(product.name || '').includes(keyword)
    const matchesTag = !searchForm.tag || parseProductTags(product.tags).includes(searchForm.tag)
    const matchesStatus = searchForm.isPublish === undefined || product.isPublish === searchForm.isPublish
    return matchesName && matchesTag && matchesStatus
  })
})

const tableData = computed(() => {
  const start = (pagination.pageNum - 1) * pagination.pageSize
  return filteredProducts.value.slice(start, start + pagination.pageSize)
})

const fetchProducts = async () => {
  loading.value = true
  try {
    const response = await getWebProducts(currentSiteId.value)
    if (response.code !== 200) {
      throw new Error(response.message || '获取产品列表失败')
    }

    allProducts.value = (response.data || []).filter(hasProductTags)

    const maxPage = Math.max(1, Math.ceil(filteredProducts.value.length / pagination.pageSize))
    if (pagination.pageNum > maxPage) {
      pagination.pageNum = maxPage
    }
  } catch (error) {
    console.error('获取产品列表失败:', error)
    ElMessage.error(error instanceof Error ? error.message : '获取产品列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.pageNum = 1
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.tag = ''
  searchForm.isPublish = undefined
  pagination.pageNum = 1
}

const handlePublishStatusChange = async (row: Product) => {
  if (!row.id) return

  const productId = row.id
  const nextStatus = row.isPublish
  savingPublishIds.value = [...savingPublishIds.value, productId]

  try {
    const response = await changeProductStatus(productId, nextStatus)
    if (response.code !== 200) {
      throw new Error(response.message || '发布状态更新失败')
    }
    ElMessage.success(nextStatus ? '产品已发布' : '产品已设为未发布')
  } catch (error) {
    row.isPublish = !nextStatus
    console.error('更新发布状态失败:', error)
    ElMessage.error(error instanceof Error ? error.message : '发布状态更新失败')
  } finally {
    savingPublishIds.value = savingPublishIds.value.filter(id => id !== productId)
  }
}

const getProductPosition = (row: Product) => {
  const index = filteredProducts.value.findIndex(product => product.id === row.id)
  return index >= 0 ? index + 1 : undefined
}

const getMoveTarget = (row: Product, direction: -1 | 1) => {
  const currentIndex = filteredProducts.value.findIndex(product => product.id === row.id)
  if (currentIndex < 0) return undefined
  return filteredProducts.value[currentIndex + direction]
}

const canMoveProduct = (row: Product, direction: -1 | 1) => {
  if (movingProductId.value !== undefined || !row.id) return false
  return Boolean(getMoveTarget(row, direction)?.id)
}

const isMoving = (row: Product, direction: -1 | 1) => (
  movingProductId.value === row.id && movingDirection.value === direction
)

const saveProductOrder = async (
  reorderedProducts: Product[],
  previousProducts: Product[],
  successMessage: string
) => {
  allProducts.value = reorderedProducts

  try {
    const sortList = reorderedProducts.flatMap((product, index) => (
      product.id ? [{ id: product.id, sortOrder: index }] : []
    ))
    const response = await batchUpdateSort(sortList)
    if (response.code !== 200) {
      throw new Error(response.message || '排序保存失败')
    }

    allProducts.value = reorderedProducts.map((product, index) => ({
      ...product,
      sortOrder: index
    }))
    ElMessage.success(successMessage)
  } catch (error) {
    allProducts.value = previousProducts
    console.error('保存产品排序失败:', error)
    ElMessage.error(error instanceof Error ? error.message : '排序保存失败')
  } finally {
    movingProductId.value = undefined
    movingDirection.value = undefined
  }
}

const handleMoveProduct = async (row: Product, direction: -1 | 1) => {
  if (!row.id) return

  const targetProduct = getMoveTarget(row, direction)
  if (!targetProduct?.id) return

  const previousProducts = [...allProducts.value]
  const currentIndex = allProducts.value.findIndex(product => product.id === row.id)
  const targetIndex = allProducts.value.findIndex(product => product.id === targetProduct.id)
  if (currentIndex < 0 || targetIndex < 0) return

  const reorderedProducts = [...allProducts.value]
  const currentProduct = reorderedProducts[currentIndex]
  reorderedProducts[currentIndex] = reorderedProducts[targetIndex]
  reorderedProducts[targetIndex] = currentProduct
  movingProductId.value = row.id
  movingDirection.value = direction

  await saveProductOrder(
    reorderedProducts,
    previousProducts,
    direction === -1 ? '已上移并保存' : '已下移并保存'
  )
}

const handlePositionChange = async (row: Product, value?: number) => {
  if (!row.id || typeof value !== 'number' || movingProductId.value !== undefined) return

  const currentIndex = filteredProducts.value.findIndex(product => product.id === row.id)
  if (currentIndex < 0) return

  const targetIndex = Math.min(
    Math.max(Math.round(value) - 1, 0),
    filteredProducts.value.length - 1
  )
  if (targetIndex === currentIndex) return

  const previousProducts = [...allProducts.value]
  const reorderedFilteredProducts = [...filteredProducts.value]
  const [currentProduct] = reorderedFilteredProducts.splice(currentIndex, 1)
  reorderedFilteredProducts.splice(targetIndex, 0, currentProduct)

  const filteredProductSet = new Set(filteredProducts.value)
  let filteredIndex = 0
  const reorderedProducts = allProducts.value.map(product => (
    filteredProductSet.has(product)
      ? reorderedFilteredProducts[filteredIndex++]
      : product
  ))

  movingProductId.value = row.id
  movingDirection.value = targetIndex < currentIndex ? -1 : 1

  await saveProductOrder(
    reorderedProducts,
    previousProducts,
    `已调整到第 ${targetIndex + 1} 位并保存`
  )
}

watch(currentSiteId, () => {
  pagination.pageNum = 1
  fetchProducts()
}, { immediate: true })
</script>

<style scoped lang="scss">
.tagged-product-container {
  min-height: 100%;
}

.search-card {
  margin-bottom: 20px;
}

.search-card,
.table-card {
  border-radius: 12px;
}

.search-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;

  :deep(.el-form-item) {
    margin-bottom: 0;
  }

  :deep(.el-input) {
    width: 240px;
  }

  :deep(.el-select) {
    width: 160px;
  }
}

.product-image,
.image-placeholder {
  width: 54px;
  height: 54px;
  border-radius: 6px;
}

.image-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f2f3f5;
  color: #c0c4cc;
  font-size: 24px;
}

.product-name {
  color: #303133;
  font-weight: 500;
}

.product-key {
  margin-top: 4px;
  color: #909399;
  font-size: 12px;
}

.publish-select {
  width: 100px;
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

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

@media (max-width: 900px) {
  .search-form {
    align-items: stretch;
    flex-direction: column;

    :deep(.el-form-item) {
      margin-right: 0;
      margin-bottom: 12px;
    }

    :deep(.el-input),
    :deep(.el-select) {
      width: 100%;
    }
  }

  .pagination {
    justify-content: flex-start;
    overflow-x: auto;
  }
}
</style>
