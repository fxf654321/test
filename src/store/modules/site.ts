/**
 * 当前站点状态管理。
 * 负责加载可用站点、保存当前站点，并把选择持久化到 localStorage。
 * 依赖站点的页面监听 currentSiteId，在站点变化后重新加载自己的数据。
 */
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { getSiteList, type ApiResponse, type PageResult, type SiteInfo } from '@/api/site'

const SITE_STORAGE_KEY = 'currentSiteId'
const DEFAULT_SITE_ID = 1

// localStorage 可能不存在、被清空或含有非法字符串，因此读取后必须校验。
const getSavedSiteId = () => {
  const savedSiteId = Number(localStorage.getItem(SITE_STORAGE_KEY))
  return Number.isInteger(savedSiteId) && savedSiteId > 0 ? savedSiteId : DEFAULT_SITE_ID
}

export const useSiteStore = defineStore('site', () => {
  // sites 是可用站点列表；currentSiteId 是全后台当前正在管理的站点。
  const sites = ref<SiteInfo[]>([])
  const currentSiteId = ref(getSavedSiteId())
  const loading = ref(false)
  let loadPromise: Promise<void> | null = null

  const currentSite = computed(() => (
    sites.value.find(site => site.id === currentSiteId.value) || null
  ))

  // 只接受有效正整数，同时写入 localStorage 以便刷新页面后恢复选择。
  const setCurrentSite = (siteId: number) => {
    if (!Number.isInteger(siteId) || siteId <= 0) return
    currentSiteId.value = siteId
    localStorage.setItem(SITE_STORAGE_KEY, String(siteId))
  }

  // loadPromise 合并同时发生的加载请求，避免顶部栏和页面重复请求站点列表。
  // force=true 时忽略已有缓存，主动向后端获取最新站点。
  const fetchSites = async (force = false) => {
    if (!force && sites.value.length) return
    if (!force && loadPromise) return loadPromise

    loadPromise = (async () => {
      loading.value = true
      try {
        const response = await getSiteList({ pageNum: 1, pageSize: 100 }) as unknown as ApiResponse<PageResult<SiteInfo>>
        const records = response.data?.records || []
        sites.value = records
          .filter(site => typeof site.id === 'number')
          .sort((left, right) => left.id! - right.id!)

        if (sites.value.length && !sites.value.some(site => site.id === currentSiteId.value)) {
          setCurrentSite(sites.value[0].id!)
        }
      } finally {
        loading.value = false
        loadPromise = null
      }
    })()

    return loadPromise
  }

  return {
    sites,
    currentSiteId,
    currentSite,
    loading,
    fetchSites,
    setCurrentSite
  }
})
