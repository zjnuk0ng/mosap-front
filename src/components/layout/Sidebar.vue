<template>
  <aside class="sidebar">
    <div class="sidebar__brand">
      <div class="sidebar__logo">AG</div>
      <div class="sidebar__title-wrap">
        <div class="sidebar__title">android-gate</div>
        <div class="sidebar__subtitle">{{ t('app.console') }}</div>
      </div>
    </div>

    <nav class="sidebar__nav">
      <RouterLink
        v-for="item in menuList"
        :key="item.path"
        :to="item.path"
        class="sidebar__nav-item"
        :class="{ 'is-active': route.path.startsWith(item.path) }"
      >
        <el-icon class="sidebar__nav-icon">
          <component :is="item.icon" />
        </el-icon>
        <span>{{ t(item.labelKey) }}</span>
      </RouterLink>
    </nav>

    <div class="sidebar__footer">
      <div class="sidebar__footer-label">{{ t('app.environment') }}</div>
      <div class="sidebar__env">{{ t('app.localDev') }}</div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'
import {
  DataBoard,
  FolderOpened,
  Tickets,
  Setting,
  Share,
} from '@element-plus/icons-vue'
import { useI18n } from '@/composables/useI18n'

const route = useRoute()
const { t } = useI18n()

const menuList = [
  {
    path: '/dashboard',
    labelKey: 'nav.dashboard',
    icon: DataBoard,
  },
  {
    path: '/projects',
    labelKey: 'nav.projects',
    icon: FolderOpened,
  },
  {
    path: '/tasks',
    labelKey: 'nav.tasks',
    icon: Tickets,
  },
  {
    path: '/skills',
    labelKey: 'nav.skills',
    icon: Setting,
  },
  {
    path: '/gate-settings',
    labelKey: 'nav.gateSettings',
    icon: Share,
  },
]
</script>

<style scoped>
.sidebar {
  width: 240px;
  height: 100vh;
  background: #0d1117;
  border-right: 1px solid #30363d;
  display: flex;
  flex-direction: column;
  color: #c9d1d9;
  flex-shrink: 0;
}

.sidebar__brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 16px;
  border-bottom: 1px solid #21262d;
}

.sidebar__logo {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: #161b22;
  border: 1px solid #30363d;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #58a6ff;
  font-size: 13px;
  font-weight: 700;
}

.sidebar__title-wrap {
  min-width: 0;
}

.sidebar__title {
  font-size: 14px;
  font-weight: 600;
  color: #f0f6fc;
}

.sidebar__subtitle {
  margin-top: 2px;
  font-size: 12px;
  color: #8b949e;
}

.sidebar__nav {
  flex: 1;
  padding: 12px 8px;
  overflow-y: auto;
}

.sidebar__nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 40px;
  padding: 0 12px;
  margin-bottom: 4px;
  border-radius: 8px;
  color: #c9d1d9;
  text-decoration: none;
  font-size: 14px;
  transition: all 0.18s ease;
}

.sidebar__nav-item:hover {
  background: #161b22;
  color: #f0f6fc;
}

.sidebar__nav-item.is-active {
  background: #1f6feb22;
  color: #58a6ff;
  border: 1px solid #30363d;
}

.sidebar__nav-icon {
  font-size: 16px;
}

.sidebar__footer {
  padding: 16px;
  border-top: 1px solid #21262d;
}

.sidebar__footer-label {
  font-size: 12px;
  color: #8b949e;
  margin-bottom: 6px;
}

.sidebar__env {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: #161b22;
  border: 1px solid #30363d;
  font-size: 12px;
  color: #c9d1d9;
}
</style>
