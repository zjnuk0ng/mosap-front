<template>
  <div class="workflow-page">
    <PageHeader :title="t('gateSettings.title')" :description="t('gateSettings.description')">
      <template #actions>
        <el-button @click="loadData">{{ t('common.refresh') }}</el-button>
        <el-button type="primary" @click="openCreateDialog">{{ t('gateSettings.createWorkflow') }}</el-button>
      </template>
    </PageHeader>

    <section class="summary-strip">
      <div class="summary-card">
        <div class="summary-card__label">{{ t('gateSettings.summary.totalWorkflows') }}</div>
        <div class="summary-card__value">{{ workflowList.length }}</div>
      </div>
      <div class="summary-card">
        <div class="summary-card__label">{{ t('gateSettings.summary.enabledWorkflows') }}</div>
        <div class="summary-card__value is-success">{{ enabledCount }}</div>
      </div>
      <div class="summary-card">
        <div class="summary-card__label">{{ t('gateSettings.summary.referencedSkills') }}</div>
        <div class="summary-card__value is-info">{{ referencedSkillCount }}</div>
      </div>
      <div class="summary-card">
        <div class="summary-card__label">{{ t('gateSettings.summary.runtimeSkills') }}</div>
        <div class="summary-card__value">{{ skillList.length }}</div>
      </div>
    </section>

    <div class="workspace">
      <div class="panel list-panel">
        <div class="panel__header">
          <div class="panel__title">{{ t('gateSettings.workflowLibrary') }}</div>
          <div class="panel__desc">{{ t('gateSettings.workflowLibraryDesc') }}</div>
        </div>

        <EmptyState
          v-if="!loading && workflowList.length === 0"
          :title="t('gateSettings.noWorkflows')"
          :description="t('gateSettings.noWorkflowsDesc')"
        />

        <div v-else class="workflow-list" v-loading="loading">
          <div
            v-for="wf in workflowList"
            :key="wf.id"
            class="workflow-card"
            :class="{ 'is-selected': selectedWorkflow?.id === wf.id }"
            @click="selectWorkflow(wf)"
          >
            <div class="workflow-card__header">
              <span class="workflow-card__name">{{ wf.name }}</span>
              <el-tag :type="wf.enabled ? 'success' : 'info'" size="small" effect="plain">
                {{ wf.enabled ? t('gateSettings.enabled') : t('gateSettings.disabled') }}
              </el-tag>
            </div>
            <div class="workflow-card__desc">{{ wf.description || t('gateSettings.noDescription') }}</div>
            <div class="workflow-card__meta">
              {{ wf.steps.length }} {{ t('gateSettings.skillsCount') }}
            </div>
          </div>
        </div>
      </div>

      <div class="panel detail-panel">
        <template v-if="selectedWorkflow">
          <div class="panel__header panel__header--actions">
            <div>
              <div class="panel__title">{{ selectedWorkflow.name }}</div>
              <div class="panel__desc">{{ selectedWorkflow.description || t('gateSettings.noDescription') }}</div>
            </div>
            <div class="detail-actions">
              <el-button size="small" @click="openEditDialog(selectedWorkflow)">{{ t('gateSettings.editWorkflow') }}</el-button>
              <el-popconfirm
                :title="t('gateSettings.deleteWorkflowConfirm', { name: selectedWorkflow.name })"
                @confirm="handleDelete(selectedWorkflow)"
              >
                <template #reference>
                  <el-button size="small" type="danger">{{ t('common.delete') }}</el-button>
                </template>
              </el-popconfirm>
            </div>
          </div>

          <div class="steps-section">
            <div class="steps-title">{{ t('gateSettings.skillBindings') }}</div>
            <EmptyState
              v-if="selectedWorkflow.steps.length === 0"
              :title="t('gateSettings.noBindings')"
              :description="t('gateSettings.noBindingsDesc')"
            />
            <div v-else class="steps-list">
              <div v-for="(step, idx) in selectedWorkflow.steps" :key="idx" class="step-card">
                <div class="step-card__index">{{ String(idx + 1).padStart(2, '0') }}</div>
                <div class="step-card__body">
                  <div class="step-card__skill">{{ step.skillId }}</div>
                  <div class="step-card__meta">
                    <span v-if="step.skillVersion">v{{ step.skillVersion }}</span>
                    <span v-if="step.timeoutSec">{{ step.timeoutSec }}s</span>
                    <el-tag :type="step.enabled ? 'success' : 'info'" size="small" effect="plain">
                      {{ step.enabled ? t('gateSettings.enabled') : t('gateSettings.disabled') }}
                    </el-tag>
                  </div>
                  <div v-if="step.config && Object.keys(step.config).length" class="step-card__config">
                    <code>{{ JSON.stringify(step.config, null, 2) }}</code>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>

        <EmptyState
          v-else
          :title="t('gateSettings.workflowDetail')"
          :description="t('gateSettings.noWorkflowsDesc')"
        />
      </div>
    </div>

    <el-dialog
      v-model="dialogVisible"
      :title="editingWorkflow ? t('gateSettings.editWorkflowDialog') : t('gateSettings.createWorkflowDialog')"
      width="800px"
      class="github-dialog"
    >
      <el-form label-position="top" class="workflow-form">
        <div class="form-row">
          <el-form-item :label="t('gateSettings.workflowName')" required>
            <el-input v-model="form.name" />
          </el-form-item>
          <el-form-item :label="t('gateSettings.workflowDescription')">
            <el-input v-model="form.description" />
          </el-form-item>
        </div>

        <div class="steps-editor">
          <div class="steps-editor__header">
            <span class="steps-editor__title">{{ t('gateSettings.skillBindings') }}</span>
            <el-button size="small" @click="addStep">{{ t('gateSettings.addSkill') }}</el-button>
          </div>

          <div v-if="form.steps.length === 0" class="steps-empty">
            {{ t('gateSettings.noBindingsDesc') }}
          </div>

          <div v-else class="steps-form-list">
            <div v-for="(step, idx) in form.steps" :key="idx" class="step-form-card">
              <div class="step-form-card__header">
                <span>{{ t('gateSettings.skillBinding', { index: idx + 1 }) }}</span>
                <div class="step-form-card__controls">
                  <el-switch v-model="step.enabled" size="small" />
                  <el-button link type="danger" @click="removeStep(idx)">{{ t('common.delete') }}</el-button>
                </div>
              </div>
              <div class="step-form-card__body">
                <el-form-item :label="t('gateSettings.skill')">
                  <el-select v-model="step.skillId" filterable :placeholder="t('gateSettings.skillRequired')" class="full-width">
                    <el-option
                      v-for="skill in skillList"
                      :key="skill.id"
                      :label="`${skill.name} (${skill.id})`"
                      :value="skill.id"
                    />
                  </el-select>
                </el-form-item>
                <div class="step-row">
                  <el-form-item :label="t('skills.version')">
                    <el-input v-model="step.skillVersion" placeholder="latest" />
                  </el-form-item>
                  <el-form-item :label="t('tasks.timeoutSec')">
                    <el-input-number v-model="step.timeoutSec" :min="0" :step="30" controls-position="right" class="full-width" />
                  </el-form-item>
                </div>
                <el-form-item :label="t('gateSettings.skillConfig')">
                  <el-input
                    v-model="step.configText"
                    type="textarea"
                    :rows="3"
                    placeholder="{}"
                    spellcheck="false"
                  />
                </el-form-item>
              </div>
            </div>
          </div>
        </div>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" :loading="saving" @click="submitForm">{{ t('common.save') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import PageHeader from '@/components/common/PageHeader.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { useI18n } from '@/composables/useI18n'
