import { api } from '@/shared/api/client'
import type { ApiPet } from '@/shared/api/types'
import type { Pet } from './model'

function fromApi(pet: ApiPet): Pet {
  return { id: pet.id, owner_id: pet.owner_id, name: pet.name, species: pet.spicies ?? 'other', breed: pet.breed ?? undefined, age: pet.age, special_notes: pet.special_notes ?? undefined, is_active: pet.is_active }
}

export async function getMyPets() {
  return (await api<ApiPet[]>('/pets/mypets')).map(fromApi)
}

export async function createPet(data: Omit<Pet, 'id' | 'owner_id' | 'is_active'>) {
  const pet = await api<ApiPet>('/pets/create', { method: 'POST', body: JSON.stringify({ name: data.name, spicies: data.species, breed: data.breed || null, age: data.age, special_notes: data.special_notes || null }) })
  return fromApi(pet)
}

export async function updatePet(id: string, data: Partial<Pet>) {
  const pet = await api<ApiPet>(`/pets/edit/${id}`, { method: 'PATCH', body: JSON.stringify({ name: data.name, breed: data.breed, age: data.age, special_notes: data.special_notes }) })
  return fromApi(pet)
}

export function deletePet(id: string) {
  return api<boolean>(`/pets/delete/${id}`, { method: 'DELETE' })
}
