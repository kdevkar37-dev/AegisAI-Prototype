export type DisasterCategory =
  | 'Flood'
  | 'Earthquake'
  | 'Landslide'
  | 'Cyclone'
  | 'Fire'
  | 'Industrial accident'
  | 'Building collapse'
  | 'Road accident'
  | 'Other natural disasters'
  | 'Human-caused incidents';

export type SeverityLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export type ReportStatus =
  | 'Submitted'
  | 'Under Verification'
  | 'Verified'
  | 'Response Assigned'
  | 'In Progress'
  | 'Resolved'
  | 'Rejected';

export interface AuthorityUpdate {
  id: string;
  timestamp: string;
  author: string;
  roleLabel: string;
  message: string;
  statusChangedTo?: ReportStatus;
}

export interface EvidenceFile {
  id: string;
  name: string;
  type: string;
  sizeLabel: string;
  previewUrl: string;
  uploadedAt: string;
}

export interface DisasterIncident {
  id: string;
  reportCode: string;
  isHumanCaused: boolean;
  humanCauseDetails?: {
    causeType: string;
    facilityOrSiteName: string;
    suspectedHazards: string[];
  };
  citizenId: string;
  citizenName: string;
  contactNumber: string;
  category: DisasterCategory;
  title: string;
  description: string;
  state: string;
  district: string;
  city: string;
  area: string;
  exactLocation: string;
  latitude: number;
  longitude: number;
  affectedPeople: number;
  immediateAssistanceCount: number;
  severity: SeverityLevel;
  status: ReportStatus;
  evidence: EvidenceFile[];
  additionalInfo: string;
  assignedAuthority?: string;
  linkedMissionIds: string[];
  mergedFromIds?: string[];
  aiAnalyzed: boolean;
  aiConfidenceScore?: number;
  createdAt: string;
  updatedAt: string;
  updates: AuthorityUpdate[];
}

export type AlertChannel = 'In-app' | 'Email' | 'SMS' | 'Push';

export interface EmergencyAlert {
  id: string;
  title: string;
  message: string;
  severity: SeverityLevel;
  targetAreas: string[];
  targetOrganizations: ('All' | 'Citizens' | 'Hospitals' | 'Shelters' | 'NGOs' | 'Govt Complexes' | 'SDRF')[];
  channels: AlertChannel[];
  templateName?: string;
  createdBy: string;
  createdAt: string;
  deliveryStats: {
    sent: number;
    delivered: number;
    failed: number;
  };
  active: boolean;
}

export interface NotificationItem {
  id: string;
  userId?: string;
  targetRole?: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical' | 'success';
  read: boolean;
  createdAt: string;
  link?: string;
}