import {
  getWorkflowList,
  createWorkflow,
  updateWorkflow,
  deleteWorkflow,
  type WorkflowItem,
} from '@/api/workflow'
import { getSkillList, type SkillItem } from '@/api/skill'

const { t } = useI18n()
const loading = ref(false)
const saving = ref(false)
const workflowList = ref<WorkflowItem[]>([])
const skillList = ref<SkillItem[]>([])
const selectedWorkflow = ref<WorkflowItem | null>(null)
const dialogVisible = ref(false)
const editingWorkflow = ref<WorkflowItem | null>(null)

interface StepFormItem {
  skillId: string
  skillVersion: string
  timeoutSec: number | undefined
  enabled: boolean
  configText: string
}

const form = reactive<{ name: string; description: string; steps: StepFormItem[] }>({
  name: '',
  description: '',
  steps: [],
})

const enabledCount = computed(() => workflowList.value.filter((w) => w.enabled).length)
const referencedSkillCount = computed(() => {
  const ids = new Set<string>()
  workflowList.value.forEach((w) => w.steps.forEach((s) => ids.add(s.skillId)))
  return ids.size
})

async function loadData() {
  loading.value = true
  try {
    const [wfRes, skillRes] = await Promise.all([getWorkflowList(), getSkillList()])
    workflowList.value = wfRes.data.items || []
    skillList.value = skillRes.data.items || []
    if (selectedWorkflow.value) {
      const updated = workflowList.value.find((w) => w.id === selectedWorkflow.value!.id)
      selectedWorkflow.value = updated || null
    }
  } finally {
    loading.value = false
  }
}

