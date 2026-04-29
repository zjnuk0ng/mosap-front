<template>
  <div class="projects-page">
    <PageHeader
      :title="t('projects.title')"
      :description="t('projects.description')"
    >
      <template #actions>
        <el-button type="primary" @click="openCreateDialog">{{ t('common.newProject') }}</el-button>
      </template>
    </PageHeader>

    <div class="panel">
      <div class="panel__toolbar">
        <el-input
          v-model="keyword"
          :placeholder="t('projects.search')"
          clearable
          class="toolbar-search"
        />
      </div>

      <EmptyState
        v-if="!loading && filteredList.length === 0"
        :title="t('projects.noProjects')"
        :description="t('projects.noProjectsDesc')"
      >
        <el-button type="primary" @click="openCreateDialog">{{ t('common.createProject') }}</el-button>
      </EmptyState>

      <el-table
        v-else
        :data="filteredList"
        class="github-table"
        v-loading="loading"
      >
        <el-table-column prop="projectKey" :label="t('projects.projectKey')" min-width="160" />
        <el-table-column prop="name" :label="t('projects.name')" min-width="180" />
        <el-table-column prop="appPackage" :label="t('projects.appPackage')" min-width="220" />
        <el-table-column :label="t('projects.status')" width="120">
          <template #default="{ row }">
            <StatusTag :type="row.status" />
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" :label="t('projects.createdAt')" min-width="180" />
      </el-table>
    </div>

    <el-dialog
      v-model="dialogVisible"
      :title="t('projects.createProject')"
      width="520px"
      class="github-dialog"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
      >
        <el-form-item :label="t('projects.projectKey')" prop="projectKey">
          <el-input v-model="form.projectKey" :placeholder="t('projects.projectKeyPlaceholder')" />
        </el-form-item>

        <el-form-item :label="t('projects.name')" prop="name">
          <el-input v-model="form.name" :placeholder="t('projects.namePlaceholder')" />
        </el-form-item>

        <el-form-item :label="t('projects.appPackage')" prop="appPackage">
          <el-input v-model="form.appPackage" :placeholder="t('projects.packagePlaceholder')" />
        </el-form-item>

        <el-form-item :label="t('projects.token')" prop="token">
          <el-input v-model="form.token" :placeholder="t('projects.tokenPlaceholder')" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" :loading="submitLoading" @click="submitForm">
          {{ t('common.create') }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import PageHeader from '@/components/common/PageHeader.vue'
import StatusTag from '@/components/common/StatusTag.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { useI18n } from '@/composables/useI18n'
import {
  createProject,
  getConsoleProjectList,
  type ProjectItem,
} from '@/api/project'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const keyword = ref('')
const list = ref<ProjectItem[]>([])
const formRef = ref<FormInstance>()
const { t } = useI18n()

const form = reactive({
  projectKey: '',
  name: '',
  appPackage: '',
  token: '',
})

const rules: FormRules = {
  projectKey: [{ required: true, message: t('projects.validationProjectKey'), trigger: 'blur' }],
  name: [{ required: true, message: t('projects.validationProjectName'), trigger: 'blur' }],
  appPackage: [{ required: true, message: t('projects.validationPackage'), trigger: 'blur' }],
  token: [{ required: true, message: t('projects.validationToken'), trigger: 'blur' }],
}

const filteredList = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  if (!kw) return list.value

  return list.value.filter(item => {
    return (
      (item.projectKey || '').toLowerCase().includes(kw) ||
      (item.name || '').toLowerCase().includes(kw) ||
      (item.appPackage || '').toLowerCase().includes(kw)
    )
  })
})

function resetForm() {
  form.projectKey = ''
  form.name = ''
  form.appPackage = ''
  form.token = ''
}

function openCreateDialog() {
  resetForm()
  dialogVisible.value = true
}

async function loadProjects() {
  loading.value = true
  try {
    const res = await getConsoleProjectList()
    list.value = res.data.items || []
  } finally {
    loading.value = false
  }
}

async function submitForm() {
  if (!formRef.value) return

  await formRef.value.validate(async valid => {
    if (!valid) return

    submitLoading.value = true
    try {
      await createProject({
        projectKey: form.projectKey,
        name: form.name,
        appPackage: form.appPackage,
        token: form.token,
      })

      ElMessage.success(t('projects.createSuccess'))
      dialogVisible.value = false
      await loadProjects()
    } finally {
      submitLoading.value = false
    }
  })
}

onMounted(() => {
  loadProjects()
})
</script>

<style scoped>
.projects-page {
  color: #c9d1d9;
}

.panel {
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 12px;
  overflow: hidden;
}

.panel__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid #30363d;
}

.toolbar-search {
  width: 320px;
}

:deep(.toolbar-search .el-input__wrapper) {
  background: #0d1117;
  box-shadow: none;
  border: 1px solid #30363d;
}

:deep(.toolbar-search .el-input__inner) {
  color: #c9d1d9;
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
  border-radius: 12px;
}

:deep(.github-dialog .el-dialog__title) {
  color: #f0f6fc;
}

:deep(.github-dialog .el-dialog__body) {
  color: #c9d1d9;
}

:deep(.github-dialog .el-form-item__label) {
  color: #c9d1d9;
}

:deep(.github-dialog .el-input__wrapper) {
  background: #0d1117;
  box-shadow: none;
  border: 1px solid #30363d;
}

:deep(.github-dialog .el-input__inner) {
  color: #c9d1d9;
}
</style>
