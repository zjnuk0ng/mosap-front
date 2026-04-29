<template>
  <div class="report-page">
    <PageHeader
      :title="t('report.title')"
      :description="t('report.description')"
    >
      <template #actions>
        <el-button @click="goBack">{{ t('common.back') }}</el-button>
        <el-button type="primary" :disabled="!task" @click="reload">{{ t('common.refresh') }}</el-button>
      </template>
    </PageHeader>

    <div v-if="loading" class="report-loading">
      <el-skeleton :rows="8" animated />
    </div>

    <EmptyState
      v-else-if="!task || !report"
      :title="t('report.reportUnavailable')"
      :description="t('report.reportUnavailableDesc')"
    />

    <template v-else>
      <section class="report-hero">
        <div class="report-hero__main">
          <div class="report-hero__eyebrow">{{ t('report.finalResult') }}</div>
          <div class="report-hero__result">
            <StatusTag :type="report.finalResult || task.status" />
            <span>{{ report.finalResult || task.status }}</span>
          </div>
          <div class="report-hero__meta">
            <span>{{ task.taskId }}</span>
            <span>{{ task.branch || '-' }}</span>
            <span>{{ task.buildId }}</span>
          </div>
        </div>

        <div class="report-hero__summary">
          <div class="summary-cell">
            <span>PASS</span>
            <strong>{{ report.summary.passCount }}</strong>
          </div>
          <div class="summary-cell">
            <span>WARN</span>
            <strong>{{ report.summary.warnCount }}</strong>
          </div>
          <div class="summary-cell">
            <span>BLOCK</span>
            <strong>{{ report.summary.blockCount }}</strong>
          </div>
          <div class="summary-cell">
            <span>Total</span>
            <strong>{{ report.summary.totalCount }}</strong>
          </div>
        </div>
      </section>

      <section class="report-section">
        <div class="section-title">{{ t('report.taskMetadata') }}</div>
        <div class="metadata-grid">
          <div class="metadata-item"><span>Project ID</span><strong>{{ task.projectId }}</strong></div>
          <div class="metadata-item"><span>Application ID</span><strong>{{ task.applicationId || '-' }}</strong></div>
          <div class="metadata-item"><span>Build Type</span><strong>{{ task.buildType }}</strong></div>
          <div class="metadata-item"><span>Artifact Type</span><strong>{{ task.artifactType }}</strong></div>
          <div class="metadata-item"><span>Version</span><strong>{{ task.versionName || '-' }} / {{ task.versionCode ?? '-' }}</strong></div>
          <div class="metadata-item"><span>Debuggable</span><strong>{{ String(task.debuggable) }}</strong></div>
          <div class="metadata-item"><span>Created At</span><strong>{{ task.createdAt || '-' }}</strong></div>
          <div class="metadata-item"><span>Last Executed At</span><strong>{{ task.lastExecutedAt || '-' }}</strong></div>
        </div>
      </section>

      <section class="report-section">
        <div class="section-title">{{ t('report.thirdPartySdks') }}</div>
        <el-table
          v-if="task.thirdPartySdks?.length"
          :data="task.thirdPartySdks"
          class="github-table"
        >
          <el-table-column prop="name" label="SDK Name" min-width="220" />
          <el-table-column prop="version" label="Version" width="130" />
          <el-table-column prop="type" label="Type" width="130" />
          <el-table-column prop="coordinate" label="Gradle Coordinate" min-width="280" />
        </el-table>
        <EmptyState
          v-else
          :title="t('report.noSdks')"
          :description="t('report.noSdksDesc')"
        />
      </section>

      <section class="report-section">
        <div class="section-title">{{ t('report.vulnerabilities') }}</div>
        <el-table
          v-if="vulnerabilityHits.length"
          :data="vulnerabilityHits"
          class="github-table"
        >
          <el-table-column label="Vulnerability" min-width="220">
            <template #default="{ row }">
              {{ evidenceText(row.evidence, 'cve') || evidenceText(row.evidence, 'vulnerabilityId') }}
            </template>
          </el-table-column>
          <el-table-column label="Dependency" min-width="280">
            <template #default="{ row }">
              {{ evidenceText(row.evidence, 'dependency') }}
            </template>
          </el-table-column>
          <el-table-column prop="severity" label="Severity" width="110" />
          <el-table-column label="Fixed Version" width="140">
            <template #default="{ row }">
              {{ evidenceText(row.evidence, 'fixedVersion') || '-' }}
            </template>
          </el-table-column>
          <el-table-column label="Title" min-width="260">
            <template #default="{ row }">
              {{ evidenceText(row.evidence, 'title') || row.message }}
            </template>
          </el-table-column>
        </el-table>
        <EmptyState
          v-else
          :title="t('report.noVulns')"
          :description="t('report.noVulnsDesc')"
        />
      </section>

      <section class="report-section">
        <div class="section-title">{{ t('report.ruleHits') }}</div>
        <el-table
          v-if="report.hits?.length"
          :data="report.hits"
          class="github-table"
        >
          <el-table-column prop="scanner" label="Scanner" min-width="140" />
          <el-table-column prop="ruleCode" label="Rule Code" min-width="220" />
          <el-table-column prop="severity" label="Severity" width="110" />
          <el-table-column prop="action" label="Action" width="100" />
          <el-table-column prop="result" label="Result" width="100">
            <template #default="{ row }">
              <StatusTag :type="row.result || row.action" />
            </template>
          </el-table-column>
          <el-table-column prop="message" label="Message" min-width="260" />
          <el-table-column label="Evidence" min-width="320">
            <template #default="{ row }">
              <pre class="evidence-json">{{ formatEvidence(row.evidence) }}</pre>
            </template>
          </el-table-column>
        </el-table>
        <EmptyState
          v-else
          :title="t('report.noHits')"
          :description="t('report.noHitsDesc')"
        />
      </section>

      <section class="report-section">
        <div class="section-title">{{ t('report.dependencyTree') }}</div>
        <pre v-if="task.gradleDependencyTree" class="dependency-tree">{{ task.gradleDependencyTree }}</pre>
        <EmptyState
          v-else
          :title="t('report.noTree')"
          :description="t('report.noTreeDesc')"
        />
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import EmptyState from '@/components/common/EmptyState.vue'
import PageHeader from '@/components/common/PageHeader.vue'
import StatusTag from '@/components/common/StatusTag.vue'
import { useI18n } from '@/composables/useI18n'
import {
  getConsoleTaskDetail,
  getTaskReport,
  type TaskItem,
  type TaskReportResponse,
} from '@/api/task'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const task = ref<TaskItem | null>(null)
const report = ref<TaskReportResponse | null>(null)
const { t } = useI18n()

