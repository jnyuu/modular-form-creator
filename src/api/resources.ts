export type ResourceStatus = 'draft' | 'completed'

export interface BasicInfo {
  resourceName: string
  owner: string
  email: string
  description: string
  priority: string
}

export interface ProjectDetails {
  projectName: string
  budget: string
  category: string
  options: string[]
}

export interface Resource {
  _id?: string
  resourceId?: number
  name: string
  status: ResourceStatus
  basicInfo: BasicInfo
  projectDetails: ProjectDetails
  createdAt?: string
  updatedAt?: string
}

const rawBase = (import.meta.env.VITE_API_BASE as string | undefined)
let BASE: string
if (rawBase === '') {
  BASE = '/api'
} else {
  const API_HOST = rawBase || 'http://localhost:5001'
  BASE = `${API_HOST.replace(/\/$/, '')}/api`
}

async function request<T>(url: string, opts?: RequestInit) {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || res.statusText)
  }
  return (await res.json()) as T
}

export async function listResources() {
  return request<{ items: Resource[] }>('/resources')
}

export async function getResource(id: string) {
  return request<Resource>(`/resources/${id}`)
}

export async function createResource(resourceName: string) {
  return request<Resource>('/resources', { method: 'POST', body: JSON.stringify({ resourceName }) })
}

export async function deleteResource(id: string) {
  return request<Resource>(`/resources/${id}`, { method: 'DELETE' })
}

export async function patchBasicInfo(id: string, data: Partial<BasicInfo>) {
  return request<Resource>(`/resources/${id}/basic-info`, { method: 'PATCH', body: JSON.stringify(data) })
}

export async function patchProjectDetails(id: string, data: Partial<ProjectDetails>) {
  return request<Resource>(`/resources/${id}/project-details`, { method: 'PATCH', body: JSON.stringify(data) })
}

export async function provisionResource(id: string) {
  return request<Resource>(`/resources/${id}/provisioning`, { method: 'PATCH' })
}

export async function replaceResource(id: string, payload: Partial<Resource>) {
  return request<Resource>(`/resources/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
}

export function isBasicInfoComplete(basicInfo?: Partial<BasicInfo> | null) {
  return Boolean(
    basicInfo &&
      basicInfo.resourceName &&
      basicInfo.owner &&
      basicInfo.email &&
      basicInfo.description &&
      basicInfo.priority,
  )
}

export function isProjectDetailsComplete(projectDetails?: Partial<ProjectDetails> | null) {
  return Boolean(
    projectDetails &&
      projectDetails.projectName &&
      projectDetails.budget &&
      projectDetails.category &&
      Array.isArray(projectDetails.options) &&
      projectDetails.options.length > 0,
  )
}
