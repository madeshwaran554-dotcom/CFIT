import { createContext } from 'react'
import type { User } from '../types/models'

export interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<User>
  register: (data: { name: string; email: string; password: string }) => Promise<User>
  refreshUser: (user: User) => void
  logout: () => void
}

export const AuthContext = createContext<AuthContextType | null>(null)
