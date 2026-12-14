export interface ApiPet {
  id: string
  owner_id: string
  name: string
  spicies: 'dog' | 'cat' | 'bird' | 'rodent' | 'reptile' | 'other' | null
  breed: string | null
  age: number
  special_notes: string | null
  is_active: boolean
  created_at: string
}

export interface ApiListing {
  id: string
  owner_id: string
  pet: Pick<ApiPet, 'id' | 'name' | 'spicies' | 'age'>
  date_start: string
  date_end: string
  price_per_day: number
  description: string | null
  status: 'open' | 'matched' | 'closed'
  created_at: string
}

export interface ApiApplication {
  id: string
  listing: ApiListing
  sitter: { username: string; role: 'owner' | 'sitter' | 'admin' }
  message: string | null
  status: 'pending' | 'accepted' | 'rejected'
  created_at: string
}

export interface ApiBooking {
  id: string
  status: 'pending_payment' | 'escrowed' | 'sitter_done' | 'completed' | 'disputed' | 'resolved_owner' | 'resolved_sitter' | 'resolved_split' | 'cancelled'
  total_amount: number
  created_at: string
  listing: ApiListing
  owner: { username: string; role: 'owner' | 'sitter' | 'admin' }
  sitter: { username: string; role: 'owner' | 'sitter' | 'admin' }
  sitter_done_at: string | null
  owner_confirmed_at: string | null
}

export interface ApiUser {
  id: string
  username: string
  email: string
  role: 'owner' | 'sitter' | 'admin'
  is_active: boolean
  created_at: string
}

export interface ApiWallet {
  id: string
  balance: number
  escrow_balance: number
}

export interface ApiTransaction {
  id: string
  amount: number
  type: string
  ref_id: string | null
  created_at: string
}

export interface ApiDispute {
  id: string
  reason: string
  status: string
  resolution: string | null
  created_at: string
}