const taskId = computed(() => String(route.params.taskId || ''))
const vulnerabilityHits = computed(() => {
  return (report.value?.hits || []).filter(item => item.ruleCode === 'SUPPLY_CHAIN_VULNERABILITY_DETECTED')
})

async function loadReport() {
  if (!taskId.value) return

  loading.value = true
  try {
    const [detailRes, reportRes] = await Promise.all([
      getConsoleTaskDetail(taskId.value),
      getTaskReport(taskId.value),
    ])
    task.value = detailRes.data
    report.value = reportRes.data
  } finally {
    loading.value = false
  }
}

function reload() {
  loadReport()
}

function goBack() {
  router.push({ name: 'Tasks' })
}

function formatEvidence(value: Record<string, unknown> | undefined) {
  if (!value || Object.keys(value).length === 0) {
    return '-'
  }
  return JSON.stringify(value, null, 2)
}

function evidenceText(value: Record<string, unknown> | undefined, key: string) {
  const raw = value?.[key]
  if (raw === undefined || raw === null) return ''
  return String(raw)
}

onMounted(() => {
  loadReport()
})
</script>

<style scoped>
.report-page {
  color: #c9d1d9;
}

.report-loading,
.report-hero,
.report-section {
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 8px;
}

.report-loading {
  padding: 20px;
}

.report-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(360px, 0.8fr);
  gap: 20px;
  padding: 22px;
  margin-bottom: 16px;
}

.report-hero__eyebrow {
  font-size: 12px;
  color: #8b949e;
  text-transform: uppercase;
}

.report-hero__result {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 10px;
  color: #f0f6fc;
  font-size: 28px;
  font-weight: 700;
}

.report-hero__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 14px;
  color: #8b949e;
  font-size: 13px;
}

.report-hero__summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.summary-cell,
.metadata-item {
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 8px;
  padding: 12px;
}

.summary-cell span,
.metadata-item span {
  display: block;
  color: #8b949e;
  font-size: 12px;
}

.summary-cell strong {
  display: block;
  margin-top: 8px;
  color: #f0f6fc;
  font-size: 22px;
}

.report-section {
  padding: 18px;
  margin-bottom: 16px;
}

.section-title {
  margin-bottom: 14px;
  color: #f0f6fc;
  font-size: 16px;
  font-weight: 600;
}

.metadata-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.metadata-item strong {
  display: block;
  margin-top: 7px;
  color: #f0f6fc;
  font-size: 13px;
  word-break: break-all;
}

.evidence-json,
.dependency-tree {
  margin: 0;
  color: #c9d1d9;
  font-size: 12px;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-word;
}

.evidence-json {
  max-height: 160px;
  overflow: auto;
}

.dependency-tree {
  max-height: 360px;
  overflow: auto;
  padding: 14px;
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 8px;
}

:deep(.github-table) {
  --el-table-bg-color: #161b22;
  --el-table-tr-bg-color: #161b22;
  --el-table-header-bg-color: #161b22;
  --el-table-border-color: #30363d;
  --el-table-text-color: #c9d1d9;
  --el-table-header-text-color: #8b949e;
}

:deep(.github-table td.el-table__cell),
:deep(.github-table th.el-table__cell) {
  background: #161b22;
  border-bottom: 1px solid #30363d;
}

@media (max-width: 1180px) {
  .report-hero,
  .metadata-grid {
    grid-template-columns: 1fr;
  }

  .report-hero__summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
