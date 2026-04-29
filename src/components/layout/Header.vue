<template>
  <header class="app-header">
    <div class="app-header__left">
      <div class="app-header__title">{{ pageTitle }}</div>
      <div class="app-header__breadcrumb">{{ pageDesc }}</div>
    </div>

    <div class="app-header__right">
      <el-input
        v-model="keyword"
        class="app-header__search"
        :placeholder="t('app.search')"
        clearable
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>

      <el-segmented
        v-model="locale"
        :options="languageOptions"
        class="app-header__locale"
      />

      <div class="app-header__divider" />

      <div class="app-header__user">
        <div class="app-header__avatar">Y</div>
        <div class="app-header__user-info">
          <div class="app-header__user-name">yifan chen</div>
          <div class="app-header__user-role">{{ t('app.administrator') }}</div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { Search } from '@element-plus/icons-vue'
import { useI18n } from '@/composables/useI18n'

const route = useRoute()
const keyword = ref('')
const { locale, languageOptions, t } = useI18n()

const pageTitle = computed(() => {
  if (route.path.startsWith('/dashboard')) return t('nav.dashboard')
  if (route.path.startsWith('/projects')) return t('nav.projects')
  if (route.path.startsWith('/tasks')) return t('nav.tasks')
  if (route.path.startsWith('/skills') || route.path.startsWith('/rules')) return t('nav.skills')
  if (route.path.startsWith('/gate-settings')) return t('nav.gateSettings')
  return t('nav.console')
})

const pageDesc = computed(() => {
  if (route.path.startsWith('/dashboard')) return t('pageDesc.dashboard')
  if (route.path.startsWith('/projects')) return t('pageDesc.projects')
  if (route.path.startsWith('/tasks')) return t('pageDesc.tasks')
  if (route.path.startsWith('/skills') || route.path.startsWith('/rules')) return t('pageDesc.skills')
  if (route.path.startsWith('/gate-settings')) return t('pageDesc.gateSettings')
  return t('pageDesc.console')
})
</script>

<style scoped>
.app-header {
  height: 64px;
  background: #0d1117;
  border-bottom: 1px solid #30363d;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  position: sticky;
  top: 0;
  z-index: 20;
}

.app-header__left {
  min-width: 0;
}

.app-header__title {
  font-size: 18px;
  font-weight: 600;
  color: #f0f6fc;
  line-height: 1.2;
}

.app-header__breadcrumb {
  margin-top: 4px;
  font-size: 12px;
  color: #8b949e;
}

.app-header__right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.app-header__search {
  width: 280px;
}

.app-header__locale {
  width: 120px;
}

:deep(.app-header__search .el-input__wrapper) {
  background: #161b22;
  box-shadow: none;
  border: 1px solid #30363d;
  border-radius: 8px;
}

:deep(.app-header__search .el-input__inner) {
  color: #c9d1d9;
}

.app-header__divider {
  width: 1px;
  height: 28px;
  background: #30363d;
}

.app-header__user {
  display: flex;
  align-items: center;
  gap: 10px;
}

.app-header__avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #1f6feb22;
  border: 1px solid #30363d;
  color: #58a6ff;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.app-header__user-info {
  line-height: 1.2;
}

.app-header__user-name {
  font-size: 13px;
  color: #f0f6fc;
  font-weight: 600;
}

.app-header__user-role {
  margin-top: 2px;
  font-size: 12px;
  color: #8b949e;
}
</style>
