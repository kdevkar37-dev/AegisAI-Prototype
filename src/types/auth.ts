export type UserRole = 'citizen' | 'hospital' | 'shelter' | 'admin' | 'responder';

export type ShelterSubtype = 'rehab' | 'ngo' | 'govt';

export type AccountStatus = 'active' | 'inactive' | 'suspended' | 'pending_verification';

export type PermissionKey =
  | 'report:create'
  | 'report:verify'
  | 'incident:manage'
  | 'mission:dispatch'
  | 'mission:execute'
  | 'hospital:manage_beds'
  | 'hospital:manage_transfers'
  | 'shelter:manage_capacity'
  | 'ngo:manage_volunteers'
  | 'admin:manage_users'
  | 'admin:manage_orgs'
  | 'admin:manage_ai'
  | 'admin:system_config'
  | 'admin:view_audit'
  | 'ai:run_simulation';

export interface NotificationPreferences {
  inApp: boolean;
  email: boolean;
  sms: boolean;
  push: boolean;
  criticalOnly: boolean;
}

export interface LoginHistoryEntry {
  id: string;
  timestamp: string;
  ipAddress: string;
  device: string;
  success: boolean;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  role: UserRole;
  shelterSubtype?: ShelterSubtype;
  organizationId?: string;
  organizationName?: string;
  designation?: string;
  status: AccountStatus;
  verified: boolean;
  permissions: PermissionKey[];
  address: {
    street: string;
    area: string;
    city: string;
    district: string;
    state: string;
    pinCode: string;
  };
  emergencyContact?: {
    name: string;
    relation: string;
    phone: string;
  };
  notificationPrefs: NotificationPreferences;
  createdAt: string;
  lastActiveAt: string;
  loginHistory: LoginHistoryEntry[];
}

export interface DemoCredential {
  role: UserRole;
  shelterSubtype?: ShelterSubtype;
  label: string;
  subtitle: string;
  email: string;
  password: string;
  badgeColor: string;
}
