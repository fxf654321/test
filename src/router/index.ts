/**
 * 应用路由表与导航守卫。
 * 路由表把 URL 映射到页面组件，meta 用于标题和登录权限判断。
 * 导航守卫负责登录拦截；具体用户权限仍应由业务权限逻辑控制。
 */
import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/HomeView.vue'),
    meta: { title: '首页', requiresAuth: true }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginView.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  // 站点运营
  {
    path: '/site-config',
    name: 'SiteConfig',
    component: () => import('../views/SiteConfigView.vue'),
    meta: { title: '站点配置', requiresAuth: true }
  },
  {
    path: '/seo',
    name: 'SEO',
    component: () => import('../views/SEOView.vue'),
    meta: { title: 'SEO优化', requiresAuth: true }
  },
  // 内容中心
  {
    path: '/product',
    name: 'Product',
    component: () => import('../views/ProductView.vue'),
    meta: { title: '产品管理', requiresAuth: true }
  },
  {
    path: '/tagged-product',
    name: 'TaggedProduct',
    component: () => import('../views/TaggedProductView.vue'),
    meta: { title: '标签产品管理', requiresAuth: true }
  },
  {
    path: '/recommended-product',
    redirect: '/tagged-product'
  },
  {
    path: '/hot-product',
    redirect: '/tagged-product'
  },
  {
    path: '/attachment-manage',
    name: 'AttachmentManage',
    component: () => import('../views/AttachmentManageView.vue'),
    meta: { title: '附具管理', requiresAuth: true }
  },
  {
    path: '/about',
    name: 'About',
    component: () => import('../views/AboutView.vue'),
    meta: { title: '关于我们', requiresAuth: true }
  },
  {
    path: '/company-honor',
    name: 'CompanyHonor',
    component: () => import('../views/CompanyHonorView.vue'),
    meta: { title: '公司荣誉', requiresAuth: true }
  },
  {
    path: '/background-manage',
    name: 'BackgroundManage',
    component: () => import('../views/BackgroundManageView.vue'),
    meta: { title: '背景管理', requiresAuth: true }
  },
  {
    path: '/customer-cases',
    name: 'CustomerCases',
    component: () => import('../views/CustomerCasesView.vue'),
    meta: { title: '客户案例', requiresAuth: true }
  },
  // 站点运营相关
  {
    path: '/features',
    name: 'FeaturesManage',
    component: () => import('../views/FeaturesManage.vue'),
    meta: { title: '特色管理', requiresAuth: true }
  },
  {
    path: '/navs',
    name: 'NavsManage',
    component: () => import('../views/NavsManage.vue'),
    meta: { title: '导航管理', requiresAuth: true }
  },
  {
    path: '/banners',
    name: 'BannersManage',
    component: () => import('../views/BannersManage.vue'),
    meta: { title: '轮播管理', requiresAuth: true }
  },
  {
    path: '/category',
    name: 'Category',
    component: () => import('../views/CategoryView.vue'),
    meta: { title: '分类管理', requiresAuth: true }
  },
  {
    path: '/service',
    name: 'ServiceManage',
    component: () => import('../views/ServiceManage.vue'),
    meta: { title: '服务支持管理', requiresAuth: true }
  },
  {
    path: '/news-manage',
    name: 'NewsManage',
    component: () => import('../views/NewsManage.vue'),
    meta: { title: '资讯管理', requiresAuth: true }
  },
  {
    path: '/content',
    name: 'Content',
    component: () => import('../views/ContentView.vue'),
    meta: { title: '文章发布', requiresAuth: true }
  },
  {
    path: '/resource',
    name: 'Resource',
    component: () => import('../views/ResourceView.vue'),
    meta: { title: '资源管理', requiresAuth: true }
  },
  {
    path: '/fact-manage',
    name: 'FactManage',
    component: () => import('../views/FactManage.vue'),
    meta: { title: '企业数据管理', requiresAuth: true }
  },
  {
    path: '/accordion-manage',
    name: 'AccordionManage',
    component: () => import('../views/AccordionManage.vue'),
    meta: { title: '首页多功能模块', requiresAuth: true }
  },
  {
    path: '/recycle-manage',
    name: 'RecycleManage',
    component: () => import('../views/RecycleManage.vue'),
    meta: { title: '公共数据模块', requiresAuth: true }
  },
  {
    path: '/scroll-row-manage',
    name: 'ScrollRowManage',
    component: () => import('../views/ScrollRowManage.vue'),
    meta: { title: '电影墙模块管理', requiresAuth: true }
  },
  // 客户中心
  {
    path: '/online-messages',
    name: 'OnlineMessages',
    component: () => import('../views/OnlineMessages.vue'),  // 修改：去掉 View 后缀
    meta: { title: '在线留言', requiresAuth: true }
  },
  // 用户中心
  {
    path: '/user-management',
    name: 'UserManagement',
    component: () => import('../views/UserManagement.vue'),  // 修改：去掉 View 后缀
    meta: { title: '用户管理', requiresAuth: true }
  },
  // 系统设置
  {
    path: '/system',
    name: 'System',
    component: () => import('../views/SystemView.vue'),
    meta: { title: '系统设置', requiresAuth: true }
  },
  // 404 页面
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../views/NotFoundView.vue'),
    meta: { title: '页面不存在', requiresAuth: false }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫：权限验证
router.beforeEach((to, _from, next) => {
  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - 管理后台`
  }

  // 检查是否需要认证
  const requiresAuth = to.meta.requiresAuth
  const token = localStorage.getItem('adminToken') || localStorage.getItem('token')

  if (requiresAuth && !token) {
    // 需要登录但未登录，跳转到登录页
    next({
      path: '/login',
      query: { redirect: to.fullPath }
    })
  } else if (to.path === '/login' && token) {
    // 已登录情况下访问登录页，重定向到首页
    next('/')
  } else {
    next()
  }
})

export default router
