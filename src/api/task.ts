import request from '@/utils/request'

export type TaskStatus =
  | 'CREATED'
  | 'UPLOADED'
  | 'RUNNING'
  | 'FINISHED'
  | 'FAILED'
  | 'QUEUED'

export type TaskFinalResult = '' | 'PASS' | 'WARN' | 'BLOCK'

export interface CreateTaskRequest {
  projectId?: string
  buildId?: string
  branch?: string
  commitId?: string
  buildType?: 'debug' | 'release'
  artifactType?: 'apk' | 'aab'
  triggeredBy?: string
  name: string
  description?: string
  cycle: 'single' | 'permanent' | 'timed'
  scheduleExpression?: string
  repositoryUrl?: string
  workflowId?: string
  skillId?: string
  skillVersion?: string
  timeoutSec?: number
}

export interface CreateTaskResponse {
  taskId: string
  projectId: string
  buildId: string
  status: TaskStatus
  buildType: string
  artifactType: string
  name?: string
  description?: string
  cycle?: string
  workflowRunId?: string
}

export interface UploadMetadataRequest {
  applicationId: string
  buildType: 'debug' | 'release'
  debuggable: boolean
  permissions: string[]
  versionName: string
  versionCode: number
  manifest?: Record<string, string>
  gradleDependencyTree?: string
  extras?: Record<string, string>
}

export interface CommonStatusResponse {
  taskId?: string
  projectId?: string
  status: string
  message: string
}

export interface ExecuteTaskResponse {
  taskId: string
  status: TaskStatus
  finalResult: TaskFinalResult
  message: string
  workflowRunId?: string
  queuedSkillRun?: string
}

export interface TaskItem {
  taskId: string
  projectId: string
  buildId: string
  branch: string
  commitId: string
  triggeredBy?: string
  name?: string
  description?: string
  cycle?: string
  scheduleExpression?: string
  status: TaskStatus
  finalResult: TaskFinalResult
  buildType: string
  artifactType: string
  applicationId?: string
  debuggable?: boolean
  versionName?: string
  versionCode?: number
  permissions?: string[]
  manifest?: Record<string, string>
  gradleDependencyTree?: string
  thirdPartySdks?: ThirdPartySDK[]
  sourceType?: string
  repositoryUrl?: string
  sandboxPath?: string
  skillId?: string
  skillVersion?: string
  workflowId?: string
  workflowRunId?: string
  createdAt?: string
  updatedAt?: string
  lastExecutedAt?: string
}

export interface ThirdPartySDK {
  name: string
  version: string
  type: string
  coordinate: string
  group?: string
  artifact?: string
}

export interface RuleHitDetail {
  scanner?: string
  ruleCode: string
  ruleName?: string
  severity: string
  action: string
  result?: string
  message: string
  evidence?: Record<string, unknown>
}

export interface ScanSummary {
  passCount: number
  warnCount: number
  blockCount: number
  totalCount: number
}

export interface TaskReportResponse {
  taskId: string
  status: TaskStatus
  finalResult: TaskFinalResult
  summary: ScanSummary
  hits: RuleHitDetail[]
}

export interface ConsoleTaskListParams {
  projectId?: string
  status?: string
  finalResult?: string
  buildId?: string
  branch?: string
  page?: number
  pageSize?: number
}

export interface ConsoleTaskListResponse {
  items: TaskItem[]
  total: number
  page: number
  size: number
}

export function createTask(data: CreateTaskRequest) {
  return request<CreateTaskResponse>({
    url: '/api/v1/tasks',
    method: 'post',
    data,
  })
}

export function uploadTaskMetadata(taskId: string, data: UploadMetadataRequest) {
  return request<CommonStatusResponse>({
    url: `/api/v1/tasks/${taskId}/metadata`,
    method: 'post',
    data,
  })
}

export function executeTask(taskId: string) {
  return request<ExecuteTaskResponse>({
    url: `/api/v1/tasks/${taskId}/execute`,
    method: 'post',
  })
}

export function getTaskDetail(taskId: string) {
  return request<TaskItem>({
    url: `/api/v1/tasks/${taskId}`,
    method: 'get',
  })
}

export function getTaskReport(taskId: string) {
  return request<TaskReportResponse>({
    url: `/api/v1/tasks/${taskId}/report`,
    method: 'get',
  })
}

export function getTaskList(params: ConsoleTaskListParams = {}) {
  return request<ConsoleTaskListResponse>({
    url: '/api/v1/console/tasks',
    method: 'get',
    params,
  })
}

export interface SkillRunItem {
  id: string
  skillId: string
  skillVersion: string
  stepIndex: number
  status: string
  exitCode: number
  errorMessage?: string
  startedAt?: string
  finishedAt?: string
  timeoutSec: number
}

export function getTaskSkillRuns(taskId: string) {
  return request<{ items: SkillRunItem[]; total: number }>({
    url: `/api/v1/tasks/${taskId}/skill-runs`,
    method: 'get',
  })
}

export function getSkillRunLog(skillRunId: string) {
  return request<{ content: string }>({
    url: `/api/v1/skill-runs/${skillRunId}/log`,
    method: 'get',
  })
}

export function getConsoleTaskDetail(taskId: string) {
  return request<TaskItem>({
    url: `/api/v1/console/tasks/${taskId}`,
    method: 'get',
  })
}
