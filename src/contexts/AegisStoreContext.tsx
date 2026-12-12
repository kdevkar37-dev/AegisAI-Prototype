import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  AIAgentConfig,
  AIPipelineRun,
  AlertChannel,
  AuditLogEntry,
  BackupRecord,
  BlockedRoad,
  CommsMessage,
  DisasterIncident,
  EmergencyAlert,
  EquipmentItem,
  FieldReport,
  GovtComplexRecord,
  HospitalRecord,
  MissionStatus,
  NgoAssistanceRequest,
  NgoDistribution,
  NgoRecord,
  NgoVolunteer,
  OrgResourceRequest,
  PatientTransferRequest,
  RehabCenterRecord,
  RehabResident,
  ReportStatus,
  RescueMission,
  SeverityLevel,
  SystemConfig,
  UserAccount,
  VerificationStatus,
  VictimRecord,
  VictimStatus,
} from '@/types';
import {
  AegisPersistedState,
  loadPersistedState,
  resetPersistedState,
  savePersistedState,
} from '@/services/storageService';
import { buildSimulatedPipelineRun } from '@/services/aiSimulatorService';
import { generateId } from '@/utils/formatters';

interface StoreContextValue extends AegisPersistedState {
  submitIncident: (
    payload: Omit<
      DisasterIncident,
      'id' | 'reportCode' | 'status' | 'linkedMissionIds' | 'aiAnalyzed' | 'createdAt' | 'updatedAt' | 'updates'
    >
  ) => DisasterIncident;
  updateIncidentStatus: (
    incidentId: string,
    status: ReportStatus,
    actorName: string,
    roleLabel: string,
    note: string,
    severity?: SeverityLevel
  ) => void;
  addCitizenFollowUp: (incidentId: string, author: string, note: string) => void;
  mergeIncidents: (primaryId: string, duplicateId: string, actorName: string) => void;
  createMission: (
    payload: Omit<RescueMission, 'id' | 'missionCode' | 'assignedAt' | 'updatedAt' | 'timeline'>
  ) => RescueMission;
  updateMissionStatus: (
    missionId: string,
    status: MissionStatus,
    actorName: string,
    note: string,
    reason?: string
  ) => void;
  registerVictim: (
    payload: Omit<VictimRecord, 'id' | 'victimCode' | 'registeredAt' | 'handoverHistory'>
  ) => VictimRecord;
  updateVictimStatus: (victimId: string, status: VictimStatus, note: string) => void;
  createHospitalTransfer: (
    payload: Omit<PatientTransferRequest, 'id' | 'status' | 'requestedAt' | 'updatedAt'>
  ) => PatientTransferRequest;
  respondToHospitalTransfer: (
    transferId: string,
    decision: 'Accepted' | 'Rejected' | 'Admitted' | 'Discharged',
    details?: { assignedWard?: string; assignedBedNumber?: string; rejectionReason?: string; handoverNotes?: string }
  ) => void;
  transferVictimToShelter: (victimId: string, shelterId: string, shelterName: string) => void;
  updateHospitalInfrastructure: (
    hospitalId: string,
    infra: HospitalRecord['infrastructure']
  ) => void;
  upsertHospital: (hospital: HospitalRecord) => void;
  updateRehabCenter: (rehab: RehabCenterRecord) => void;
  addOrUpdateResident: (rehabId: string, resident: RehabResident) => void;
  updateNgo: (ngo: NgoRecord) => void;
  addNgoVolunteer: (ngoId: string, volunteer: NgoVolunteer) => void;
  addNgoDistribution: (ngoId: string, dist: NgoDistribution) => void;
  updateNgoAssistanceRequest: (
    ngoId: string,
    requestId: string,
    status: NgoAssistanceRequest['status']
  ) => void;
  updateGovtComplex: (complex: GovtComplexRecord) => void;
  submitOrgResourceRequest: (
    req: Omit<OrgResourceRequest, 'id' | 'status' | 'requestedAt'>
  ) => void;
  reviewOrgResourceRequest: (
    requestId: string,
    status: 'Approved' | 'Dispatched' | 'Rejected'
  ) => void;
  addFieldReport: (report: Omit<FieldReport, 'id' | 'createdAt'>) => void;
  reportBlockedRoad: (road: Omit<BlockedRoad, 'id' | 'reportedAt' | 'cleared'>) => void;
  clearBlockedRoad: (roadId: string) => void;
  updateEquipmentItem: (item: EquipmentItem) => void;
  sendCommsMessage: (msg: Omit<CommsMessage, 'id' | 'timestamp'>) => void;
  upsertUser: (user: UserAccount) => void;
  verifyOrganization: (
    orgKind: 'hospital' | 'rehab' | 'ngo' | 'govt',
    orgId: string,
    status: VerificationStatus,
    actorName: string,
    reason?: string
  ) => void;
  publishAlert: (payload: {
    title: string;
    message: string;
    severity: SeverityLevel;
    targetAreas: string[];
    targetOrganizations: EmergencyAlert['targetOrganizations'];
    channels: AlertChannel[];
    templateName?: string;
    createdBy: string;
  }) => void;
  markNotificationRead: (notificationId: string) => void;
  toggleAIAgentStatus: (agentId: AIAgentConfig['id'], status: AIAgentConfig['status']) => void;
  runAIPipelineSimulation: (incidentId: string) => AIPipelineRun | null;
  approveAIPipelineAndDispatch: (
    runId: string,
    actorName: string,
    teamId: string
  ) => RescueMission | null;
  updateSystemConfig: (config: SystemConfig) => void;
  createBackup: (label: string, type: 'Scheduled' | 'Manual') => BackupRecord;
  restoreBackup: (backupId: string, actorName: string) => void;
  addAuditLog: (entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => void;
  resetDemoData: () => void;
}

const AegisStoreContext = createContext<StoreContextValue | undefined>(undefined);

export const AegisStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AegisPersistedState>(() => loadPersistedState());

