<template>
  <div class="assets-page">
    <PageHeader :title="t('skills.title')" :description="t('skills.description')">
      <template #actions>
        <el-button @click="loadData">{{ t('common.refresh') }}</el-button>
        <el-button type="primary" @click="openImportDialog">{{ t('skills.importDb') }}</el-button>
      </template>
    </PageHeader>

    <section class="summary-strip">
      <div class="summary-card">
        <div class="summary-card__label">{{ t('skills.summary.vulnerabilityRecords') }}</div>
        <div class="summary-card__value">{{ vulnerabilityTotal }}</div>
      </div>
      <div class="summary-card">
        <div class="summary-card__label">{{ t('skills.summary.highSeverity') }}</div>
        <div class="summary-card__value is-danger">{{ highSeverityCount }}</div>
      </div>
      <div class="summary-card">
        <div class="summary-card__label">{{ t('skills.summary.withFixedVersion') }}</div>
        <div class="summary-card__value is-success">{{ fixedVersionCount }}</div>
      </div>
      <div class="summary-card">
        <div class="summary-card__label">{{ t('skills.summary.dataSource') }}</div>
        <div class="summary-card__value summary-card__value--small">Console API</div>
      </div>
    </section>

    <div class="workspace">
      <section class="panel info-panel">
        <div class="panel__title">{{ t('skills.runtimeNoticeTitle') }}</div>
        <div class="panel__desc">{{ t('skills.runtimeNoticeDesc') }}</div>
        <div class="notice-list">
          <div class="notice-item">{{ t('skills.notice.binaryManaged') }}</div>
          <div class="notice-item">{{ t('skills.notice.workerManaged') }}</div>
          <div class="notice-item">{{ t('skills.notice.onlyVulnDb') }}</div>
        </div>
      </section>

      <section class="panel data-panel">
        <div class="panel__toolbar">
          <div>
            <div class="panel__title">{{ t('skills.vulnerabilityDb') }}</div>
            <div class="panel__desc">{{ t('skills.vulnerabilityRecords', { count: vulnerabilityTotal }) }}</div>
          </div>
          <el-input v-model="keyword" :placeholder="t('skills.search')" clearable class="toolbar-search" />
        </div>

        <EmptyState
          v-if="!loading && filteredVulnerabilities.length === 0"
          :title="t('skills.noVulnerabilities')"
          :description="t('skills.noVulnerabilitiesDesc')"
        />

        <el-table v-else :data="filteredVulnerabilities" class="github-table" v-loading="loading">
          <el-table-column prop="id" :label="t('skills.id')" min-width="180" />
          <el-table-column :label="t('skills.package')" min-width="260">
            <template #default="{ row }">
              {{ row.group }}:{{ row.artifact }}
            </template>
          </el-table-column>
          <el-table-column prop="versionRange" :label="t('skills.affectedVersions')" min-width="180" />
          <el-table-column prop="severity" :label="t('skills.severity')" width="120" />
          <el-table-column prop="fixedVersion" :label="t('skills.fixedVersion')" width="140" />
          <el-table-column prop="title" :label="t('skills.titleLabel')" min-width="260" />
        </el-table>
      </section>
    </div>

    <el-dialog
      v-model="importDialogVisible"
      :title="t('skills.importDatabase')"
      width="760px"
      class="github-dialog"
    >
      <el-input
        v-model="importText"
        type="textarea"
        :rows="16"
        spellcheck="false"
        placeholder='{"items":[{"id":"CVE-2024-DEMO","group":"com.demo","artifact":"demo-sdk","versionRange":"<=1.0.0","severity":"high","title":"Demo vulnerability"}]}'
      />
      <template #footer>
        <el-button @click="importDialogVisible = false">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" :loading="importLoading" @click="submitImport">{{ t('common.import') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import EmptyState from '@/components/common/EmptyState.vue'
