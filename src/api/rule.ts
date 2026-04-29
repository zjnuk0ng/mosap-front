import request from '@/utils/request'

export interface RuleItem {
  ruleCode: string
  ruleName: string
  severity: 'low' | 'medium' | 'high' | 'critical' | string
  action: 'pass' | 'warn' | 'block' | string
  enabled: boolean
  description: string
}

export interface RuleListResponse {
  items: RuleItem[]
  total: number
}

export function getRuleList() {
  return request<RuleListResponse>({
    url: '/api/v1/console/rules',
    method: 'get',
  })
}