  const commit = useCallback((updater: (prev: AegisPersistedState) => AegisPersistedState) => {
    setState((prev) => {
      const next = updater(prev);
      savePersistedState(next);
      return next;
    });
  }, []);

  const appendAudit = (
    prev: AegisPersistedState,
    entry: Omit<AuditLogEntry, 'id' | 'timestamp'>
  ): AuditLogEntry[] => [
    { ...entry, id: generateId('AUD'), timestamp: new Date().toISOString() },
    ...prev.auditLogs,
  ];

  const submitIncident: StoreContextValue['submitIncident'] = useCallback(
    (payload) => {
      const now = new Date().toISOString();
      const newIncident: DisasterIncident = {
        ...payload,
        id: generateId('INC'),
        reportCode: generateId('AEG-RPT'),
        status: 'Submitted',
        linkedMissionIds: [],
        aiAnalyzed: false,
        createdAt: now,
        updatedAt: now,
        updates: [
          {
            id: generateId('UPD'),
            timestamp: now,
            author: payload.citizenName,
            roleLabel: 'Citizen',
            message: 'Emergency incident report submitted.',
            statusChangedTo: 'Submitted',
          },
        ],
      };

      commit((prev) => ({
        ...prev,
        incidents: [newIncident, ...prev.incidents],
        notifications: [
          {
            id: generateId('NOT'),
            targetRole: 'admin',
            title: `New ${newIncident.severity} Incident: ${newIncident.reportCode}`,
            message: `${newIncident.category} reported in ${newIncident.area}, ${newIncident.city}.`,
            severity: newIncident.severity === 'Critical' ? 'critical' : 'warning',
            read: false,
            createdAt: now,
            link: '/admin/incidents',
          },
          ...prev.notifications,
        ],
        auditLogs: appendAudit(prev, {
          actorName: payload.citizenName,
          actorRole: 'Citizen',
          category: 'Incident Modification',
          action: `Submitted Incident ${newIncident.reportCode}`,
          targetEntity: newIncident.reportCode,
          details: `${newIncident.category} in ${newIncident.area} (${newIncident.severity})`,
        }),
      }));

      return newIncident;
    },
    [commit]
  );

  const updateIncidentStatus: StoreContextValue['updateIncidentStatus'] = useCallback(
    (incidentId, status, actorName, roleLabel, note, severity) => {
      const now = new Date().toISOString();
      commit((prev) => {
        const target = prev.incidents.find((i) => i.id === incidentId);
        return {
          ...prev,
          incidents: prev.incidents.map((inc) =>
            inc.id === incidentId
              ? {
                  ...inc,
                  status,
                  severity: severity ?? inc.severity,
                  assignedAuthority: roleLabel === 'System Admin' ? actorName : inc.assignedAuthority,
                  updatedAt: now,
                  updates: [
                    ...inc.updates,
                    {
                      id: generateId('UPD'),
                      timestamp: now,
                      author: actorName,
                      roleLabel,
                      message: note,
                      statusChangedTo: status,
                    },
                  ],
                }
              : inc
          ),
          notifications: target
            ? [
                {
                  id: generateId('NOT'),
                  targetRole: 'citizen',
                  title: `Incident ${target.reportCode} -> ${status}`,
                  message: note,
                  severity: status === 'Rejected' ? 'warning' : 'info',
                  read: false,
                  createdAt: now,
                  link: '/citizen/reports',
                },
                ...prev.notifications,
              ]
            : prev.notifications,
          auditLogs: appendAudit(prev, {
            actorName,
            actorRole: roleLabel,
            category: 'Incident Modification',
            action: `Updated ${target?.reportCode || incidentId} to ${status}`,
            targetEntity: target?.reportCode || incidentId,
            details: note,
          }),
        };
      });
    },
    [commit]
  );

  const addCitizenFollowUp: StoreContextValue['addCitizenFollowUp'] = useCallback(
    (incidentId, author, note) => {
      const now = new Date().toISOString();
      commit((prev) => ({
        ...prev,
        incidents: prev.incidents.map((inc) =>
          inc.id === incidentId
            ? {
                ...inc,
                updatedAt: now,
                updates: [
                  ...inc.updates,
                  { id: generateId('UPD'), timestamp: now, author, roleLabel: 'Citizen Follow-up', message: note },
                ],
              }
            : inc
        ),
      }));
    },
    [commit]
  );