import PageHeader from '@/components/common/PageHeader.vue'
import { useI18n } from '@/composables/useI18n'
import {
  getVulnerabilityList,
  importVulnerabilities,
  type VulnerabilityImportRequest,
  type VulnerabilityItem,
} from '@/api/vulnerability'

const { t } = useI18n()
const loading = ref(false)
const importLoading = ref(false)
const importDialogVisible = ref(false)
const vulnerabilityList = ref<VulnerabilityItem[]>([])
const vulnerabilityTotal = ref(0)
const importText = ref('')
const keyword = ref('')

const filteredVulnerabilities = computed(() => {
  const value = keyword.value.trim().toLowerCase()
  if (!value) return vulnerabilityList.value
  return vulnerabilityList.value.filter((item) => {
    return [
      item.id,
      item.group,
      item.artifact,
      item.title,
      item.severity,
    ].some(field => String(field || '').toLowerCase().includes(value))
  })
})

const highSeverityCount = computed(() =>
  vulnerabilityList.value.filter(item => ['high', 'critical'].includes(String(item.severity || '').toLowerCase())).length,
)

const fixedVersionCount = computed(() =>
  vulnerabilityList.value.filter(item => Boolean(item.fixedVersion)).length,
)

async function loadData() {
  loading.value = true
  try {
    const res = await getVulnerabilityList()
    vulnerabilityList.value = res.data.items || []
    vulnerabilityTotal.value = res.data.total || 0
  } finally {
    loading.value = false
  }
}

function openImportDialog() {
  importText.value = JSON.stringify({
    items: [
      {
        id: 'CVE-2024-DEMO',
        group: 'com.demo',
        artifact: 'demo-sdk',
        versionRange: '<=1.0.0',
        cve: 'CVE-2024-DEMO',
        title: 'Demo vulnerability',
        severity: 'high',
        description: 'Example vulnerability used for local verification.',
        fixedVersion: '1.0.1',
        source: 'console-demo',
      },
    ],
  }, null, 2)
  importDialogVisible.value = true
}

async function submitImport() {
  let payload: VulnerabilityImportRequest
  try {
    payload = JSON.parse(importText.value)
  } catch {
    ElMessage.error(t('skills.invalidJson'))
    return
  }

  importLoading.value = true
  try {
    const res = await importVulnerabilities(payload)
    ElMessage.success(t('skills.importSuccess', { count: res.data.imported }))
    importDialogVisible.value = false
    await loadData()
  } finally {
    importLoading.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.assets-page { color: #c9d1d9; }
.summary-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}
.summary-card,
.panel {
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 16px;
}
.summary-card { padding: 18px; }
.summary-card__label { font-size: 12px; color: #8b949e; }
.summary-card__value { margin-top: 8px; font-size: 28px; font-weight: 700; color: #f0f6fc; }
.summary-card__value.is-danger { color: #f85149; }
.summary-card__value.is-success { color: #3fb950; }
.summary-card__value--small { font-size: 18px; }
.workspace {
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  gap: 20px;
}
.panel { padding: 20px; }
.panel__toolbar {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
  margin-bottom: 16px;
}
.panel__title { color: #f0f6fc; font-weight: 700; }
.panel__desc { margin-top: 6px; color: #8b949e; font-size: 13px; line-height: 1.6; }
.notice-list { display: grid; gap: 12px; margin-top: 18px; }
.notice-item {
  padding: 14px;
  border-radius: 12px;
  background: #0d1117;
  border: 1px solid #30363d;
  color: #c9d1d9;
  line-height: 1.6;
}
.toolbar-search { width: 280px; }
:deep(.toolbar-search .el-input__wrapper),
:deep(.github-dialog .el-textarea__inner) {
  background: #0d1117;
  box-shadow: none;
  border: 1px solid #30363d;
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
:deep(.github-dialog .el-dialog) {
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 16px;
}
@media (max-width: 1100px) {
  .summary-strip,
  .workspace { grid-template-columns: 1fr; }
  .panel__toolbar { flex-direction: column; }
  .toolbar-search { width: 100%; }
}
</style>
