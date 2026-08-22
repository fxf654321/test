/**
 * 前端应用启动入口。
 * 当前处于组件库渐进迁移阶段：导航优先采用 Arco Design Vue，其他业务页面仍保留 Element Plus。
 * 新增全局插件时应在挂载 app 之前完成注册。
 */
// import { createApp } from 'vue'
// import './style.css'
// import router from './router'
// import store from './store'
// import installElementPlus from './plugins/element-plus'
// import './styles/index.scss'  // 引入全局样式
// import App from './App.vue'
//
// const app = createApp(App)
//
// installElementPlus(app)
// app.use(store)
// app.use(router)
//
// app.mount('#app')

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import pinia from './store'
import ArcoVue from '@arco-design/web-vue'
import '@arco-design/web-vue/dist/arco.css'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

const app = createApp(App)

// 注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component)
}

app.use(pinia)
app.use(router)
app.use(ArcoVue)
app.use(ElementPlus, { locale: zhCn })
app.mount('#app')