  const mergeIncidents: StoreContextValue['mergeIncidents'] = useCallback(
    (primaryId, duplicateId, actorName) => {
      const now = new Date().toISOString();
      commit((prev) => {
        const dup = prev.incidents.find((i) => i.id === duplicateId);
        if (!dup) return prev;
        return {
          ...prev,
          incidents: prev.incidents
            .filter((i) => i.id !== duplicateId)
            .map((inc) =>
              inc.id === primaryId
                ? {
                    ...inc,
                    affectedPeople: inc.affectedPeople + dup.affectedPeople,
                    mergedFromIds: [...(inc.mergedFromIds || []), dup.reportCode],
                    updatedAt: now,
                    updates: [
                      ...inc.updates,
                      {
                        id: generateId('UPD'),
                        timestamp: now,
                        author: actorName,
                        roleLabel: 'System Admin',
                        message: `Merged duplicate report ${dup.reportCode} into this incident.`,
                      },
                    ],
                  }
                : inc
            ),
          auditLogs: appendAudit(prev, {
            actorName,
            actorRole: 'System Admin',
            category: 'Incident Modification',
            action: 'Merged Duplicate Incident',
            targetEntity: primaryId,
            details: `Merged ${dup.reportCode} into ${primaryId}`,
          }),
        };
      });
    },
    [commit]
  );

  const createMission: StoreContextValue['createMission'] = useCallback(
    (payload) => {
      const now = new Date().toISOString();
      const mission: RescueMission = {
        ...payload,
        id: generateId('MSN-ID'),
        missionCode: generateId('MSN'),
        assignedAt: now,
        updatedAt: now,
        timeline: [
          {
            timestamp: now,
            status: payload.status,
            note: 'Mission dispatched from Command Operations.',
            actor: 'Vikramaditya Gokhale',
          },
        ],
      };

      commit((prev) => ({
        ...prev,
        missions: [mission, ...prev.missions],
        incidents: prev.incidents.map((inc) =>
          inc.id === payload.incidentId
            ? {
                ...inc,
                status: 'Response Assigned',
                linkedMissionIds: [...inc.linkedMissionIds, mission.missionCode],
                updatedAt: now,
                updates: [
                  ...inc.updates,
                  {
                    id: generateId('UPD'),
                    timestamp: now,
                    author: 'System Admin',
                    roleLabel: 'System Admin',
                    message: `Rescue Mission ${mission.missionCode} assigned to ${mission.assignedTeamName}.`,
                    statusChangedTo: 'Response Assigned',
                  },
                ],
              }
            : inc
        ),
        notifications: [
          {
            id: generateId('NOT'),
            targetRole: 'responder',
            title: `New Mission Assigned: ${mission.missionCode}`,
            message: `${mission.title} (${mission.severity}) at ${mission.locationName}.`,
            severity: 'critical',
            read: false,
            createdAt: now,
            link: '/responder/missions',
          },
          ...prev.notifications,
        ],
        auditLogs: appendAudit(prev, {
          actorName: 'Vikramaditya Gokhale',
          actorRole: 'System Admin',
          category: 'Resource Assignment',
          action: `Created Mission ${mission.missionCode}`,
          targetEntity: mission.missionCode,
          details: `Assigned to ${mission.assignedTeamName} for ${mission.locationName}`,
        }),
      }));

      return mission;
    },
    [commit]
  );

  const updateMissionStatus: StoreContextValue['updateMissionStatus'] = useCallback(
    (missionId, status, actorName, note, reason) => {
      const now = new Date().toISOString();
      commit((prev) => {
        const target = prev.missions.find((m) => m.id === missionId);
        const mappedIncidentStatus: ReportStatus | null =
          status === 'In Progress' || status === 'On Scene' || status === 'Mobilizing'
            ? 'In Progress'
            : status === 'Completed'
            ? 'Resolved'
            : null;

        return {
          ...prev,
          missions: prev.missions.map((m) =>
            m.id === missionId
              ? {
                  ...m,
                  status,
                  updatedAt: now,
                  completedAt: status === 'Completed' ? now : m.completedAt,
                  rejectionReason: status === 'Rejected' ? reason : m.rejectionReason,
                  escalatedReason: status === 'Escalated' ? reason : m.escalatedReason,
                  missionReportSummary: status === 'Completed' ? note : m.missionReportSummary,
                  timeline: [...m.timeline, { timestamp: now, status, note, actor: actorName }],
                }
              : m
          ),
          incidents:
            target && mappedIncidentStatus
              ? prev.incidents.map((inc) =>
                  inc.id === target.incidentId
                    ? {
                        ...inc,
                        status: mappedIncidentStatus,
                        updatedAt: now,
                        updates: [
                          ...inc.updates,
                          {
                            id: generateId('UPD'),
                            timestamp: now,
                            author: actorName,
                            roleLabel: 'SDRF Responder',
                            message: `Mission ${target.missionCode} -> ${status}: ${note}`,
                            statusChangedTo: mappedIncidentStatus,
                          },
                        ],
                      }
                    : inc
                )
              : prev.incidents,
          notifications: target
            ? [
                {
                  id: generateId('NOT'),
                  targetRole: 'admin',
                  title: `Mission ${target.missionCode}: ${status}`,
                  message: note,
                  severity: status === 'Escalated' || status === 'Rejected' ? 'warning' : 'info',
                  read: false,
                  createdAt: now,
                  link: '/admin/incidents',
                },
                ...prev.notifications,
              ]
            : prev.notifications,
        };
      });
    },
    [commit]
  );

