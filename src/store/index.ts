/**
 * Pinia 状态管理入口。
 * 整个应用共用同一个 Pinia 实例，各业务 store 在 modules 目录中独立定义。
 */
import { createPinia } from 'pinia'

const store = createPinia()

export default store
