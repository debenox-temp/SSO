export const defaultCategories = [
  { id: 'google', name: 'Google Workspace', description: 'Email, productivity and Google administration', color: '#4285F4', displayOrder: 1 },
  { id: 'analytics', name: 'Analytics', description: 'Dashboards and business intelligence', color: '#20B2AA', displayOrder: 2 },
  { id: 'business', name: 'Business Applications', description: 'ERP and back-office systems', color: '#00A0D2', displayOrder: 3 },
  { id: 'identity', name: 'Identity & Access', description: 'SSO and administration consoles', color: '#0073AA', displayOrder: 4 },
]

const day = 24 * 60 * 60 * 1000
const ago = (days) => new Date(Date.now() - days * day).toISOString()

function app(partial) {
  return {
    description: '',
    icon: 'lucide:AppWindow',
    tags: [],
    type: 'sso',
    visibility: 'everyone',
    status: 'enabled',
    favoriteEligible: true,
    displayOrder: 100,
    requiredRealmRoles: [],
    requiredClientRoles: [],
    requiredGroups: [],
    assignedUsers: [],
    launchBehavior: 'new-tab',
    createdAt: ago(90),
    updatedAt: ago(30),
    ...partial,
  }
}

// Every application authenticates against the same Keycloak realm, so a single
// Mosaic sign-in carries through to all of them (SSO) — no separate logins.
export const defaultApplications = [
  app({ id: 'gmail', name: 'Gmail', description: 'Email, calendar and contacts.', url: 'https://mail.google.com', icon: 'simple-icons:gmail', category: 'google', tags: ['email', 'saml'], type: 'sso', displayOrder: 1, createdAt: ago(210), updatedAt: ago(8) }),
  app({ id: 'google-admin', name: 'Google Workspace Admin', description: 'Manage users, apps and security settings.', url: 'https://admin.google.com', icon: 'simple-icons:google', category: 'google', tags: ['admin', 'saml'], type: 'sso', displayOrder: 2 }),
  app({ id: 'superset', name: 'Apache Superset', description: 'Business intelligence dashboards and data exploration.', url: 'https://superset.example.com', icon: 'simple-icons:apachesuperset', category: 'analytics', tags: ['bi', 'oidc'], type: 'sso', displayOrder: 3 }),
  app({ id: 'erpnext', name: 'ERPNext', description: 'Enterprise resource planning and back-office operations.', url: 'https://erp.example.com', icon: 'simple-icons:erpnext', category: 'business', tags: ['erp', 'oidc'], type: 'sso', displayOrder: 4 }),
  app({ id: 'keycloak', name: 'Keycloak', description: 'Account console for the single sign-on identity provider.', url: 'https://sso.example.com/realms/my-realm/account', icon: 'simple-icons:keycloak', category: 'identity', tags: ['iam', 'account'], type: 'sso', displayOrder: 5 }),
  app({ id: 'keycloak-admin', name: 'Keycloak Admin Console', description: 'Realm administration and client configuration.', url: 'https://sso.example.com/admin/my-realm/console/', icon: 'simple-icons:keycloak', category: 'identity', tags: ['iam', 'admin'], type: 'sso', displayOrder: 6 }),
]
