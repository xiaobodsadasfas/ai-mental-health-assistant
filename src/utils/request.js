import axios from 'axios'
import { ElMessage } from 'element-plus'

const service = axios.create({
  timeout: 10000
})

service.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    config.headers['Content-Type'] = 'application/json;charset=UTF-8'
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

service.interceptors.response.use(
  response => {
    const res = response.data

    if (String(res.code) === '200' || String(res.code) === 200) {
      return res.data !== undefined ? res.data : res
    }

    if (res.sessionId || res.records || Array.isArray(res)) {
      return res
    }

    if (res.code && String(res.code) !== '200' && String(res.code) !== 200) {
      if (!config.suppressError) {
        ElMessage.error(res.msg || res.message || '请求失败')
      }
      return Promise.reject(res)
    }

    return res
  },
  error => {
    if (error.response && error.response.status === 401) {
      ElMessage.error('登录过期，请重新登录')
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
      window.location.href = '/#/auth/login'
      return Promise.reject(error)
    }
    if (error.response && error.response.data) {
      if (!error.config?.suppressError) {
        ElMessage.error(error.response.data.msg || error.response.data.message || '请求失败')
      }
      return Promise.reject(error.response.data)
    }
    if (!error.config?.suppressError) {
      ElMessage.error(error.message || '网络异常')
    }
    return Promise.reject(error)
  }
)

export default service
