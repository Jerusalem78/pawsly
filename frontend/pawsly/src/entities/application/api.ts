import { api } from '@/shared/api/client'
import type { ApiApplication } from '@/shared/api/types'

export function getMyApplications() {
  return api<ApiApplication[]>('/application/my')
}

export function createApplication(listingId: string, message: string) {
  return api<ApiApplication>('/application/create', { method: 'POST', body: JSON.stringify({ listing_id: listingId, message: message || null }) })
}

export function acceptApplication(id: string) {
  return api<ApiApplication>(`/application/accept/${id}`, { method: 'PATCH' })
}

export function getApplicationsForListing(listingId: string) {
  return api<ApiApplication[]>(`/application/get/${listingId}`)
}
