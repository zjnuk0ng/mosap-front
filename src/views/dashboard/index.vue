<template>
  <div class="dashboard-page">
    <PageHeader
      :title="t('dashboard.title')"
      :description="t('dashboard.description')"
    />

    <div class="stats-grid">
      <div class="stats-card">
        <div class="stats-card__label">{{ t('dashboard.totalTasks') }}</div>
        <div class="stats-card__value">{{ taskStats.total }}</div>
      </div>

      <div class="stats-card">
        <div class="stats-card__label">{{ t('dashboard.queued') }}</div>
        <div class="stats-card__value is-warning">{{ taskStats.queued }}</div>
      </div>

      <div class="stats-card">
        <div class="stats-card__label">{{ t('dashboard.running') }}</div>
        <div class="stats-card__value is-warning">{{ taskStats.running }}</div>
      </div>

      <div class="stats-card">
        <div class="stats-card__label">{{ t('dashboard.finished') }}</div>
        <div class="stats-card__value is-success">{{ taskStats.finished }}</div>
      </div>
    </div>

    <div class="dashboard-grid">
      <section class="panel">
        <div class="panel__header">
          <h3 class="panel__title">{{ t('dashboard.recentTasks') }}</h3>
        </div>

        <EmptyState
          v-if="!loading && taskList.length === 0"
          :title="t('dashboard.noTasks')"
          :description="t('dashboard.noTasksDesc')"
        />

        <el-table
          v-else
          :data="taskList"
          class="github-table"
          v-loading="loading"
        >
          <el-table-column prop="taskId" label="Task ID" min-width="220" />
          <el-table-column prop="branch" :label="t('dashboard.branch')" min-width="160" />
          <el-table-column prop="buildId" :label="t('dashboard.buildId')" min-width="120" />
          <el-table-column :label="t('dashboard.result')" width="120">
            <template #default="{ row }">
              <StatusTag :type="row.finalResult || row.status" />
            </template>
          </el-table-column>
          <el-table-column prop="createdAt" :label="t('dashboard.createdAt')" min-width="180" />
        </el-table>
      </section>

      <section class="panel">
        <div class="panel__header">
          <h3 class="panel__title">{{ t('dashboard.quickOverview') }}</h3>
        </div>

        <div class="overview-list">
          <div class="overview-item">
            <span class="overview-item__label">{{ t('dashboard.projects') }}</span>
            <span class="overview-item__value">{{ projectTotal }}</span>
          </div>
          <div class="overview-item">
            <span class="overview-item__label">{{ t('dashboard.vulnerabilities') }}</span>
            <span class="overview-item__value">{{ vulnerabilityTotal }}</span>
          </div>
          <div class="overview-item">
            <span class="overview-item__label">{{ t('dashboard.warnRate') }}</span>
            <span class="overview-item__value">{{ warnRate }}%</span>
          </div>
          <div class="overview-item">
            <span class="overview-item__label">{{ t('dashboard.blockRate') }}</span>
            <span class="overview-item__value">{{ blockRate }}%</span>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import PageHeader from '@/components/common/PageHeader.vue'
import StatusTag from '@/components/common/StatusTag.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { useI18n } from '@/composables/useI18n'
import { getTaskList, type TaskItem } from '@/api/task'
import { getConsoleProjectList } from '@/api/project'
import { getVulnerabilityList } from '@/api/vulnerability'

const loading = ref(false)
const taskList = ref<TaskItem[]>([])
const projectTotal = ref(0)
const vulnerabilityTotal = ref(0)
const { t } = useI18n()

const taskStats = computed(() => {
  const total = taskList.value.length
  const queued = taskList.value.filter(item => item.status === 'QUEUED').length
  const running = taskList.value.filter(item => item.status === 'RUNNING').length
  const finished = taskList.value.filter(item => item.status === 'FINISHED').length

  return { total, queued, running, finished }
})

const warnRate = computed(() => {
  if (!taskStats.value.total) return 0
  return Math.round((taskStats.value.running / taskStats.value.total) * 100)
})

const blockRate = computed(() => {
  if (!taskStats.value.total) return 0
  return Math.round((taskStats.value.finished / taskStats.value.total) * 100)
})

async function loadData() {
  loading.value = true
  try {
    const [taskRes, projectRes, vulnerabilityRes] = await Promise.all([
      getTaskList({ page: 1, pageSize: 10 }),
      getConsoleProjectList(),
      getVulnerabilityList(),
    ])

    taskList.value = taskRes.data.items || []
    projectTotal.value = projectRes.data.total || 0
    vulnerabilityTotal.value = vulnerabilityRes.data.total || 0
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.dashboard-page {
  color: #c9d1d9;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.stats-card {
  padding: 18px;
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 12px;
}

.stats-card__label {
  font-size: 13px;
  color: #8b949e;
}

.stats-card__value {
  margin-top: 10px;
  font-size: 28px;
  line-height: 1;
  font-weight: 700;
  color: #f0f6fc;
}

.stats-card__value.is-success {
  color: #3fb950;
}

.stats-card__value.is-warning {
  color: #d29922;
}

.stats-card__value.is-danger {
  color: #f85149;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 16px;
}

.panel {
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 12px;
  overflow: hidden;
}

.panel__header {
  padding: 16px 18px;
  border-bottom: 1px solid #30363d;
}

.panel__title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #f0f6fc;
}

.overview-list {
  padding: 10px 18px 18px;
}

.overview-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 0;
  border-bottom: 1px solid #21262d;
}

.overview-item:last-child {
  border-bottom: none;
}

.overview-item__label {
  color: #8b949e;
  font-size: 14px;
}

.overview-item__value {
  color: #f0f6fc;
  font-weight: 600;
}

:deep(.github-table) {
  --el-table-bg-color: #161b22;
  --el-table-tr-bg-color: #161b22;
  --el-table-header-bg-color: #161b22;
  --el-table-border-color: #30363d;
  --el-table-text-color: #c9d1d9;
  --el-table-header-text-color: #8b949e;
}

:deep(.github-table th.el-table__cell) {
  background: #161b22;
}

:deep(.github-table td.el-table__cell),
:deep(.github-table th.el-table__cell) {
  background: #161b22;
  border-bottom: 1px solid #30363d;
}

@media (max-width: 1100px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}
</style>
