import request from '@/utils/request'

export interface SkillStepRequest {
  skillId: string
  skillVersion?: string
  timeoutSec?: number
  enabled: boolean
  config?: Record<string, unknown>
}

export interface SkillStepResponse {
  skillId: string
  skillVersion?: string
  timeoutSec?: number
  enabled: boolean
  config?: Record<string, unknown>
}

export interface WorkflowItem {
  id: string
  name: string
  description?: string
  enabled: boolean
  steps: SkillStepResponse[]
  createdAt?: string
  updatedAt?: string
}

export interface WorkflowListResponse {
  items: WorkflowItem[]
  total: number
  page: number
  size: number
}

export interface CreateWorkflowRequest {
  name: string
  description?: string
  steps: SkillStepRequest[]
}

export interface UpdateWorkflowRequest {
  name: string
  description?: string
  steps: SkillStepRequest[]
}

export interface WorkflowDeleteResponse {
  message: string
}

export function getWorkflowList(page = 1, pageSize = 20) {
  return request<WorkflowListResponse>({
    url: '/api/v1/workflows',
    method: 'get',
    params: { page, pageSize },
  })
}

export function createWorkflow(data: CreateWorkflowRequest) {
  return request<WorkflowItem>({
    url: '/api/v1/workflows',
    method: 'post',
    data,
  })
}

export function getWorkflow(workflowId: string) {
  return request<WorkflowItem>({
    url: `/api/v1/workflows/${encodeURIComponent(workflowId)}`,
    method: 'get',
  })
}

export function updateWorkflow(workflowId: string, data: UpdateWorkflowRequest) {
  return request<WorkflowItem>({
    url: `/api/v1/workflows/${encodeURIComponent(workflowId)}`,
    method: 'put',
    data,
  })
}

export function deleteWorkflow(workflowId: string) {
  return request<WorkflowDeleteResponse>({
    url: `/api/v1/workflows/${encodeURIComponent(workflowId)}`,
    method: 'delete',
  })
}
