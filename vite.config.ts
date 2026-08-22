/**
 * Vite 构建与开发服务器配置。
 * 这里注册 Vue 插件、设置路径别名，并配置本地开发时的接口代理。
 * 修改代理目标后需要重新启动开发服务器才能生效。
 */
import {defineConfig} from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
    plugins: [vue()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
    server: {
        host: '0.0.0.0',
        port: 6862,
        allowedHosts: true,
        proxy: {
            // 数据后端代理
            '/api': {
                // target: 'http://192.168.100.51:8011',  //本机测试地址
                // target: 'http://139.129.194.192:8011',      //国内服务器地址
                target: 'http://47.90.153.199:8011',      //国外服务器地址
                changeOrigin: true,
            },
            // 图片上传代理（统一代理 /enssihisapi 前缀的请求）
            '/enssihisapi': {
                target: 'http://192.168.100.51:8012',
                changeOrigin: true,
            },
        },
    },
})
