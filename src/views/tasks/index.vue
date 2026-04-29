<template>
  <div class="tasks-page">
    <PageHeader :title="t('tasks.title')" :description="t('tasks.description')">
      <template #actions>
        <el-button @click="loadTasks">{{ t('common.refresh') }}</el-button>
        <el-button type="primary" @click="openCreateDialog">{{ t('tasks.createTask') }}</el-button>
      </template>
    </PageHeader>

    <section class="summary-strip">
      <div class="summary-card">
        <div class="summary-card__label">{{ t('tasks.summary.total') }}</div>
        <div class="summary-card__value">{{ list.length }}</div>
      </div>
      <div class="summary-card">
        <div class="summary-card__label">{{ t('tasks.summary.queued') }}</div>
        <div class="summary-card__value is-warn">{{ queuedCount }}</div>
      </div>
      <div class="summary-card">
        <div class="summary-card__label">{{ t('tasks.summary.running') }}</div>
        <div class="summary-card__value is-warn">{{ runningCount }}</div>
      </div>
      <div class="summary-card">
        <div class="summary-card__label">{{ t('tasks.summary.finished') }}</div>
        <div class="summary-card__value is-success">{{ finishedCount }}</div>
      </div>
    </section>

    <div class="panel">
      <div class="panel__toolbar">
        <div class="toolbar-left">
          <el-input v-model="filters.keyword" :placeholder="t('tasks.search')" clearable class="toolbar-search" />
        </div>

        <div class="toolbar-right">
          <el-select v-model="filters.status" :placeholder="t('tasks.status')" clearable class="toolbar-select">
            <el-option label="CREATED" value="CREATED" />
            <el-option label="UPLOADED" value="UPLOADED" />
            <el-option label="QUEUED" value="QUEUED" />
            <el-option label="RUNNING" value="RUNNING" />
            <el-option label="FINISHED" value="FINISHED" />
            <el-option label="FAILED" value="FAILED" />
          </el-select>

          <el-select v-model="filters.finalResult" :placeholder="t('tasks.result')" clearable class="toolbar-select">
            <el-option label="PASS" value="PASS" />
            <el-option label="WARN" value="WARN" />
            <el-option label="BLOCK" value="BLOCK" />
          </el-select>
        </div>
      </div>

      <EmptyState
        v-if="!loading && filteredList.length === 0"
        :title="t('tasks.noTasks')"
        :description="t('tasks.noTasksDesc')"
      />

      <el-table v-else :data="pagedList" class="github-table" v-loading="loading">
        <el-table-column prop="taskId" label="Task ID" min-width="220" />
        <el-table-column prop="name" :label="t('tasks.taskName')" min-width="180" />
        <el-table-column prop="skillId" :label="t('tasks.skillId')" min-width="160" />
        <el-table-column prop="workflowRunId" :label="t('tasks.workflowRunId')" min-width="220" />
        <el-table-column prop="projectId" :label="t('tasks.project')" min-width="180" />
        <el-table-column prop="createdAt" :label="t('tasks.createdAt')" min-width="180" />
        <el-table-column :label="t('tasks.status')" width="120">
          <template #default="{ row }">
            <StatusTag :type="row.status" />
          </template>
        </el-table-column>
        <el-table-column :label="t('tasks.result')" width="110">
          <template #default="{ row }">
            <StatusTag :type="row.finalResult || row.status" />
          </template>
        </el-table-column>
        <el-table-column :label="t('tasks.actions')" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :disabled="!canQueueTask(row)" @click="queueTask(row)">
              {{ t('tasks.queueTask') }}
            </el-button>
            <el-button link type="primary" @click="openDetail(row)">{{ t('tasks.detail') }}</el-button>
            <el-button link type="primary" :disabled="row.status !== 'FINISHED'" @click="openReport(row)">
              {{ t('tasks.report') }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="panel__pagination">
        <el-pagination
          background
          layout="prev, pager, next, total"
          :current-page="pagination.page"
          :page-size="pagination.pageSize"
          :total="filteredList.length"
          @current-change="handlePageChange"
        />
      </div>
    </div>

    <el-drawer v-model="drawerVisible" :title="t('tasks.taskDetail')" size="860px" class="github-drawer" @closed="stopLogPoll(); stopTaskPoll()">
      <template v-if="currentTask">
        <div class="detail-section">
          <div class="detail-section__title">{{ t('tasks.detailBasic') }}</div>
          <div class="detail-grid">
            <div class="detail-item"><span>Task ID</span><strong>{{ currentTask.taskId }}</strong></div>
            <div class="detail-item"><span>{{ t('tasks.taskName') }}</span><strong>{{ currentTask.name || '-' }}</strong></div>
            <div class="detail-item"><span>{{ t('tasks.descriptionLabel') }}</span><strong>{{ currentTask.description || '-' }}</strong></div>
            <div class="detail-item"><span>{{ t('tasks.taskCycle') }}</span><strong>{{ currentTask.cycle || '-' }}</strong></div>
            <div class="detail-item"><span>{{ t('tasks.buildType') }}</span><strong>{{ currentTask.buildType || '-' }}</strong></div>
            <div class="detail-item"><span>{{ t('tasks.artifactType') }}</span><strong>{{ currentTask.artifactType || '-' }}</strong></div>
          </div>
        </div>

        <div class="detail-section">
          <div class="detail-section__title">{{ t('tasks.detailExecution') }}</div>
          <div class="detail-grid">
            <div class="detail-item"><span>{{ t('tasks.workflowId') }}</span><strong>{{ currentTask.workflowId || '-' }}</strong></div>
            <div class="detail-item"><span>{{ t('tasks.workflowRunId') }}</span><strong>{{ currentTask.workflowRunId || '-' }}</strong></div>
            <div class="detail-item"><span>{{ t('tasks.skillId') }}</span><strong>{{ currentTask.skillId || '-' }}</strong></div>
            <div class="detail-item"><span>{{ t('tasks.skillVersion') }}</span><strong>{{ currentTask.skillVersion || '-' }}</strong></div>
            <div class="detail-item"><span>{{ t('tasks.status') }}</span><strong>{{ currentTask.status }}</strong></div>
            <div class="detail-item"><span>{{ t('tasks.result') }}</span><strong>{{ currentTask.finalResult || '-' }}</strong></div>
            <div class="detail-item"><span>{{ t('tasks.lastExecutedAt') }}</span><strong>{{ currentTask.lastExecutedAt || '-' }}</strong></div>
          </div>
        </div>

        <div class="detail-section">
          <div class="detail-section__title">{{ t('tasks.detailSource') }}</div>
          <div class="detail-grid">
            <div class="detail-item detail-item--full">
              <span>{{ t('tasks.gitRepoUrl') }}</span>
              <strong>{{ currentTask.repositoryUrl || '-' }}</strong>
            </div>
            <div class="detail-item"><span>{{ t('tasks.branch') }}</span><strong>{{ currentTask.branch || '-' }}</strong></div>
            <div class="detail-item"><span>{{ t('tasks.commitId') }}</span><strong>{{ currentTask.commitId || '-' }}</strong></div>
          </div>
        </div>

        <!-- Skill Runs + Log Terminal -->
        <div class="detail-section" v-if="skillRuns.length > 0">
          <div class="detail-section__title">Skill Runs</div>
          <div class="skill-runs-list">
            <div
              v-for="run in skillRuns"
              :key="run.id"
              class="skill-run-item"
              :class="{ 'is-active': selectedRun?.id === run.id }"
              @click="selectRun(run)"
            >
              <div class="skill-run-step">Step {{ run.stepIndex + 1 }}</div>
              <div class="skill-run-info">
                <span class="skill-run-id">{{ run.skillId }}</span>
                <span class="skill-run-version">{{ run.skillVersion }}</span>
              </div>
              <div class="skill-run-status" :class="'status-' + run.status.toLowerCase()">
                {{ run.status }}
              </div>
            </div>
          </div>

          <div v-if="selectedRun" class="log-terminal-wrap">
            <div class="log-terminal-header">
              <span>{{ selectedRun.skillId }} — {{ selectedRun.id }}</span>
              <span v-if="selectedRun.errorMessage" class="log-error-msg">{{ selectedRun.errorMessage }}</span>
            </div>
            <pre class="log-terminal" ref="logTerminalEl">{{ logContent || '(no output yet)' }}</pre>
          </div>
        </div>
      </template>
    </el-drawer>

    <el-dialog v-model="createDialogVisible" :title="t('tasks.createTaskDialog')" width="760px" class="github-dialog">
      <el-form label-position="top" class="task-form">
        <div class="detail-grid">
          <el-form-item :label="t('tasks.taskName')">
            <el-input v-model="createForm.name" />
          </el-form-item>
          <el-form-item :label="t('tasks.taskCycle')">
            <el-select v-model="createForm.cycle">
              <el-option :label="t('tasks.cycleSingle')" value="single" />
              <el-option :label="t('tasks.cyclePermanent')" value="permanent" />
              <el-option :label="t('tasks.cycleTimed')" value="timed" />
            </el-select>
          </el-form-item>
        </div>

        <el-form-item :label="t('tasks.descriptionLabel')">
          <el-input v-model="createForm.description" type="textarea" :rows="3" />
        </el-form-item>

        <el-form-item :label="t('tasks.workflowId')">
          <el-select
            v-model="createForm.workflowId"
            :placeholder="t('tasks.workflowIdPlaceholder')"
            clearable
            class="full-width"
          >
            <el-option
              v-for="wf in workflowList"
              :key="wf.id"
              :label="wf.name"
              :value="wf.id"
            >
              <span>{{ wf.name }}</span>
              <span style="float:right;font-size:12px;color:#8b949e;margin-left:12px">{{ wf.steps.length }} steps</span>
            </el-option>
          </el-select>
        </el-form-item>

        <div class="detail-grid">
          <el-form-item :label="t('tasks.buildType')">
            <el-select v-model="createForm.buildType">
              <el-option label="release" value="release" />
              <el-option label="debug" value="debug" />
            </el-select>
          </el-form-item>
          <el-form-item :label="t('tasks.artifactType')">
            <el-select v-model="createForm.artifactType">
              <el-option label="apk" value="apk" />
              <el-option label="aab" value="aab" />
            </el-select>
          </el-form-item>
        </div>

        <div class="detail-grid">
          <el-form-item v-if="createForm.cycle === 'timed'" :label="t('tasks.scheduleExpression')">
            <el-input v-model="createForm.scheduleExpression" placeholder="0 0 * * *" />
          </el-form-item>
          <el-form-item :label="t('tasks.timeoutSec')">
            <el-input-number v-model="createForm.timeoutSec" :min="0" :step="30" controls-position="right" class="full-width-number" />
          </el-form-item>
        </div>

        <div class="detail-grid">
          <el-form-item :label="t('tasks.gitRepoUrl')">
            <el-input v-model="createForm.repositoryUrl" placeholder="https://github.com/example/repo.git" />
          </el-form-item>
          <el-form-item :label="t('tasks.branch')">
            <el-input v-model="createForm.branch" :placeholder="t('tasks.optionalBranch')" />
          </el-form-item>
        </div>
      </el-form>

      <template #footer>
        <el-button @click="createDialogVisible = false">{{ t('common.cancel') }}</el-button>
        <el-button :loading="creating" @click="submitCreateTask(false)">{{ t('common.create') }}</el-button>
        <el-button type="primary" :loading="creating" @click="submitCreateTask(true)">{{ t('tasks.createAndQueue') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import PageHeader from '@/components/common/PageHeader.vue'
import StatusTag from '@/components/common/StatusTag.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { useI18n } from '@/composables/useI18n'
import {
  createTask,
  executeTask,
  getConsoleTaskDetail,
  getTaskList,
  getTaskSkillRuns,
  getSkillRunLog,
  type TaskItem,
  type SkillRunItem,
} from '@/api/task'
import { getWorkflowList, type WorkflowItem } from '@/api/workflow'

const { t } = useI18n()
const router = useRouter()
const loading = ref(false)
const creating = ref(false)
const queueingTaskId = ref('')
const list = ref<TaskItem[]>([])
const workflowList = ref<WorkflowItem[]>([])
const drawerVisible = ref(false)
const createDialogVisible = ref(false)
const currentTask = ref<TaskItem | null>(null)

// skill runs + log terminal
const skillRuns = ref<SkillRunItem[]>([])
const selectedRun = ref<SkillRunItem | null>(null)
const logContent = ref('')
const logTerminalEl = ref<HTMLElement | null>(null)
let logPollTimer: ReturnType<typeof setInterval> | null = null
let taskPollTimer: ReturnType<typeof setInterval> | null = null

const filters = reactive({
  keyword: '',
  status: '',
  finalResult: '',
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
})

const createForm = reactive({
  name: '',
  description: '',
  cycle: 'single' as 'single' | 'permanent' | 'timed',
  scheduleExpression: '',
  repositoryUrl: '',
  branch: '',
  buildType: 'release' as 'debug' | 'release',
  artifactType: 'apk' as 'apk' | 'aab',
  workflowId: '',
  timeoutSec: 300,
})

const filteredList = computed(() => {
  const keyword = filters.keyword.trim().toLowerCase()
  return list.value.filter((item) => {
    const keywordMatched =
      !keyword ||
      (item.taskId || '').toLowerCase().includes(keyword) ||
      (item.name || '').toLowerCase().includes(keyword) ||
      (item.skillId || '').toLowerCase().includes(keyword) ||
      (item.workflowRunId || '').toLowerCase().includes(keyword)

    const statusMatched = !filters.status || item.status === filters.status
    const resultMatched = !filters.finalResult || item.finalResult === filters.finalResult
    return keywordMatched && statusMatched && resultMatched
  })
})

const pagedList = computed(() => {
  const start = (pagination.page - 1) * pagination.pageSize
  return filteredList.value.slice(start, start + pagination.pageSize)
})

const queuedCount = computed(() => list.value.filter(item => item.status === 'QUEUED').length)
const runningCount = computed(() => list.value.filter(item => item.status === 'RUNNING').length)
const finishedCount = computed(() => list.value.filter(item => item.status === 'FINISHED').length)

function handlePageChange(page: number) {
  pagination.page = page
}

function canQueueTask(task: TaskItem) {
  return ['CREATED', 'UPLOADED', 'FAILED'].includes(task.status)
}

async function loadTasks() {
  loading.value = true
  try {
    const res = await getTaskList({ page: 1, pageSize: 100 })
    list.value = res.data.items || []
  } finally {
    loading.value = false
  }
}

async function loadWorkflows() {
  try {
    const res = await getWorkflowList(1, 100)
    workflowList.value = (res.data.items || []).filter((w) => w.enabled)
  } catch {
    // 忽略加载失败
  }
}

function openCreateDialog() {
  createDialogVisible.value = true
  loadWorkflows()
}

function resetCreateForm() {
  createForm.name = ''
  createForm.description = ''
  createForm.cycle = 'single'
  createForm.scheduleExpression = ''
  createForm.repositoryUrl = ''
  createForm.branch = ''
  createForm.buildType = 'release'
  createForm.artifactType = 'apk'
  createForm.workflowId = ''
  createForm.timeoutSec = 300
}

async function submitCreateTask(queueAfterCreate: boolean) {
  if (!createForm.name.trim()) {
    ElMessage.error(t('tasks.taskNameRequired'))
    return
  }
  if (createForm.cycle === 'timed' && !createForm.scheduleExpression.trim()) {
    ElMessage.error(t('tasks.scheduleRequired'))
    return
  }

  creating.value = true
  try {
    const res = await createTask({
      name: createForm.name.trim(),
      description: createForm.description.trim() || undefined,
      cycle: createForm.cycle,
      scheduleExpression: createForm.scheduleExpression.trim() || undefined,
      repositoryUrl: createForm.repositoryUrl.trim() || undefined,
      branch: createForm.branch.trim() || undefined,
      buildType: createForm.buildType,
      artifactType: createForm.artifactType,
      workflowId: createForm.workflowId || undefined,
      timeoutSec: createForm.timeoutSec || undefined,
    })

    if (queueAfterCreate) {
      const executeRes = await executeTask(res.data.taskId)
      ElMessage.success(t('tasks.queueSuccess', { taskId: executeRes.data.taskId }))
    } else {
      ElMessage.success(t('tasks.createSuccess', { taskId: res.data.taskId }))
    }

    createDialogVisible.value = false
    resetCreateForm()
    await loadTasks()
  } finally {
    creating.value = false
  }
}

async function queueTask(task: TaskItem) {
  queueingTaskId.value = task.taskId
  try {
    const res = await executeTask(task.taskId)
    ElMessage.success(t('tasks.queueSuccess', { taskId: res.data.taskId }))
    await loadTasks()
  } finally {
    queueingTaskId.value = ''
  }
}

async function openDetail(task: TaskItem) {
  drawerVisible.value = true
  currentTask.value = null
  skillRuns.value = []
  selectedRun.value = null
  logContent.value = ''
  stopLogPoll()
  stopTaskPoll()

  const detailRes = await getConsoleTaskDetail(task.taskId)
  currentTask.value = detailRes.data

  await loadSkillRuns(task.taskId)

  if (['QUEUED', 'RUNNING'].includes(detailRes.data.status)) {
    startTaskPoll(task.taskId)
  }
}

async function loadSkillRuns(taskId: string) {
  try {
    const res = await getTaskSkillRuns(taskId)
    skillRuns.value = res.data.items || []
    if (skillRuns.value.length > 0 && !selectedRun.value) {
      await selectRun(skillRuns.value[0])
    } else if (selectedRun.value) {
      const updated = skillRuns.value.find((r) => r.id === selectedRun.value!.id)
      if (updated) selectedRun.value = updated
      await fetchLog(selectedRun.value!.id)
    }
  } catch {
    // ignore
  }
}

async function selectRun(run: SkillRunItem) {
  selectedRun.value = run
  logContent.value = ''
  stopLogPoll()
  await fetchLog(run.id)
  if (run.status === 'RUNNING') {
    logPollTimer = setInterval(() => fetchLog(run.id), 2000)
  }
}

async function fetchLog(skillRunId: string) {
  try {
    const res = await getSkillRunLog(skillRunId)
    logContent.value = res.data.content || ''
    await nextTick()
    if (logTerminalEl.value) {
      logTerminalEl.value.scrollTop = logTerminalEl.value.scrollHeight
    }
  } catch {
    // ignore
  }
}

function stopLogPoll() {
  if (logPollTimer !== null) {
    clearInterval(logPollTimer)
    logPollTimer = null
  }
}

function stopTaskPoll() {
  if (taskPollTimer !== null) {
    clearInterval(taskPollTimer)
    taskPollTimer = null
  }
}

function startTaskPoll(taskId: string) {
  taskPollTimer = setInterval(async () => {
    try {
      const res = await getConsoleTaskDetail(taskId)
      currentTask.value = res.data
      await loadSkillRuns(taskId)
      if (!['QUEUED', 'RUNNING'].includes(res.data.status)) {
        stopTaskPoll()
      }
    } catch {
      stopTaskPoll()
    }
  }, 3000)
}

function openReport(task: TaskItem) {
  router.push({ name: 'TaskReport', params: { taskId: task.taskId } })
}

onMounted(() => {
  loadTasks()
  loadWorkflows()
})

onUnmounted(() => {
  stopLogPoll()
  stopTaskPoll()
})
</script>

<style scoped>
.tasks-page { color: #c9d1d9; }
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
.summary-card__value.is-warn { color: #d29922; }
.panel { overflow: hidden; }
.panel__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px;
  border-bottom: 1px solid #30363d;
}
.toolbar-left,
.toolbar-right { display: flex; align-items: center; gap: 12px; }
.toolbar-search { width: 340px; }
.toolbar-select { width: 150px; }
.panel__pagination {
  display: flex;
  justify-content: flex-end;
  padding: 16px;
  border-top: 1px solid #30363d;
}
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
.task-form { display: grid; gap: 12px; }
.full-width { width: 100%; }
.full-width-number { width: 100%; }
:deep(.toolbar-search .el-input__wrapper),
:deep(.toolbar-select .el-select__wrapper),
:deep(.github-dialog .el-input__wrapper),
:deep(.github-dialog .el-select__wrapper),
:deep(.github-dialog .el-textarea__inner),
:deep(.github-dialog .el-input-number),
:deep(.github-dialog .el-input-number .el-input__wrapper) {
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
}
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
  .panel__toolbar { flex-direction: column; align-items: stretch; }
  .toolbar-left,
  .toolbar-right { width: 100%; flex-wrap: wrap; }
  .toolbar-search,
  .toolbar-select { width: 100%; }
}
.skill-runs-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 12px;
}
.skill-run-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 10px;
  cursor: pointer;
  transition: border-color 0.15s;
}
.skill-run-item:hover { border-color: #58a6ff; }
.skill-run-item.is-active { border-color: #58a6ff; background: #111827; }
.skill-run-step {
  font-size: 12px;
  color: #8b949e;
  white-space: nowrap;
  min-width: 52px;
}
.skill-run-info {
  flex: 1;
  display: flex;
  gap: 8px;
  align-items: center;
  overflow: hidden;
}
.skill-run-id {
  font-size: 13px;
  color: #f0f6fc;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.skill-run-version {
  font-size: 12px;
  color: #8b949e;
  white-space: nowrap;
}
.skill-run-status {
  font-size: 12px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 20px;
  white-space: nowrap;
}
.status-pending   { background: #21262d; color: #8b949e; }
.status-running   { background: #1c3a5e; color: #58a6ff; }
.status-success   { background: #1a3a2a; color: #3fb950; }
.status-failed    { background: #3a1a1a; color: #f85149; }
.status-timeout   { background: #3a2a1a; color: #d29922; }
.log-terminal-wrap {
  border: 1px solid #30363d;
  border-radius: 10px;
  overflow: hidden;
}
.log-terminal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px;
  background: #21262d;
  font-size: 12px;
  color: #8b949e;
  gap: 12px;
}
.log-error-msg {
  color: #f85149;
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.log-terminal {
  margin: 0;
  padding: 14px;
  background: #0d1117;
  color: #c9d1d9;
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  font-size: 12px;
  line-height: 1.6;
  height: 320px;
  overflow-y: auto;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
