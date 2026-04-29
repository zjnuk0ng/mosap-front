import request from '@/utils/request'

export interface SkillConfigField {
  key: string
  type: string
  required: boolean
  defaultValue?: unknown
  description?: string
}

export interface SkillItem {
  id: string
  name: string
  version: string
  runtime: string
  description?: string
  author?: string
  stage?: string
  categories?: string[]
  platforms?: string[]
  inputRequired?: string[]
  inputOptional?: string[]
  outputType?: string
  configSchema?: SkillConfigField[]
  timeoutSec?: number
}

export interface SkillListResponse {
  items: SkillItem[]
  total: number
}

export function getSkillList() {
  return request<SkillListResponse>({
    url: '/api/v1/skills',
    method: 'get',
  })
}

export interface SkillImportResponse {
  id: string
  name: string
  version: string
  runtime: string
  importedAt: string
  skill: SkillItem
}

export function importSkill(data: FormData) {
  return request<SkillImportResponse>({
    url: '/api/v1/skills',
    method: 'post',
    data,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

export interface SkillDeleteResponse {
  id: string
  deletedAt: string
}

export function deleteSkill(skillId: string) {
  return request<SkillDeleteResponse>({
    url: `/api/v1/skills/${encodeURIComponent(skillId)}`,
    method: 'delete',
  })
}

export function getSkillDetail(skillId: string) {
  return request<SkillItem>({
    url: `/api/v1/skills/${encodeURIComponent(skillId)}`,
    method: 'get',
  })
}
