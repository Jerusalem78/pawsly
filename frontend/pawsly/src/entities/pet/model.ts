export type Species = 'dog' | 'cat' | 'bird' | 'rodent' | 'reptile' | 'other'

export interface Pet {
  id: string
  owner_id: string
  name: string
  species: Species
  breed?: string
  age?: number
  special_notes?: string
  is_active: boolean
}
