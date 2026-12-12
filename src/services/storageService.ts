import {
  AIAgentConfig,
  AIExecutionLog,
  AIPipelineRun,
  AuditLogEntry,
  BackupRecord,
  BlockedRoad,
  CentralResourcePoolItem,
  CommsMessage,
  DisasterIncident,
  EmergencyAlert,
  EquipmentItem,
  FieldReport,
  GovtComplexRecord,
  HospitalRecord,
  NgoRecord,
  NotificationItem,
  OrgResourceRequest,
  PatientTransferRequest,
  RehabCenterRecord,
  RescueMission,
  SdrfTeam,
  ServiceHealth,
  SystemConfig,
  TrainingRecord,
  UserAccount,
  VictimRecord,
} from '@/types';
import {
  INITIAL_AI_AGENTS,
  INITIAL_AI_LOGS,
  INITIAL_PIPELINE_RUNS,
} from '@/data/mockAIAgents';
import { INITIAL_ALERTS, INITIAL_INCIDENTS, INITIAL_NOTIFICATIONS } from '@/data/mockIncidents';
import {
  INITIAL_BLOCKED_ROADS,
  INITIAL_COMMS_MESSAGES,
  INITIAL_EQUIPMENT,
  INITIAL_FIELD_REPORTS,
  INITIAL_MISSIONS,
  INITIAL_SDRF_TEAMS,
  INITIAL_TRAINING_RECORDS,
  INITIAL_VICTIMS,
} from '@/data/mockMissions';
import {
  INITIAL_GOVT_COMPLEXES,
  INITIAL_HOSPITALS,
  INITIAL_NGOS,
  INITIAL_ORG_RESOURCE_REQUESTS,
  INITIAL_PATIENT_TRANSFERS,
  INITIAL_REHAB_CENTERS,
} from '@/data/mockOrganizations';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_BACKUPS,
  INITIAL_RESOURCE_POOL,
  INITIAL_SERVICE_HEALTH,
  INITIAL_SYSTEM_CONFIG,
} from '@/data/mockSystemData';
import { INITIAL_USERS } from '@/data/mockUsers';

export const STORAGE_KEY = 'aegisai_platform_state_v1';
export const AUTH_STORAGE_KEY = 'aegisai_auth_session_v1';

export interface AegisPersistedState {
  users: UserAccount[];
  incidents: DisasterIncident[];
  alerts: EmergencyAlert[];
  notifications: NotificationItem[];
  hospitals: HospitalRecord[];
  patientTransfers: PatientTransferRequest[];
  rehabCenters: RehabCenterRecord[];
  ngos: NgoRecord[];
  govtComplexes: GovtComplexRecord[];
  orgResourceRequests: OrgResourceRequest[];
  sdrfTeams: SdrfTeam[];
  missions: RescueMission[];
  victims: VictimRecord[];
  equipment: EquipmentItem[];
  fieldReports: FieldReport[];
  blockedRoads: BlockedRoad[];
  commsMessages: CommsMessage[];
  trainingRecords: TrainingRecord[];
  aiAgents: AIAgentConfig[];
  aiLogs: AIExecutionLog[];
  pipelineRuns: AIPipelineRun[];
  auditLogs: AuditLogEntry[];
  systemConfig: SystemConfig;
  serviceHealth: ServiceHealth[];
  backups: BackupRecord[];
  resourcePool: CentralResourcePoolItem[];
}

export function getInitialState(): AegisPersistedState {
  return {
    users: INITIAL_USERS,
    incidents: INITIAL_INCIDENTS,
    alerts: INITIAL_ALERTS,
    notifications: INITIAL_NOTIFICATIONS,
    hospitals: INITIAL_HOSPITALS,
    patientTransfers: INITIAL_PATIENT_TRANSFERS,
    rehabCenters: INITIAL_REHAB_CENTERS,
    ngos: INITIAL_NGOS,
    govtComplexes: INITIAL_GOVT_COMPLEXES,
    orgResourceRequests: INITIAL_ORG_RESOURCE_REQUESTS,
    sdrfTeams: INITIAL_SDRF_TEAMS,
    missions: INITIAL_MISSIONS,
    victims: INITIAL_VICTIMS,
    equipment: INITIAL_EQUIPMENT,
    fieldReports: INITIAL_FIELD_REPORTS,
    blockedRoads: INITIAL_BLOCKED_ROADS,
    commsMessages: INITIAL_COMMS_MESSAGES,
    trainingRecords: INITIAL_TRAINING_RECORDS,
    aiAgents: INITIAL_AI_AGENTS,
    aiLogs: INITIAL_AI_LOGS,
    pipelineRuns: INITIAL_PIPELINE_RUNS,
    auditLogs: INITIAL_AUDIT_LOGS,
    systemConfig: INITIAL_SYSTEM_CONFIG,
    serviceHealth: INITIAL_SERVICE_HEALTH,
    backups: INITIAL_BACKUPS,
    resourcePool: INITIAL_RESOURCE_POOL,
  };
}

export function loadPersistedState(): AegisPersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialState();
    const parsed = JSON.parse(raw) as Partial<AegisPersistedState>;
    const defaults = getInitialState();
    return { ...defaults, ...parsed };
  } catch {
    return getInitialState();
  }
}

export function savePersistedState(state: AegisPersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in prototype mode
  }
}

export function resetPersistedState(): AegisPersistedState {
  const fresh = getInitialState();
  savePersistedState(fresh);
  return fresh;
}