  const registerVictim: StoreContextValue['registerVictim'] = useCallback(
    (payload) => {
      const now = new Date().toISOString();
      const victim: VictimRecord = {
        ...payload,
        id: generateId('VIC-ID'),
        victimCode: generateId('VIC'),
        registeredAt: now,
        handoverHistory: [
          {
            timestamp: now,
            action: 'Victim Registered on Scene',
            destination: payload.discoveryLocation,
            notes: `Condition: ${payload.condition}. Injuries: ${payload.injuries}`,
          },
        ],
      };
      commit((prev) => ({ ...prev, victims: [victim, ...prev.victims] }));
      return victim;
    },
    [commit]
  );

  const updateVictimStatus: StoreContextValue['updateVictimStatus'] = useCallback(
    (victimId, status, note) => {
      const now = new Date().toISOString();
      commit((prev) => ({
        ...prev,
        victims: prev.victims.map((v) =>
          v.id === victimId
            ? {
                ...v,
                status,
                handoverHistory: [
                  ...v.handoverHistory,
                  { timestamp: now, action: `Status -> ${status}`, destination: v.transferredToName || 'Field Sector', notes: note },
                ],
              }
            : v
        ),
      }));
    },
    [commit]
  );

  const createHospitalTransfer: StoreContextValue['createHospitalTransfer'] = useCallback(
    (payload) => {
      const now = new Date().toISOString();
      const transfer: PatientTransferRequest = {
        ...payload,
        id: generateId('TRF'),
        status: 'Pending',
        requestedAt: now,
        updatedAt: now,
      };

      commit((prev) => ({
        ...prev,
        patientTransfers: [transfer, ...prev.patientTransfers],
        victims: prev.victims.map((v) =>
          v.victimCode === payload.victimId || v.id === payload.victimId
            ? {
                ...v,
                status: 'Under Medical Care',
                transferredToType: 'Hospital',
                transferredToId: payload.hospitalId,
                transferredToName: payload.hospitalName,
                handoverHistory: [
                  ...v.handoverHistory,
                  {
                    timestamp: now,
                    action: 'Hospital Transfer Dispatched',
                    destination: payload.hospitalName,
                    notes: `ETA ${payload.etaMinutes} min (${payload.severity})`,
                  },
                ],
              }
            : v
        ),
        notifications: [
          {
            id: generateId('NOT'),
            targetRole: 'hospital',
            title: `Incoming Transfer: ${payload.victimName} (${payload.severity})`,
            message: `${payload.requestedByTeam} requests bed & trauma intake.`,
            severity: 'critical',
            read: false,
            createdAt: now,
            link: '/hospital/patients',
          },
          ...prev.notifications,
        ],
      }));

      return transfer;
    },
    [commit]
  );

  const respondToHospitalTransfer: StoreContextValue['respondToHospitalTransfer'] = useCallback(
    (transferId, decision, details) => {
      const now = new Date().toISOString();
      commit((prev) => {
        const target = prev.patientTransfers.find((t) => t.id === transferId);
        return {
          ...prev,
          patientTransfers: prev.patientTransfers.map((t) =>
            t.id === transferId
              ? {
                  ...t,
                  status: decision,
                  assignedWard: details?.assignedWard ?? t.assignedWard,
                  assignedBedNumber: details?.assignedBedNumber ?? t.assignedBedNumber,
                  rejectionReason: details?.rejectionReason ?? t.rejectionReason,
                  handoverNotes: details?.handoverNotes ?? t.handoverNotes,
                  updatedAt: now,
                }
              : t
          ),
          victims: target
            ? prev.victims.map((v) =>
                v.victimCode === target.victimId || v.id === target.victimId
                  ? {
                      ...v,
                      status: decision === 'Admitted' || decision === 'Accepted' ? 'Transferred' : v.status,
                      handoverHistory: [
                        ...v.handoverHistory,
                        {
                          timestamp: now,
                          action: `Hospital ${decision}`,
                          destination: target.hospitalName,
                          notes: details?.handoverNotes || details?.rejectionReason || `Bed ${details?.assignedBedNumber || 'Assigned'}`,
                        },
                      ],
                    }
                  : v
              )
            : prev.victims,
          notifications: target
            ? [
                {
                  id: generateId('NOT'),
                  targetRole: 'responder',
                  title: `Hospital Transfer ${decision}: ${target.victimName}`,
                  message: `${target.hospitalName} marked transfer as ${decision}.`,
                  severity: decision === 'Rejected' ? 'warning' : 'success',
                  read: false,
                  createdAt: now,
                  link: '/responder/medical',
                },
                ...prev.notifications,
              ]
            : prev.notifications,
        };
      });
    },
    [commit]
  );

