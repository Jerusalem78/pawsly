import { api } from '@/shared/api/client'
import type { ApiBooking } from '@/shared/api/types'

export function getMyBookings() {
  return api<ApiBooking[]>('/bookings/my')
}

export function updateBooking(id: string, action: 'confirm' | 'cancel' | 'sitter-done' | 'pay') {
  return api<ApiBooking>(`/bookings/${id}/${action}`, { method: 'PATCH' })
}
