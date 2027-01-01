export interface User {
  id: string
  email: string
  full_name: string
  organization?: string
  is_admin: boolean
  created_at: string
}
