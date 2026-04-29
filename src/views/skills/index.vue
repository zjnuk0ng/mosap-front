<template>
  <div class="skills-page">
    <PageHeader :title="t('skills.title')" :description="t('skills.description')">
      <template #actions>
        <el-button @click="loadSkills">{{ t('common.refresh') }}</el-button>
        <el-button type="primary" @click="openImportDialog">{{ t('skills.importSkill') }}</el-button>
      </template>
    </PageHeader>

    <section class="summary-strip">
      <div class="summary-card">
        <div class="summary-card__label">{{ t('skills.summary.totalSkills') }}</div>
        <div class="summary-card__value">{{ skillList.length }}</div>
      </div>
      <div class="summary-card">
        <div class="summary-card__label">{{ t('skills.summary.configurableSkills') }}</div>
        <div class="summary-card__value is-info">{{ configurableCount }}</div>
      </div>
      <div class="summary-card">
        <div class="summary-card__label">{{ t('skills.summary.loadedSkills') }}</div>
        <div class="summary-card__value is-success">{{ skillList.length }}</div>
      </div>
      <div class="summary-card">
        <div class="summary-card__label">{{ t('skills.loadedFromBackend') }}</div>
        <div class="summary-card__value summary-card__value--small">Runtime API</div>
      </div>
    </section>

    <div class="panel">
      <div class="panel__toolbar">
        <el-input v-model="keyword" :placeholder="t('skills.search')" clearable class="toolbar-search" />
      </div>

      <EmptyState
        v-if="!loading && filteredList.length === 0"
        :title="t('skills.noSkills')"
        :description="t('skills.noSkillsDesc')"
      />

      <el-table v-else :data="filteredList" class="github-table" v-loading="loading">
        <el-table-column prop="id" label="ID" min-width="180" />
        <el-table-column prop="name" :label="t('skills.libraryTitle')" min-width="200" />
        <el-table-column prop="version" :label="t('skills.version')" width="100" />
        <el-table-column prop="runtime" :label="t('skills.runtime')" width="120" />
        <el-table-column prop="stage" :label="t('skills.stage')" width="140" />
        <el-table-column prop="description" :label="t('tasks.descriptionLabel')" min-width="260" show-overflow-tooltip />
        <el-table-column :label="t('tasks.actions')" width="160" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">{{ t('tasks.detail') }}</el-button>
            <el-popconfirm
              :title="t('skills.deleteSkillConfirm', { name: row.name })"
              @confirm="handleDelete(row)"
            >
              <template #reference>
                <el-button link type="danger">{{ t('common.delete') }}</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-drawer v-model="drawerVisible" :title="t('skills.detailTitle')" size="720px" class="github-drawer">
      <template v-if="currentSkill">
        <div class="detail-section">
          <div class="detail-section__title">{{ t('skills.libraryTitle') }}</div>
          <div class="detail-grid">
            <div class="detail-item"><span>ID</span><strong>{{ currentSkill.id }}</strong></div>
            <div class="detail-item"><span>{{ t('skills.version') }}</span><strong>{{ currentSkill.version }}</strong></div>
            <div class="detail-item"><span>{{ t('skills.runtime') }}</span><strong>{{ currentSkill.runtime }}</strong></div>
            <div class="detail-item"><span>{{ t('skills.stage') }}</span><strong>{{ currentSkill.stage || '-' }}</strong></div>
            <div class="detail-item detail-item--full">
              <span>{{ t('tasks.descriptionLabel') }}</span>
              <strong>{{ currentSkill.description || '-' }}</strong>
            </div>
          </div>
        </div>

        <div v-if="currentSkill.inputRequired && currentSkill.inputRequired.length" class="detail-section">
          <div class="detail-section__title">{{ t('skills.coverageTitle') }}</div>
          <div class="tag-list">
            <el-tag v-for="inp in currentSkill.inputRequired" :key="inp" type="info">{{ inp }}</el-tag>
          </div>
        </div>

        <div v-if="currentSkill.inputOptional && currentSkill.inputOptional.length" class="detail-section">
          <div class="detail-section__title">{{ t('skills.optionalInputTitle') }}</div>
          <div class="tag-list">
            <el-tag v-for="inp in currentSkill.inputOptional" :key="inp" type="info" effect="plain">{{ inp }}</el-tag>
          </div>
        </div>

        <div v-if="currentSkill.configSchema && currentSkill.configSchema.length" class="detail-section">
          <div class="detail-section__title">{{ t('skills.configTitle') }}</div>
          <el-table :data="currentSkill.configSchema" class="github-table">
            <el-table-column prop="key" :label="t('skills.configKey')" min-width="160" />
            <el-table-column prop="type" :label="t('skills.configType')" width="100" />
            <el-table-column :label="t('skills.configRequired')" width="80">
              <template #default="{ row }">
                {{ row.required ? t('skills.yes') : t('skills.no') }}
              </template>
            </el-table-column>
            <el-table-column prop="description" :label="t('skills.configDescription')" min-width="200" />
          </el-table>
        </div>
      </template>
    </el-drawer>

    <el-dialog v-model="importDialogVisible" :title="t('skills.importSkillDialogTitle')" width="500px" class="github-dialog">
      <el-form label-position="top">
        <el-form-item :label="t('skills.skillManifest')">
          <input type="file" accept=".yaml,.yml,.json" @change="onManifestChange" class="file-input" />
          <div class="upload-tip">{{ manifestFile ? manifestFile.name : t('skills.noFileSelected') }}</div>
        </el-form-item>
        <el-form-item :label="t('skills.skillBinary')">
          <input type="file" @change="onBinaryChange" class="file-input" />
          <div class="upload-tip">{{ binaryFile ? binaryFile.name : t('skills.noFileSelected') }}</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="importDialogVisible = false">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" :loading="importing" @click="submitImport">{{ t('common.import') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import PageHeader from '@/components/common/PageHeader.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { useI18n } from '@/composables/useI18n'
