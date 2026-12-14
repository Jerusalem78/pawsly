export type Role = 'owner' | 'sitter' | 'admin'

export interface User {
  id: string
  username: string
  email: string
  role: Role
  is_active: boolean
  created_at: string
}
