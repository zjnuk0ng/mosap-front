<template>
  <router-view />
  <AiAssistant />
</template>

<script setup lang="ts">
import { watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import AiAssistant from '@/components/common/AiAssistant.vue'
import { useI18n } from '@/composables/useI18n'

const route = useRoute()
const { t } = useI18n()

watchEffect(() => {
  const appTitle = t('app.title')
  const titleKey = typeof route.meta?.titleKey === 'string' ? route.meta.titleKey : ''
  const pageTitle = titleKey ? t(titleKey) : ''
  document.title = pageTitle ? `${pageTitle} · ${appTitle}` : appTitle
})
</script>
