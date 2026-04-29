import request from '@/utils/request'

export interface CreateProjectRequest {
  projectKey: string
  name: string
  appPackage: string
  token: string
}

export interface CreateProjectResponse {
  projectId: string
  projectKey: string
  name: string
  appPackage: string
  status: string
}

export interface ProjectItem {
  projectId: string
  projectKey: string
  name: string
  appPackage: string
  status: string
  createdAt?: string
  updatedAt?: string
}

export interface ProjectListResponse {
  items: ProjectItem[]
  total: number
}

export function createProject(data: CreateProjectRequest) {
  return request<CreateProjectResponse>({
    url: '/api/v1/projects',
    method: 'post',
    data,
  })
}

export function getProjectList() {
  return request<ProjectListResponse>({
    url: '/api/v1/projects',
    method: 'get',
  })
}

export function getProjectDetail(projectId: string) {
  return request<ProjectItem>({
    url: `/api/v1/projects/${projectId}`,
    method: 'get',
  })
}

export function getConsoleProjectList() {
  return request<ProjectListResponse>({
    url: '/api/v1/console/projects',
    method: 'get',
  })
}
