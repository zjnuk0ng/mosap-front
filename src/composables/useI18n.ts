import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useAppStore, type AppLocale } from '@/stores/app'
import { messages } from '@/i18n/messages'

type Params = Record<string, string | number>

function getMessage(locale: AppLocale, path: string) {
  const segments = path.split('.')
  let value: unknown = messages[locale]

  for (const segment of segments) {
    if (!value || typeof value !== 'object' || !(segment in value)) {
      return ''
    }
    value = (value as Record<string, unknown>)[segment]
  }

  return typeof value === 'string' ? value : ''
}

function formatMessage(template: string, params?: Params) {
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(params[key] ?? ''))
}

export function useI18n() {
  const appStore = useAppStore()
  const { locale } = storeToRefs(appStore)

  function t(path: string, params?: Params) {
    const localized = getMessage(locale.value, path) || getMessage('en', path) || path
    return formatMessage(localized, params)
  }

  const languageOptions = computed(() => [
    { label: t('app.chinese'), value: 'zh-CN' as AppLocale },
    { label: t('app.english'), value: 'en' as AppLocale },
  ])

  return {
    locale,
    t,
    languageOptions,
    setLocale: appStore.setLocale,
    toggleLocale: appStore.toggleLocale,
  }
}
