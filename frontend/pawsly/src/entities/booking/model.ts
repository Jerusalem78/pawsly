import type { Listing } from '@/entities/listing'
import type { User } from '@/entities/user'

export type BookingStatus = 'pending_payment' | 'escrowed' | 'sitter_done' | 'completed' | 'disputed' | 'resolved_owner' | 'resolved_sitter' | 'resolved_split' | 'cancelled'

export interface Booking {
  id: string
  listing: Listing
  owner: User
  sitter: User
  total_amount: number
  status: BookingStatus
  sitter_done_at?: string
  owner_confirmed_at?: string
  created_at: string
}
