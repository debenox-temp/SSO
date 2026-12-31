import type { Application, Category } from '@/types'

export const seedCategories: Category[] = [
  {
    "id": "google",
    "name": "Google Workspace",
    "description": "Email, productivity and Google administration",
    "color": "#4285F4",
    "displayOrder": 1
  },
  {
    "id": "analytics",
    "name": "Analytics",
    "description": "Dashboards and business intelligence",
    "color": "#20B2AA",
    "displayOrder": 2
  },
  {
    "id": "business",
    "name": "Business Applications",
    "description": "ERP and back-office systems",
    "color": "#00A0D2",
    "displayOrder": 3
  },
  {
    "id": "identity",
    "name": "Identity & Access",
    "description": "SSO and administration consoles",
    "color": "#0073AA",
    "displayOrder": 4
  }
]

export const seedApplications: Application[] = [
  {
    "description": "Email, calendar and contacts.",
    "icon": "simple-icons:gmail",
    "tags": [
      "email",
      "saml"
    ],
    "type": "sso",
    "visibility": "everyone",
    "status": "enabled",
    "favoriteEligible": true,
    "displayOrder": 1,
    "requiredRealmRoles": [],
    "requiredClientRoles": [],
    "requiredGroups": [],
    "assignedUsers": [],
    "launchBehavior": "new-tab",
    "createdAt": "2026-06-04T13:10:34.038Z",
    "updatedAt": "2026-12-23T13:10:34.039Z",
    "id": "gmail",
    "name": "Gmail",
    "url": "https://mail.google.com",
    "category": "google"
  },
  {
    "description": "Manage users, apps and security settings.",
    "icon": "simple-icons:google",
    "tags": [
      "admin",
      "saml"
    ],
    "type": "sso",
    "visibility": "everyone",
    "status": "enabled",
    "favoriteEligible": true,
    "displayOrder": 2,
    "requiredRealmRoles": [],
    "requiredClientRoles": [],
    "requiredGroups": [],
    "assignedUsers": [],
    "launchBehavior": "new-tab",
    "createdAt": "2026-10-02T13:10:34.039Z",
    "updatedAt": "2026-12-01T13:10:34.039Z",
    "id": "google-admin",
    "name": "Google Workspace Admin",
    "url": "https://admin.google.com",
    "category": "google"
  },
  {
    "description": "Business intelligence dashboards and data exploration.",
    "icon": "simple-icons:apachesuperset",
    "tags": [
      "bi",
      "oidc"
    ],
    "type": "sso",
    "visibility": "everyone",
    "status": "enabled",
    "favoriteEligible": true,
    "displayOrder": 3,
    "requiredRealmRoles": [],
    "requiredClientRoles": [],
    "requiredGroups": [],
    "assignedUsers": [],
    "launchBehavior": "new-tab",
    "createdAt": "2026-10-02T13:10:34.039Z",
    "updatedAt": "2026-12-01T13:10:34.039Z",
    "id": "superset",
    "name": "Apache Superset",
    "url": "https://superset.example.com",
    "category": "analytics"
  },
  {
    "description": "Enterprise resource planning and back-office operations.",
    "icon": "simple-icons:erpnext",
    "tags": [
      "erp",
      "oidc"
    ],
    "type": "sso",
    "visibility": "everyone",
    "status": "enabled",
    "favoriteEligible": true,
    "displayOrder": 4,
    "requiredRealmRoles": [],
    "requiredClientRoles": [],
    "requiredGroups": [],
    "assignedUsers": [],
    "launchBehavior": "new-tab",
    "createdAt": "2026-10-02T13:10:34.039Z",
    "updatedAt": "2026-12-01T13:10:34.039Z",
    "id": "erpnext",
    "name": "ERPNext",
    "url": "https://erp.example.com",
    "category": "business"
  },
  {
    "description": "Account console for the single sign-on identity provider.",
    "icon": "simple-icons:keycloak",
    "tags": [
      "iam",
      "account"
    ],
    "type": "sso",
    "visibility": "everyone",
    "status": "enabled",
    "favoriteEligible": true,
    "displayOrder": 5,
    "requiredRealmRoles": [],
    "requiredClientRoles": [],
    "requiredGroups": [],
    "assignedUsers": [],
    "launchBehavior": "new-tab",
    "createdAt": "2026-10-02T13:10:34.039Z",
    "updatedAt": "2026-12-01T13:10:34.039Z",
    "id": "keycloak",
    "name": "Keycloak",
    "url": "https://sso.example.com/realms/my-realm/account",
    "category": "identity"
  },
  {
    "description": "Realm administration and client configuration.",
    "icon": "simple-icons:keycloak",
    "tags": [
      "iam",
      "admin"
    ],
    "type": "sso",
    "visibility": "everyone",
    "status": "enabled",
    "favoriteEligible": true,
    "displayOrder": 6,
    "requiredRealmRoles": [],
    "requiredClientRoles": [],
    "requiredGroups": [],
    "assignedUsers": [],
    "launchBehavior": "new-tab",
    "createdAt": "2026-10-02T13:10:34.039Z",
    "updatedAt": "2026-12-01T13:10:34.039Z",
    "id": "keycloak-admin",
    "name": "Keycloak Admin Console",
    "url": "https://sso.example.com/admin/my-realm/console/",
    "category": "identity"
  }
]