  const transferVictimToShelter: StoreContextValue['transferVictimToShelter'] = useCallback(
    (victimId, shelterId, shelterName) => {
      const now = new Date().toISOString();
      commit((prev) => ({
        ...prev,
        victims: prev.victims.map((v) =>
          v.id === victimId
            ? {
                ...v,
                status: 'Transferred',
                transferredToType: 'Shelter',
                transferredToId: shelterId,
                transferredToName: shelterName,
                handoverHistory: [
                  ...v.handoverHistory,
                  {
                    timestamp: now,
                    action: 'Transferred to Relief Shelter',
                    destination: shelterName,
                    notes: 'Evacuee checked into safe shelter.',
                  },
                ],
              }
            : v
        ),
        rehabCenters: prev.rehabCenters.map((r) =>
          r.id === shelterId
            ? { ...r, occupiedCapacity: Math.min(r.totalCapacity, r.occupiedCapacity + 1), updatedAt: now }
            : r
        ),
      }));
    },
    [commit]
  );

  const updateHospitalInfrastructure: StoreContextValue['updateHospitalInfrastructure'] = useCallback(
    (hospitalId, infra) => {
      const now = new Date().toISOString();
      commit((prev) => ({
        ...prev,
        hospitals: prev.hospitals.map((h) =>
          h.id === hospitalId ? { ...h, infrastructure: infra, updatedAt: now } : h
        ),
      }));
    },
    [commit]
  );

  const upsertHospital: StoreContextValue['upsertHospital'] = useCallback(
    (hospital) => {
      commit((prev) => {
        const exists = prev.hospitals.some((h) => h.id === hospital.id);
        return {
          ...prev,
          hospitals: exists
            ? prev.hospitals.map((h) => (h.id === hospital.id ? hospital : h))
            : [hospital, ...prev.hospitals],
        };
      });
    },
    [commit]
  );

  const updateRehabCenter: StoreContextValue['updateRehabCenter'] = useCallback(
    (rehab) => {
      commit((prev) => ({
        ...prev,
        rehabCenters: prev.rehabCenters.some((r) => r.id === rehab.id)
          ? prev.rehabCenters.map((r) => (r.id === rehab.id ? rehab : r))
          : [rehab, ...prev.rehabCenters],
      }));
    },
    [commit]
  );

  const addOrUpdateResident: StoreContextValue['addOrUpdateResident'] = useCallback(
    (rehabId, resident) => {
      const now = new Date().toISOString();
      commit((prev) => ({
        ...prev,
        rehabCenters: prev.rehabCenters.map((r) => {
          if (r.id !== rehabId) return r;
          const exists = r.residents.some((res) => res.id === resident.id);
          const nextResidents = exists
            ? r.residents.map((res) => (res.id === resident.id ? resident : res))
            : [resident, ...r.residents];
          const activeCountChange = !exists && resident.status !== 'Discharged' ? 1 : 0;
          return {
            ...r,
            residents: nextResidents,
            occupiedCapacity: Math.min(r.totalCapacity, r.occupiedCapacity + activeCountChange),
            updatedAt: now,
          };
        }),
      }));
    },
    [commit]
  );

  const updateNgo: StoreContextValue['updateNgo'] = useCallback(
    (ngo) => {
      commit((prev) => ({
        ...prev,
        ngos: prev.ngos.some((n) => n.id === ngo.id)
          ? prev.ngos.map((n) => (n.id === ngo.id ? ngo : n))
          : [ngo, ...prev.ngos],
      }));
    },
    [commit]
  );

  const addNgoVolunteer: StoreContextValue['addNgoVolunteer'] = useCallback(
    (ngoId, volunteer) => {
      commit((prev) => ({
        ...prev,
        ngos: prev.ngos.map((n) =>
          n.id === ngoId ? { ...n, volunteers: [volunteer, ...n.volunteers], updatedAt: new Date().toISOString() } : n
        ),
      }));
    },
    [commit]
  );

  const addNgoDistribution: StoreContextValue['addNgoDistribution'] = useCallback(
    (ngoId, dist) => {
      commit((prev) => ({
        ...prev,
        ngos: prev.ngos.map((n) =>
          n.id === ngoId
            ? { ...n, distributions: [dist, ...n.distributions], updatedAt: new Date().toISOString() }
            : n
        ),
      }));
    },
    [commit]
  );

  const updateNgoAssistanceRequest: StoreContextValue['updateNgoAssistanceRequest'] = useCallback(
    (ngoId, requestId, status) => {
      commit((prev) => ({
        ...prev,
        ngos: prev.ngos.map((n) =>
          n.id === ngoId
            ? {
                ...n,
                assistanceRequests: n.assistanceRequests.map((req) =>
                  req.id === requestId ? { ...req, status } : req
                ),
                updatedAt: new Date().toISOString(),
              }
            : n
        ),
      }));
    },
    [commit]
  );

  const updateGovtComplex: StoreContextValue['updateGovtComplex'] = useCallback(
    (complex) => {
      commit((prev) => ({
        ...prev,
        govtComplexes: prev.govtComplexes.some((g) => g.id === complex.id)
          ? prev.govtComplexes.map((g) => (g.id === complex.id ? complex : g))
          : [complex, ...prev.govtComplexes],
      }));
    },
    [commit]
  );