import { getSkillList, importSkill, deleteSkill, type SkillItem } from '@/api/skill'

const { t } = useI18n()
const loading = ref(false)
const importing = ref(false)
const skillList = ref<SkillItem[]>([])
const keyword = ref('')
const drawerVisible = ref(false)
const importDialogVisible = ref(false)
const currentSkill = ref<SkillItem | null>(null)
const manifestFile = ref<File | null>(null)
const binaryFile = ref<File | null>(null)

const filteredList = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  if (!kw) return skillList.value
  return skillList.value.filter((item) =>
    [item.id, item.name, item.description, item.stage].some(
      (f) => String(f || '').toLowerCase().includes(kw),
    ),
  )
})

const configurableCount = computed(() =>
  skillList.value.filter((s) => s.configSchema && s.configSchema.length > 0).length,
)

async function loadSkills() {
  loading.value = true
  try {
    const res = await getSkillList()
    skillList.value = res.data.items || []
  } finally {
    loading.value = false
  }
}

function openDetail(skill: SkillItem) {
  currentSkill.value = skill
  drawerVisible.value = true
}

function openImportDialog() {
  manifestFile.value = null
  binaryFile.value = null
  importDialogVisible.value = true
}

function onManifestChange(e: Event) {
  const input = e.target as HTMLInputElement
  manifestFile.value = input.files?.[0] ?? null
}

function onBinaryChange(e: Event) {
  const input = e.target as HTMLInputElement
  binaryFile.value = input.files?.[0] ?? null
}

async function submitImport() {
  if (!manifestFile.value || !binaryFile.value) {
    ElMessage.error(t('skills.selectSkillFiles'))
    return
  }
  importing.value = true
  try {
    const formData = new FormData()
    formData.append('manifest', manifestFile.value)
    formData.append('binary', binaryFile.value)
    const res = await importSkill(formData)
    ElMessage.success(t('skills.skillImportSuccess', { name: res.data.name }))
    importDialogVisible.value = false
    await loadSkills()
  } finally {
    importing.value = false
  }
}

async function handleDelete(skill: SkillItem) {
  await deleteSkill(skill.id)
  ElMessage.success(t('skills.deleteSkillSuccess', { name: skill.name }))
  await loadSkills()
}

onMounted(() => {
  loadSkills()
})
</script>

<style scoped>
.skills-page { color: #c9d1d9; }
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
.summary-card__value.is-success { color: #3fb950; }
.summary-card__value.is-info { color: #58a6ff; }
.summary-card__value--small { font-size: 18px; }
.panel { overflow: hidden; }
.panel__toolbar {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border-bottom: 1px solid #30363d;
}
.toolbar-search { width: 360px; }
.detail-section { margin-bottom: 24px; }
.detail-section__title {
  margin-bottom: 12px;
  font-size: 15px;
  font-weight: 700;
  color: #f0f6fc;
}
.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.detail-item {
  padding: 12px;
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 12px;
}
.detail-item--full { grid-column: 1 / -1; }
.detail-item span {
  display: block;
  margin-bottom: 6px;
  font-size: 12px;
  color: #8b949e;
}
.detail-item strong {
  color: #f0f6fc;
  font-size: 13px;
  word-break: break-all;
}
.tag-list { display: flex; flex-wrap: wrap; gap: 8px; }
.file-input { width: 100%; margin-bottom: 4px; }
.upload-tip { font-size: 12px; color: #8b949e; }
:deep(.toolbar-search .el-input__wrapper) {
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
:deep(.github-drawer .el-drawer) { background: #161b22; }
:deep(.github-drawer .el-drawer__header) {
  margin-bottom: 0;
  border-bottom: 1px solid #30363d;
  color: #f0f6fc;
  padding: 16px 20px;
}
:deep(.github-drawer .el-drawer__body) { padding: 20px; }
:deep(.github-dialog .el-dialog) {
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 16px;
}
:deep(.github-dialog .el-dialog__title),
:deep(.github-dialog .el-dialog__body),
:deep(.github-dialog .el-form-item__label) {
  color: #f0f6fc;
}
@media (max-width: 1100px) {
  .summary-strip,
  .detail-grid { grid-template-columns: 1fr; }
  .toolbar-search { width: 100%; }
}
</style>