function selectWorkflow(wf: WorkflowItem) {
  selectedWorkflow.value = wf
}

function addStep() {
  form.steps.push({ skillId: '', skillVersion: '', timeoutSec: undefined, enabled: true, configText: '' })
}

function removeStep(idx: number) {
  form.steps.splice(idx, 1)
}

function resetForm() {
  form.name = ''
  form.description = ''
  form.steps = []
}

function openCreateDialog() {
  editingWorkflow.value = null
  resetForm()
  addStep()
  dialogVisible.value = true
}

function openEditDialog(wf: WorkflowItem) {
  editingWorkflow.value = wf
  form.name = wf.name
  form.description = wf.description || ''
  form.steps = wf.steps.map((s) => ({
    skillId: s.skillId,
    skillVersion: s.skillVersion || '',
    timeoutSec: s.timeoutSec || undefined,
    enabled: s.enabled,
    configText: s.config && Object.keys(s.config).length ? JSON.stringify(s.config, null, 2) : '',
  }))
  dialogVisible.value = true
}

async function submitForm() {
  if (!form.name.trim()) {
    ElMessage.error(t('gateSettings.workflowNameRequired'))
    return
  }
  if (form.steps.length === 0) {
    ElMessage.error(t('gateSettings.workflowSkillsRequired'))
    return
  }
  for (const step of form.steps) {
    if (!step.skillId.trim()) {
      ElMessage.error(t('gateSettings.skillRequired'))
      return
    }
    if (step.configText.trim() && step.configText.trim() !== '{}') {
      try { JSON.parse(step.configText) } catch {
        ElMessage.error(t('gateSettings.invalidSkillConfig'))
        return
      }
    }
  }

  const steps = form.steps.map((s) => ({
    skillId: s.skillId.trim(),
    skillVersion: s.skillVersion.trim() || undefined,
    timeoutSec: s.timeoutSec || undefined,
    enabled: s.enabled,
    config: s.configText.trim() && s.configText.trim() !== '{}' ? JSON.parse(s.configText) : undefined,
  }))

  saving.value = true
  try {
    if (editingWorkflow.value) {
      await updateWorkflow(editingWorkflow.value.id, { name: form.name, description: form.description, steps })
    } else {
      await createWorkflow({ name: form.name, description: form.description, steps })
    }
    ElMessage.success(t('gateSettings.saveSuccess'))
    dialogVisible.value = false
    await loadData()
  } finally {
    saving.value = false
  }
}

