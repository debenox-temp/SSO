import type { UserProfile } from '@/types'

export type PreviewPersona = 'admin' | 'manager' | 'user'

const personas: Record<PreviewPersona, UserProfile> = {
  admin: {
    id: 'preview-admin-0001', username: 'avery.chen', fullName: 'Avery Chen', email: 'avery.chen@example.com',
    groups: ['/Platform', '/Platform/Identity'], realmRoles: ['launcher-admin', 'launcher-manager', 'launcher-user', 'offline_access'],
    clientRoles: ['manage-applications', 'view-catalog'],
  },
  manager: {
    id: 'preview-manager-0002', username: 'jordan.patel', fullName: 'Jordan Patel', email: 'jordan.patel@example.com',
    groups: ['/Platform'], realmRoles: ['launcher-manager', 'launcher-user'], clientRoles: ['manage-applications', 'view-catalog'],
  },
  user: {
    id: 'preview-user-0003', username: 'riley.novak', fullName: 'Riley Novak', email: 'riley.novak@example.com',
    groups: ['/Engineering'], realmRoles: ['launcher-user'], clientRoles: ['view-catalog'],
  },
}

export function getPreviewProfile(persona: PreviewPersona): UserProfile { return personas[persona] }
