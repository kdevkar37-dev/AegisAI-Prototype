import { AuditLogEntry, BackupRecord, CentralResourcePoolItem, ServiceHealth, SystemConfig } from '@/types';

export const INITIAL_SYSTEM_CONFIG: SystemConfig = {
  appName: 'AegisAI Command & Emergency Platform',
  maintenanceMode: false,
  allowPublicCitizenSignup: true,
  requireAdminOrgVerification: true,
  autoRunAiOnIncident: true,
  sessionTimeoutMinutes: 60,
  maxUploadSizeMb: 15,
  enabledChannels: {
    inApp: true,
    email: true,
    sms: true,
    push: true,
  },
  enabledCategories: [
    'Flood',
    'Earthquake',
    'Landslide',
    'Cyclone',
    'Fire',
    'Industrial accident',
    'Building collapse',
    'Road accident',
    'Other natural disasters',
    'Human-caused incidents',
  ],
  severityThresholds: {
    Low: { maxResponseMinutes: 120, autoEscalate: false },
    Medium: { maxResponseMinutes: 60, autoEscalate: false },
    High: { maxResponseMinutes: 25, autoEscalate: true },
    Critical: { maxResponseMinutes: 10, autoEscalate: true },
  },
};

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'aud-1',
    timestamp: '2026-12-12T08:55:00Z',
    actorName: 'Inspector Rajesh Sawant',
    actorRole: 'SDRF Responder',
    category: 'Login Activity',
    action: 'Field Session Authenticated',
    targetEntity: 'usr-sdrf-1',
    details: 'Logged in from Rugged Field Tab (Pune Sector).',
  },
  {
    id: 'aud-2',
    timestamp: '2026-12-12T07:40:00Z',
    actorName: 'Vikramaditya Gokhale',
    actorRole: 'System Admin',
    category: 'Resource Assignment',
    action: 'Dispatched Rescue Mission MSN-301',
    targetEntity: 'MSN-301',
    details: 'Assigned SDRF Alpha-Pune Unit 01 with 2 inflatable boats to Sinhagad Rd Flood.',
  },
  {
    id: 'aud-3',
    timestamp: '2026-12-12T07:22:00Z',
    actorName: 'Vikramaditya Gokhale',
    actorRole: 'System Admin',
    category: 'Incident Modification',
    action: 'Verified Incident AEG-RPT-1041',
    targetEntity: 'AEG-RPT-1041',
    details: 'Status updated from Submitted to Verified; Severity confirmed Critical.',
  },
  {
    id: 'aud-4',
    timestamp: '2026-12-11T16:15:00Z',
    actorName: 'Vikramaditya Gokhale',
    actorRole: 'System Admin',
    category: 'Org Verification',
    action: 'Approved Organization Profile',
    targetEntity: 'ngo-1',
    details: 'Verified Sahyadri Humanitarian Relief Foundation 6/6 documents.',
  },
  {
    id: 'aud-5',
    timestamp: '2026-12-11T11:04:00Z',
    actorName: 'Unknown Client',
    actorRole: 'Unauthenticated',
    category: 'Failed Login',
    action: 'Invalid Password Attempt',
    targetEntity: 'admin@aegisai.in',
    details: '2 consecutive failed attempts blocked from IP 185.44.12.90.',
  },
];

export const INITIAL_SERVICE_HEALTH: ServiceHealth[] = [
  { id: 'srv-1', name: 'Core Incident API Gateway (Sim)', category: 'Backend', status: 'Healthy', latencyMs: 38, errorRatePercent: 0.04, uptimePercent: 99.98, activeConnections: 142 },
  { id: 'srv-2', name: 'State Spatial & Incident Store (Sim)', category: 'Database', status: 'Healthy', latencyMs: 19, errorRatePercent: 0.01, uptimePercent: 99.99, activeConnections: 64 },
  { id: 'srv-3', name: 'Multi-Agent AI Orchestrator (Sim)', category: 'AI Engine', status: 'Healthy', latencyMs: 340, errorRatePercent: 0.42, uptimePercent: 99.91, activeConnections: 28 },
  { id: 'srv-4', name: 'Multi-Channel Alert Dispatcher (Sim)', category: 'Messaging', status: 'Healthy', latencyMs: 74, errorRatePercent: 0.15, uptimePercent: 99.95, activeConnections: 53 },
  { id: 'srv-5', name: 'GIS Tile & Route Telemetry (Sim)', category: 'GIS Tiles', status: 'Degraded', latencyMs: 245, errorRatePercent: 1.2, uptimePercent: 99.4, activeConnections: 37 },
];

export const INITIAL_BACKUPS: BackupRecord[] = [
  { id: 'bkp-1', label: 'Daily Automated Snapshot — 12 Dec 02:00 IST', type: 'Scheduled', sizeMb: 184.5, status: 'Completed', createdAt: '2026-12-12T02:00:00Z', recordsIncluded: 14280 },
  { id: 'bkp-2', label: 'Pre-Monsoon Alert Config Snapshot', type: 'Manual', sizeMb: 179.2, status: 'Completed', createdAt: '2026-12-11T14:30:00Z', recordsIncluded: 13910 },
  { id: 'bkp-3', label: 'Daily Automated Snapshot — 11 Dec 02:00 IST', type: 'Scheduled', sizeMb: 176.8, status: 'Completed', createdAt: '2026-12-11T02:00:00Z', recordsIncluded: 13640 },
];

export const INITIAL_RESOURCE_POOL: CentralResourcePoolItem[] = [
  { id: 'pool-1', name: 'SDRF Rapid Response Squads', category: 'Rescue Teams', totalUnits: 8, availableUnits: 4, deployedUnits: 4, unitLabel: 'Squads', hubLocation: 'Pune Regional Command', shortageThreshold: 2 },
  { id: 'pool-2', name: '108 ALS Trauma Ambulances', category: 'Ambulances', totalUnits: 38, availableUnits: 16, deployedUnits: 22, unitLabel: 'Vehicles', hubLocation: 'Pune & PCMC Fleet', shortageThreshold: 8 },
  { id: 'pool-3', name: 'Inflatable Motorized Rescue Boats', category: 'Rescue Boats', totalUnits: 14, availableUnits: 6, deployedUnits: 8, unitLabel: 'Boats', hubLocation: 'Wanowrie & Khadakwasla Depot', shortageThreshold: 4 },
  { id: 'pool-4', name: 'Portable Oxygen & Trauma Ventilators', category: 'Medical Equipment', totalUnits: 60, availableUnits: 18, deployedUnits: 42, unitLabel: 'Units', hubLocation: 'Civil Medical Store', shortageThreshold: 20 },
  { id: 'pool-5', name: 'Hazmat Suits & Structural Helmets', category: 'Safety Equipment', totalUnits: 120, availableUnits: 74, deployedUnits: 46, unitLabel: 'Kits', hubLocation: 'Bhosari MIDC Staging', shortageThreshold: 25 },
  { id: 'pool-6', name: 'Emergency Drinking Water & MRE Rations', category: 'Food & Water', totalUnits: 12000, availableUnits: 7800, deployedUnits: 4200, unitLabel: 'Packs', hubLocation: 'Balewadi Civil Supply', shortageThreshold: 3000 },
  { id: 'pool-7', name: 'Verified Relief Shelter Beds', category: 'Shelters', totalUnits: 1500, availableUnits: 1042, deployedUnits: 458, unitLabel: 'Beds', hubLocation: 'Pune District Network', shortageThreshold: 250 },
];