async function handleDelete(wf: WorkflowItem) {
  await deleteWorkflow(wf.id)
  ElMessage.success(t('gateSettings.deleteSuccess'))
  if (selectedWorkflow.value?.id === wf.id) selectedWorkflow.value = null
  await loadData()
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.workflow-page { color: #c9d1d9; }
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
.workspace {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 20px;
}
.panel { overflow: hidden; }
.panel__header {
  padding: 18px 20px;
  border-bottom: 1px solid #30363d;
}
.panel__header--actions {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}
.panel__title { color: #f0f6fc; font-weight: 700; margin-bottom: 4px; }
.panel__desc { font-size: 13px; color: #8b949e; }
.detail-actions { display: flex; gap: 8px; flex-shrink: 0; }
.workflow-list { padding: 12px; display: grid; gap: 8px; }
.workflow-card {
  padding: 14px;
  border-radius: 12px;
  background: #0d1117;
  border: 1px solid #30363d;
  cursor: pointer;
  transition: border-color 0.18s;
}
.workflow-card:hover { border-color: #58a6ff55; }
.workflow-card.is-selected { border-color: #58a6ff; }
.workflow-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}
.workflow-card__name { color: #f0f6fc; font-weight: 600; font-size: 14px; }
.workflow-card__desc { font-size: 12px; color: #8b949e; margin-bottom: 6px; }
.workflow-card__meta { font-size: 12px; color: #58a6ff; }
.steps-section { padding: 18px 20px; }
.steps-title { color: #f0f6fc; font-weight: 700; margin-bottom: 14px; }
.steps-list { display: grid; gap: 10px; }
.step-card {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr);
  gap: 12px;
  padding: 14px;
  border-radius: 12px;
  background: #0d1117;
  border: 1px solid #30363d;
}
.step-card__index {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: linear-gradient(135deg, #58a6ff, #1f6feb);
  color: #0d1117;
  font-weight: 800;
  font-size: 13px;
}
.step-card__skill { color: #f0f6fc; font-weight: 600; margin-bottom: 6px; }
.step-card__meta { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; font-size: 12px; color: #8b949e; }
.step-card__config code {
  display: block;
  font-size: 11px;
  color: #8b949e;
  white-space: pre-wrap;
  word-break: break-all;
}
.workflow-form { display: grid; gap: 12px; }
.form-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.steps-editor {
  border: 1px solid #30363d;
  border-radius: 12px;
  overflow: hidden;
}
.steps-editor__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #0d1117;
  border-bottom: 1px solid #30363d;
}
.steps-editor__title { color: #f0f6fc; font-weight: 600; }
.steps-empty { padding: 24px; text-align: center; color: #8b949e; font-size: 13px; }
.steps-form-list { padding: 12px; display: grid; gap: 12px; }
.step-form-card {
  border: 1px solid #30363d;
  border-radius: 10px;
  overflow: hidden;
}
.step-form-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background: #0d1117;
  border-bottom: 1px solid #30363d;
  color: #8b949e;
  font-size: 13px;
}
.step-form-card__controls { display: flex; align-items: center; gap: 10px; }
.step-form-card__body { padding: 14px; display: grid; gap: 8px; }
.step-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.full-width { width: 100%; }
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
:deep(.github-dialog .el-input__wrapper),
:deep(.github-dialog .el-select__wrapper),
:deep(.github-dialog .el-textarea__inner),
:deep(.github-dialog .el-input-number .el-input__wrapper) {
  background: #0d1117;
  box-shadow: none;
  border: 1px solid #30363d;
}
@media (max-width: 1100px) {
  .summary-strip,
  .workspace,
  .form-row,
  .step-row { grid-template-columns: 1fr; }
}
</style>
