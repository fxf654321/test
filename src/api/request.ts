/**
 * 全项目共用的 Axios 请求实例。
 * 统一设置接口前缀、超时时间和认证信息，并在响应阶段处理常见错误。
 * 业务接口应引用本实例，不要各自重复创建 Axios 客户端。
 */
import axios from 'axios'

// 使用相对路径，通过 Vite 代理转发
const request = axios.create({
    baseURL: '/api',
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json'
    }
})

// 请求拦截器
request.interceptors.request.use(
    config => {
        const token = localStorage.getItem('adminToken') || localStorage.getItem('token')
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }

        // 添加客户端类型标识
        config.headers['X-Client-Type'] = 'admin_kaishi'

        return config
    },
    error => {
        console.error('请求错误:', error)
        return Promise.reject(error)
    }
)

// 响应拦截器
request.interceptors.response.use(
    response => {
        return response.data
    },
    error => {
        if (error.response) {
            const { status, data } = error.response

            switch (status) {
                case 401:
                    console.error('未授权，请重新登录')
                    localStorage.removeItem('adminToken')
                    localStorage.removeItem('token')
                    localStorage.removeItem('username')
                    localStorage.removeItem('userInfo')
                    if (window.location.pathname !== '/login') {
                        window.location.href = '/login'
                    }
                    break
                case 403:
                    console.error('没有权限访问')
                    break
                case 404:
                    console.error('请求接口不存在')
                    break
                case 500:
                    console.error('服务器内部错误')
                    break
                default:
                    console.error(data?.message || `请求失败: ${status}`)
            }
        } else if (error.request) {
            console.error('网络连接失败，请检查网络设置')
        } else {
            console.error(error.message || '请求失败')
        }

        return Promise.reject(error)
    }
)

export default request
