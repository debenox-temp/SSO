export type AppType = 'sso' | 'external'
export type Visibility = 'everyone' | 'restricted' | 'assigned'
export type LaunchBehavior = 'new-tab' | 'same-tab'
export type AppStatus = 'enabled' | 'disabled'

export interface Application {
  id: string
  name: string
  description: string
  url: string
  icon: string
  category: string
  tags: string[]
  type: AppType
  visibility: Visibility
  status: AppStatus
  favoriteEligible: boolean
  displayOrder: number
  requiredRealmRoles: string[]
  requiredClientRoles: string[]
  requiredGroups: string[]
  assignedUsers: string[]
  launchBehavior: LaunchBehavior
  createdAt: string
  updatedAt: string
}
export type ApplicationInput = Omit<Application, 'id' | 'createdAt' | 'updatedAt'>

export interface Category { id: string; name: string; description: string; color: string; displayOrder: number }

export interface UserSummary { id: string; username: string; email?: string; fullName: string }

export interface Preferences { favorites: string[]; recents: { appId: string; at: string }[]; layout: 'grid' | 'list' }

export interface Profile { picture: string | null }

export interface UserProfile {
  id: string
  username: string
  fullName: string
  email?: string
  picture?: string
  groups: string[]
  realmRoles: string[]
  clientRoles: string[]
}
export interface AuthUser extends UserProfile { isAdmin: boolean; isManager: boolean }
