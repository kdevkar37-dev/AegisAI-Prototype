import { DisasterCategory, SeverityLevel } from './incident';

export type MissionStatus =
  | 'Assigned'
  | 'Accepted'
  | 'Mobilizing'
  | 'On Scene'
  | 'In Progress'
  | 'Completed'
  | 'Rejected'
  | 'Cancelled'
  | 'On Hold'
  | 'Escalated';

export interface RescueMission {
  id: string;
  missionCode: string;
  incidentId: string;
  title: string;
  description: string;
  category: DisasterCategory;
  severity: SeverityLevel;
  locationName: string;
  latitude: number;
  longitude: number;
  affectedPopulation: number;
  assignedTeamId: string;
  assignedTeamName: string;
  assignedEquipment: string[];
  status: MissionStatus;
  rejectionReason?: string;
  escalatedReason?: string;
  estimatedEtaMinutes: number;
  recommendedRoute: string;
  assignedAt: string;
  updatedAt: string;
  completedAt?: string;
  missionReportSummary?: string;
  timeline: {
    timestamp: string;
    status: MissionStatus;
    note: string;
    actor: string;
  }[];
}

export interface TeamMember {
  id: string;
  name: string;
  rank: string;
  specialization: string;
  phone: string;
  status: 'Available' | 'Deployed' | 'On Rest';
}

export interface SdrfTeam {
  id: string;
  name: string;
  unitCode: string;
  leaderName: string;
  leaderPhone: string;
  baseLocation: string;
  latitude: number;
  longitude: number;
  availability: 'Available' | 'Deployed' | 'Standby';
  activeMissionId?: string;
  members: TeamMember[];
}

export type VictimStatus =
  | 'Reported'
  | 'Located'
  | 'Rescued'
  | 'Under Medical Care'
  | 'Transferred'
  | 'Unreachable'
  | 'Unaccounted For';

export interface VictimRecord {
  id: string;
  victimCode: string;
  missionId: string;
  incidentId: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  discoveryLocation: string;
  condition: 'Stable' | 'Serious' | 'Critical' | 'Deceased';
  injuries: string;
  medicalRequirements: string[];
  status: VictimStatus;
  transferredToType?: 'Hospital' | 'Shelter';
  transferredToId?: string;
  transferredToName?: string;
  registeredBy: string;
  registeredAt: string;
  handoverHistory: {
    timestamp: string;
    action: string;
    destination: string;
    notes: string;
  }[];
}

export interface EquipmentItem {
  id: string;
  name: string;
  category:
    | 'Rescue boats'
    | 'Life jackets'
    | 'Ropes'
    | 'First-aid kits'
    | 'Stretchers'
    | 'Rescue vehicles'
    | 'Communication equipment'
    | 'Safety equipment';
  totalQuantity: number;
  availableQuantity: number;
  deployedQuantity: number;
  damagedQuantity: number;
  missingQuantity: number;
  assignedTeamId: string;
  lastCheckedAt: string;
}

export interface FieldReport {
  id: string;
  missionId: string;
  incidentId: string;
  authorName: string;
  reportType: 'Progress Update' | 'Road Blockage' | 'Infrastructure Damage' | 'Additional Victims' | 'New Hazard';
  summary: string;
  severityUpdate?: SeverityLevel;
  additionalVictimsCount?: number;
  mediaAttachments: { name: string; kind: 'image' | 'video'; previewUrl: string }[];
  latitude: number;
  longitude: number;
  createdAt: string;
}

export interface BlockedRoad {
  id: string;
  roadName: string;
  reason: string;
  severity: SeverityLevel;
  latitude: number;
  longitude: number;
  reportedBy: string;
  reportedAt: string;
  cleared: boolean;
}

export interface CommsMessage {
  id: string;
  channel: 'Team Alpha' | 'Command HQ' | 'All Units' | 'SOS Priority';
  senderName: string;
  senderRole: string;
  message: string;
  isSos?: boolean;
  coordinates?: { lat: number; lng: number };
  timestamp: string;
}

export interface TrainingRecord {
  id: string;
  title: string;
  category: 'SOP' | 'Safety Protocol' | 'Certification' | 'Drill Schedule';
  summary: string;
  dateOrValidity: string;
  status: 'Active' | 'Completed' | 'Upcoming';
  checklist?: string[];
}
