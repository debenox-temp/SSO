import { z } from 'zod'

const trimList = (v) => (Array.isArray(v) ? v.map((s) => String(s).trim()).filter(Boolean) : [])

export const applicationSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/).max(64).optional(),
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(500).default(''),
  url: z.string().trim().url().refine((u) => /^https?:\/\//.test(u), 'URL must use http(s)'),
  icon: z.string().trim().max(16384).default('lucide:AppWindow'),
  category: z.string().trim().max(80).default(''),
  tags: z.array(z.string().trim().max(40)).max(20).transform(trimList).default([]),
  type: z.enum(['sso', 'external']).default('sso'),
  visibility: z.enum(['everyone', 'restricted', 'assigned']).default('everyone'),
  status: z.enum(['enabled', 'disabled']).default('enabled'),
  favoriteEligible: z.boolean().default(true),
  displayOrder: z.number().int().min(0).max(10000).default(100),
  requiredRealmRoles: z.array(z.string().trim().max(80)).max(20).transform(trimList).default([]),
  requiredClientRoles: z.array(z.string().trim().max(80)).max(20).transform(trimList).default([]),
  requiredGroups: z.array(z.string().trim().max(120)).max(20).transform(trimList).default([]),
  assignedUsers: z.array(z.string().trim().max(200)).max(500).transform(trimList).default([]),
  launchBehavior: z.enum(['new-tab', 'same-tab']).default('new-tab'),
}).strict()

export const categorySchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/).max(64),
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(300).default(''),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#0073AA'),
  displayOrder: z.number().int().min(0).max(10000).default(100),
})

export const preferencesSchema = z.object({
  favorites: z.array(z.string().max(64)).max(200),
  recents: z.array(z.object({ appId: z.string().max(64), at: z.string() })).max(50),
  layout: z.enum(['grid', 'list']),
})

// Profile picture is stored as an image data URI (upload) or an https URL. An
// empty string clears it. Capped so a single avatar fits the 200kb body limit.
export const profileSchema = z.object({
  picture: z.string().trim().max(150_000).refine((v) => v === '' || /^data:image\//.test(v) || /^https:\/\//.test(v), 'Picture must be empty, an https URL, or an image data URI').default(''),
}).strict()
