import { DisasterCategory, SeverityLevel } from './incident';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: string;
  category:
    | 'Login Activity'
    | 'Failed Login'
    | 'User Change'
    | 'Role Change'
    | 'Org Verification'
    | 'Incident Modification'
    | 'Resource Assignment'
    | 'Admin Action';
  action: string;
  targetEntity: string;
  details: string;
}

export interface SystemConfig {
  appName: string;
  maintenanceMode: boolean;
  allowPublicCitizenSignup: boolean;
  requireAdminOrgVerification: boolean;
  autoRunAiOnIncident: boolean;
  sessionTimeoutMinutes: number;
  maxUploadSizeMb: number;
  enabledChannels: {
    inApp: boolean;
    email: boolean;
    sms: boolean;
    push: boolean;
  };
  enabledCategories: DisasterCategory[];
  severityThresholds: Record<SeverityLevel, { maxResponseMinutes: number; autoEscalate: boolean }>;
}

export interface ServiceHealth {
  id: string;
  name: string;
  category: 'Backend' | 'Database' | 'AI Engine' | 'Messaging' | 'GIS Tiles';
  status: 'Healthy' | 'Degraded' | 'Down';
  latencyMs: number;
  errorRatePercent: number;
  uptimePercent: number;
  activeConnections: number;
}

export interface BackupRecord {
  id: string;
  label: string;
  type: 'Scheduled' | 'Manual';
  sizeMb: number;
  status: 'Completed' | 'In Progress' | 'Failed';
  createdAt: string;
  recordsIncluded: number;
}

export interface CentralResourcePoolItem {
  id: string;
  name: string;
  category:
    | 'Rescue Teams'
    | 'Ambulances'
    | 'Rescue Boats'
    | 'Medical Equipment'
    | 'Safety Equipment'
    | 'Food & Water'
    | 'Shelters';
  totalUnits: number;
  availableUnits: number;
  deployedUnits: number;
  unitLabel: string;
  hubLocation: string;
  shortageThreshold: number;
}
