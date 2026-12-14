import type { Listing } from '@/entities/listing'
import type { User } from '@/entities/user'

export type ApplicationStatus = 'pending' | 'accepted' | 'rejected'

export interface Application {
  id: string
  listing: Listing
  sitter: User
  message?: string
  status: ApplicationStatus
  created_at: string
}
