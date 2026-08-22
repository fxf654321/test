/**
 * Element Plus 全局注册插件。
 * 统一加载组件库和默认样式，使各页面无需重复注册常用组件。
 * 如果以后改为按需引入，应同步调整这里和 Vite 插件配置。
 */
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import type { App } from 'vue'

export default (app: App) => {
  app.use(ElementPlus)
  for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component)
  }
}