  const submitOrgResourceRequest: StoreContextValue['submitOrgResourceRequest'] = useCallback(
    (req) => {
      const now = new Date().toISOString();
      const newReq: OrgResourceRequest = { ...req, id: generateId('ORES'), status: 'Pending', requestedAt: now };
      commit((prev) => ({
        ...prev,
        orgResourceRequests: [newReq, ...prev.orgResourceRequests],
        notifications: [
          {
            id: generateId('NOT'),
            targetRole: 'admin',
            title: `Resource Request: ${req.itemName}`,
            message: `${req.requesterOrgName} requested ${req.quantity} ${req.unit} (${req.urgency}).`,
            severity: req.urgency === 'Critical' ? 'critical' : 'warning',
            read: false,
            createdAt: now,
            link: '/admin/resources',
          },
          ...prev.notifications,
        ],
      }));
    },
    [commit]
  );

  const reviewOrgResourceRequest: StoreContextValue['reviewOrgResourceRequest'] = useCallback(
    (requestId, status) => {
      const now = new Date().toISOString();
      commit((prev) => ({
        ...prev,
        orgResourceRequests: prev.orgResourceRequests.map((r) =>
          r.id === requestId ? { ...r, status, reviewedAt: now } : r
        ),
      }));
    },
    [commit]
  );

  const addFieldReport: StoreContextValue['addFieldReport'] = useCallback(
    (report) => {
      const now = new Date().toISOString();
      const entry: FieldReport = { ...report, id: generateId('FR'), createdAt: now };
      commit((prev) => ({
        ...prev,
        fieldReports: [entry, ...prev.fieldReports],
        incidents:
          report.severityUpdate
            ? prev.incidents.map((inc) =>
                inc.id === report.incidentId
                  ? { ...inc, severity: report.severityUpdate!, updatedAt: now }
                  : inc
              )
            : prev.incidents,
      }));
    },
    [commit]
  );

  const reportBlockedRoad: StoreContextValue['reportBlockedRoad'] = useCallback(
    (road) => {
      const now = new Date().toISOString();
      commit((prev) => ({
        ...prev,
        blockedRoads: [
          { ...road, id: generateId('BR'), reportedAt: now, cleared: false },
          ...prev.blockedRoads,
        ],
      }));
    },
    [commit]
  );

  const clearBlockedRoad: StoreContextValue['clearBlockedRoad'] = useCallback(
    (roadId) => {
      commit((prev) => ({
        ...prev,
        blockedRoads: prev.blockedRoads.map((b) => (b.id === roadId ? { ...b, cleared: true } : b)),
      }));
    },
    [commit]
  );

  const updateEquipmentItem: StoreContextValue['updateEquipmentItem'] = useCallback(
    (item) => {
      commit((prev) => ({
        ...prev,
        equipment: prev.equipment.map((e) => (e.id === item.id ? item : e)),
      }));
    },
    [commit]
  );

  const sendCommsMessage: StoreContextValue['sendCommsMessage'] = useCallback(
    (msg) => {
      const now = new Date().toISOString();
      const entry: CommsMessage = { ...msg, id: generateId('MSG'), timestamp: now };
      commit((prev) => ({
        ...prev,
        commsMessages: [...prev.commsMessages, entry],
        notifications: msg.isSos
          ? [
              {
                id: generateId('NOT'),
                targetRole: 'admin',
                title: `SOS EMERGENCY BEACON — ${msg.senderName}`,
                message: msg.message,
                severity: 'critical',
                read: false,
                createdAt: now,
                link: '/admin/dashboard',
              },
              ...prev.notifications,
            ]
          : prev.notifications,
      }));
    },
    [commit]
  );

  const upsertUser: StoreContextValue['upsertUser'] = useCallback(
    (user) => {
      commit((prev) => {
        const exists = prev.users.some((u) => u.id === user.id);
        return {
          ...prev,
          users: exists ? prev.users.map((u) => (u.id === user.id ? user : u)) : [user, ...prev.users],
          auditLogs: appendAudit(prev, {
            actorName: 'System Admin',
            actorRole: 'System Admin',
            category: 'User Change',
            action: exists ? `Updated User ${user.name}` : `Created User ${user.name}`,
            targetEntity: user.email,
            details: `Role: ${user.role}, Status: ${user.status}`,
          }),
        };
      });
    },
    [commit]
  );

  const verifyOrganization: StoreContextValue['verifyOrganization'] = useCallback(
    (orgKind, orgId, status, actorName, reason) => {
      const now = new Date().toISOString();
      commit((prev) => ({
        ...prev,
        hospitals:
          orgKind === 'hospital'
            ? prev.hospitals.map((h) =>
                h.id === orgId ? { ...h, verificationStatus: status, rejectionReason: reason, updatedAt: now } : h
              )
            : prev.hospitals,
        rehabCenters:
          orgKind === 'rehab'
            ? prev.rehabCenters.map((r) => (r.id === orgId ? { ...r, verificationStatus: status, updatedAt: now } : r))
            : prev.rehabCenters,
        ngos:
          orgKind === 'ngo'
            ? prev.ngos.map((n) => (n.id === orgId ? { ...n, verificationStatus: status, updatedAt: now } : n))
            : prev.ngos,
        govtComplexes:
          orgKind === 'govt'
            ? prev.govtComplexes.map((g) => (g.id === orgId ? { ...g, verificationStatus: status, updatedAt: now } : g))
            : prev.govtComplexes,
        auditLogs: appendAudit(prev, {
          actorName,
          actorRole: 'System Admin',
          category: 'Org Verification',
          action: `${orgKind.toUpperCase()} -> ${status}`,
          targetEntity: orgId,
          details: reason || `Organization marked ${status}.`,
        }),
      }));
    },
    [commit]
  );

