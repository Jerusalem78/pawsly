import { api } from '@/shared/api/client'
import type { ApiListing } from '@/shared/api/types'
import type { Listing } from './model'

function fromApi(listing: ApiListing): Listing {
  const pet = listing.pet
  return { id: listing.id, owner_id: listing.owner_id, pet: { id: pet.id, owner_id: listing.owner_id, name: pet.name, species: pet.spicies ?? 'other', age: pet.age, is_active: true }, date_start: listing.date_start.slice(0, 10), date_end: listing.date_end.slice(0, 10), price_per_day: listing.price_per_day, description: listing.description ?? undefined, status: listing.status, created_at: listing.created_at }
}

export async function getListings() {
  return (await api<ApiListing[]>('/listing/')).map(fromApi)
}

export async function getMyListings() {
  return (await api<ApiListing[]>('/listing/my')).map(fromApi)
}

export async function createListing(data: { petId: string; dateStart: string; dateEnd: string; price: number; description: string }) {
  const listing = await api<ApiListing>('/listing/create', { method: 'POST', body: JSON.stringify({ pet_id: data.petId, date_start: `${data.dateStart}T00:00:00`, date_end: `${data.dateEnd}T00:00:00`, price_per_day: data.price, description: data.description || null }) })
  return fromApi(listing)
}

export async function closeListing(id: string) {
  return fromApi(await api<ApiListing>(`/listing/close/${id}`, { method: 'PATCH' }))
}
