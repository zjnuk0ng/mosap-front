import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export type AppTheme = 'dark' | 'light'
export type AppLocale = 'en' | 'zh-CN'

const APP_LOCALE_STORAGE_KEY = 'ANDROID_GATE_LOCALE'

function getInitialLocale(): AppLocale {
  if (typeof window === 'undefined') {
    return 'zh-CN'
  }

  const saved = window.localStorage.getItem(APP_LOCALE_STORAGE_KEY)
  if (saved === 'en' || saved === 'zh-CN') {
    return saved
  }

  const browserLanguage = window.navigator.language.toLowerCase()
  return browserLanguage.startsWith('zh') ? 'zh-CN' : 'en'
}

export const useAppStore = defineStore('app', () => {
  const sidebarCollapsed = ref(false)
  const theme = ref<AppTheme>('dark')
  const locale = ref<AppLocale>(getInitialLocale())
  const appName = ref('android-gate')
  const environment = ref('local')

  const isDark = computed(() => theme.value === 'dark')
  const isChinese = computed(() => locale.value === 'zh-CN')

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function setSidebarCollapsed(value: boolean) {
    sidebarCollapsed.value = value
  }

  function setTheme(value: AppTheme) {
    theme.value = value
  }

  function setLocale(value: AppLocale) {
    locale.value = value
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(APP_LOCALE_STORAGE_KEY, value)
    }
  }

  function toggleLocale() {
    setLocale(locale.value === 'zh-CN' ? 'en' : 'zh-CN')
  }

  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
  }

  function setEnvironment(value: string) {
    environment.value = value
  }

  function setAppName(value: string) {
    appName.value = value
  }

  return {
    sidebarCollapsed,
    theme,
    locale,
    appName,
    environment,
    isDark,
    isChinese,
    toggleSidebar,
    setSidebarCollapsed,
    setTheme,
    setLocale,
    toggleLocale,
    toggleTheme,
    setEnvironment,
    setAppName,
  }
})