  const publishAlert: StoreContextValue['publishAlert'] = useCallback(
    (payload) => {
      const now = new Date().toISOString();
      const alert: EmergencyAlert = {
        ...payload,
        id: generateId('ALT'),
        createdAt: now,
        deliveryStats: {
          sent: 1250,
          delivered: 1238,
          failed: 12,
        },
        active: true,
      };
      commit((prev) => ({
        ...prev,
        alerts: [alert, ...prev.alerts],
        notifications: [
          {
            id: generateId('NOT'),
            title: alert.title,
            message: alert.message,
            severity: alert.severity === 'Critical' ? 'critical' : 'warning',
            read: false,
            createdAt: now,
          },
          ...prev.notifications,
        ],
      }));
    },
    [commit]
  );

  const markNotificationRead: StoreContextValue['markNotificationRead'] = useCallback(
    (notificationId) => {
      commit((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === notificationId ? { ...n, read: true } : n)),
      }));
    },
    [commit]
  );

  const toggleAIAgentStatus: StoreContextValue['toggleAIAgentStatus'] = useCallback(
    (agentId, status) => {
      commit((prev) => ({
        ...prev,
        aiAgents: prev.aiAgents.map((a) => (a.id === agentId ? { ...a, status } : a)),
      }));
    },
    [commit]
  );

  const runAIPipelineSimulation: StoreContextValue['runAIPipelineSimulation'] = useCallback(
    (incidentId) => {
      const incident = state.incidents.find((i) => i.id === incidentId);
      if (!incident) return null;
      const { run, logs } = buildSimulatedPipelineRun({
        incident,
        hospitals: state.hospitals,
        rehabCenters: state.rehabCenters,
        teams: state.sdrfTeams,
        blockedRoads: state.blockedRoads,
      });

      commit((prev) => ({
        ...prev,
        pipelineRuns: [run, ...prev.pipelineRuns],
        aiLogs: [...logs, ...prev.aiLogs],
        incidents: prev.incidents.map((inc) =>
          inc.id === incidentId ? { ...inc, aiAnalyzed: true, aiConfidenceScore: 95 } : inc
        ),
        aiAgents: prev.aiAgents.map((a) => ({
          ...a,
          totalExecutions: a.totalExecutions + 1,
          tokensUsedToday: a.tokensUsedToday + 550,
          lastExecutionAt: new Date().toISOString(),
        })),
      }));

      return run;
    },
    [state.incidents, state.hospitals, state.rehabCenters, state.sdrfTeams, state.blockedRoads, commit]
  );

  const approveAIPipelineAndDispatch: StoreContextValue['approveAIPipelineAndDispatch'] = useCallback(
    (runId, actorName, teamId) => {
      const run = state.pipelineRuns.find((r) => r.id === runId);
      const incident = state.incidents.find((i) => i.id === run?.incidentId);
      const team = state.sdrfTeams.find((t) => t.id === teamId) || state.sdrfTeams[0];
      if (!run || !incident || !team) return null;

      const now = new Date().toISOString();
      const mission: RescueMission = {
        id: generateId('MSN-ID'),
        missionCode: generateId('MSN'),
        incidentId: incident.id,
        title: `AI-Recommended Dispatch: ${incident.title}`,
        description: `Coordinated response generated via 6-Agent AI pipeline for ${incident.area}. Recommended Hospital: ${run.recommendedHospital}. Recommended Shelter: ${run.recommendedShelter}.`,
        category: incident.category,
        severity: incident.severity,
        locationName: `${incident.area}, ${incident.city}`,
        latitude: incident.latitude,
        longitude: incident.longitude,
        affectedPopulation: incident.affectedPeople,
        assignedTeamId: team.id,
        assignedTeamName: team.name,
        assignedEquipment:
          incident.category === 'Flood'
            ? ['Inflatable Rescue Boats', 'Life Jackets', 'First-Aid Kits', 'VHF Radios']
            : ['USAR Cutting Kit', 'Stretchers', 'First-Aid Kits', 'Safety Helmets'],
        status: 'Assigned',
        estimatedEtaMinutes: run.estimatedEtaMinutes,
        recommendedRoute: run.recommendedRoute,
        assignedAt: now,
        updatedAt: now,
        timeline: [
          {
            timestamp: now,
            status: 'Assigned',
            note: `Approved by ${actorName} from Multi-Agent Decision Support Brief.`,
            actor: actorName,
          },
        ],
      };

      commit((prev) => ({
        ...prev,
        pipelineRuns: prev.pipelineRuns.map((r) =>
          r.id === runId ? { ...r, overallStatus: 'Approved & Dispatched' } : r
        ),
        missions: [mission, ...prev.missions],
        incidents: prev.incidents.map((inc) =>
          inc.id === incident.id
            ? {
                ...inc,
                status: 'Response Assigned',
                linkedMissionIds: [...inc.linkedMissionIds, mission.missionCode],
                updatedAt: now,
                updates: [
                  ...inc.updates,
                  {
                    id: generateId('UPD'),
                    timestamp: now,
                    author: actorName,
                    roleLabel: 'System Admin',
                    message: `AI Recommendation approved; Mission ${mission.missionCode} assigned to ${team.name}.`,
                    statusChangedTo: 'Response Assigned',
                  },
                ],
              }
            : inc
        ),
        notifications: [
          {
            id: generateId('NOT'),
            targetRole: 'responder',
            title: `AI-Dispatched Mission: ${mission.missionCode}`,
            message: `${mission.title} assigned to ${team.name}.`,
            severity: 'critical',
            read: false,
            createdAt: now,
            link: '/responder/missions',
          },
          ...prev.notifications,
        ],
      }));

      return mission;
    },
    [state.pipelineRuns, state.incidents, state.sdrfTeams, commit]
  );

  const updateSystemConfig: StoreContextValue['updateSystemConfig'] = useCallback(
    (systemConfig) => {
      commit((prev) => ({ ...prev, systemConfig }));
    },
    [commit]
  );

  const createBackup: StoreContextValue['createBackup'] = useCallback(
    (label, type) => {
      const record: BackupRecord = {
        id: generateId('BKP'),
        label,
        type,
        sizeMb: Number((180 + Math.random() * 20).toFixed(1)),
        status: 'Completed',
        createdAt: new Date().toISOString(),
        recordsIncluded: state.incidents.length + state.users.length + state.missions.length + 14200,
      };
      commit((prev) => ({ ...prev, backups: [record, ...prev.backups] }));
      return record;
    },
    [state.incidents.length, state.users.length, state.missions.length, commit]
  );

  const restoreBackup: StoreContextValue['restoreBackup'] = useCallback(
    (backupId, actorName) => {
      commit((prev) => ({
        ...prev,
        auditLogs: appendAudit(prev, {
          actorName,
          actorRole: 'System Admin',
          category: 'Admin Action',
          action: 'Simulated Snapshot Restore',
          targetEntity: backupId,
          details: `Verified integrity and restored platform state from ${backupId} (simulation).`,
        }),
      }));
    },
    [commit]
  );

  const addAuditLog: StoreContextValue['addAuditLog'] = useCallback(
    (entry) => {
      commit((prev) => ({ ...prev, auditLogs: appendAudit(prev, entry) }));
    },
    [commit]
  );

  const resetDemoData = useCallback(() => {
    const fresh = resetPersistedState();
    setState(fresh);
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      ...state,
      submitIncident,
      updateIncidentStatus,
      addCitizenFollowUp,
      mergeIncidents,
      createMission,
      updateMissionStatus,
      registerVictim,
      updateVictimStatus,
      createHospitalTransfer,
      respondToHospitalTransfer,
      transferVictimToShelter,
      updateHospitalInfrastructure,
      upsertHospital,
      updateRehabCenter,
      addOrUpdateResident,
      updateNgo,
      addNgoVolunteer,
      addNgoDistribution,
      updateNgoAssistanceRequest,
      updateGovtComplex,
      submitOrgResourceRequest,
      reviewOrgResourceRequest,
      addFieldReport,
      reportBlockedRoad,
      clearBlockedRoad,
      updateEquipmentItem,
      sendCommsMessage,
      upsertUser,
      verifyOrganization,
      publishAlert,
      markNotificationRead,
      toggleAIAgentStatus,
      runAIPipelineSimulation,
      approveAIPipelineAndDispatch,
      updateSystemConfig,
      createBackup,
      restoreBackup,
      addAuditLog,
      resetDemoData,
    }),
    [
      state,
      submitIncident,
      updateIncidentStatus,
      addCitizenFollowUp,
      mergeIncidents,
      createMission,
      updateMissionStatus,
      registerVictim,
      updateVictimStatus,
      createHospitalTransfer,
      respondToHospitalTransfer,
      transferVictimToShelter,
      updateHospitalInfrastructure,
      upsertHospital,
      updateRehabCenter,
      addOrUpdateResident,
      updateNgo,
      addNgoVolunteer,
      addNgoDistribution,
      updateNgoAssistanceRequest,
      updateGovtComplex,
      submitOrgResourceRequest,
      reviewOrgResourceRequest,
      addFieldReport,
      reportBlockedRoad,
      clearBlockedRoad,
      updateEquipmentItem,
      sendCommsMessage,
      upsertUser,
      verifyOrganization,
      publishAlert,
      markNotificationRead,
      toggleAIAgentStatus,
      runAIPipelineSimulation,
      approveAIPipelineAndDispatch,
      updateSystemConfig,
      createBackup,
      restoreBackup,
      addAuditLog,
      resetDemoData,
    ]
  );

  return <AegisStoreContext.Provider value={value}>{children}</AegisStoreContext.Provider>;
};

export function useAegisStore(): StoreContextValue {
  const ctx = useContext(AegisStoreContext);
  if (!ctx) throw new Error('useAegisStore must be used within AegisStoreProvider');
  return ctx;
}
