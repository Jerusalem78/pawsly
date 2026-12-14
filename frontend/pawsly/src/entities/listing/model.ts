import type { Pet } from '@/entities/pet'

export type ListingStatus = 'open' | 'matched' | 'closed'

export interface Listing {
  id: string
  owner_id: string
  pet: Pet
  date_start: string
  date_end: string
  price_per_day: number
  description?: string
  status: ListingStatus
  created_at: string
}

export const SPECIES_LABELS = { dog: 'Собака', cat: 'Кошка', bird: 'Птица', rodent: 'Грызун', reptile: 'Рептилия', other: 'Другое' } as const

export function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
}

export function listingDays(listing: Listing) {
  return Math.max(1, Math.round((new Date(listing.date_end).getTime() - new Date(listing.date_start).getTime()) / 86400000))
}
