import axios, { type AxiosError, type AxiosInstance, type AxiosRequestConfig } from 'axios'
import { ElMessage } from 'element-plus'

export type ApiEnvelope<T = unknown> = {
  code: number
  message: string
  data: T
}

const http: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

function getAuthToken(): string {
  return localStorage.getItem('ANDROID_GATE_TOKEN') || ''
}

http.interceptors.request.use(
  (config) => {
    const token = getAuthToken()

    if (token) {
      config.headers = config.headers || {}
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => Promise.reject(error),
)

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<any>) => {
    let message = 'Network error'

    if (error.response?.data?.message) {
      message = error.response.data.message
    } else if (error.message) {
      message = error.message
    }

    if (error.response?.status === 401) {
      message = 'Unauthorized'
    } else if (error.response?.status === 403) {
      message = 'Forbidden'
    } else if (error.response?.status === 404) {
      message = 'API not found'
    } else if (error.response?.status === 500) {
      message = 'Server internal error'
    }

    ElMessage.error(message)
    return Promise.reject(error)
  },
)

async function request<T = unknown>(config: RequestConfig): Promise<ApiEnvelope<T>> {
  const response = await http.request<ApiEnvelope<T>>(config)
  const payload = response.data

  if (
    payload &&
    typeof payload === 'object' &&
    typeof payload.code === 'number'
  ) {
    if (payload.code >= 200 && payload.code < 300) {
      return payload
    }

    ElMessage.error(payload.message || 'Request failed')
    return Promise.reject(payload)
  }

  return payload
}

export function setAuthToken(token: string) {
  localStorage.setItem('ANDROID_GATE_TOKEN', token)
}

export function clearAuthToken() {
  localStorage.removeItem('ANDROID_GATE_TOKEN')
}

export type RequestConfig<T = unknown> = AxiosRequestConfig<T>

export default request
