import { DisasterCategory, SeverityLevel } from './incident';

export type HospitalType =
  | 'Medical College'
  | 'General Hospital'
  | 'Multi-specialty Hospital'
  | 'Super-specialty Hospital';

export type HospitalCategory =
  | 'Government'
  | 'Private'
  | 'NGO'
  | 'Military'
  | 'Semi-Government';

export type VerificationStatus = 'Pending' | 'Verified' | 'Additional Docs Requested' | 'Rejected' | 'Suspended';

export interface OrgDocument {
  id: string;
  label: string;
  fileName: string;
  status: 'Verified' | 'Pending Review' | 'Missing' | 'Rejected';
  uploadedAt: string;
  previewUrl?: string;
}

export interface BloodStock {
  'A+': number;
  'A-': number;
  'B+': number;
  'B-': number;
  'O+': number;
  'O-': number;
  'AB+': number;
  'AB-': number;
}

export interface HospitalRecord {
  id: string;
  name: string;
  registrationNumber: string;
  nmcCertificateNumber: string;
  type: HospitalType;
  category: HospitalCategory;
  yearEstablished: number;
  website: string;
  officialEmail: string;
  contactNumber: string;
  logoUrl?: string;
  address: {
    fullAddress: string;
    street: string;
    landmark: string;
    taluka: string;
    city: string;
    district: string;
    state: string;
    pinCode: string;
    latitude: number;
    longitude: number;
  };
  administrator: {
    name: string;
    designation: string;
    phone: string;
    email: string;
    headDoctorName: string;
    headDoctorLicense: string;
  };
  infrastructure: {
    totalBeds: number;
    generalBedsTotal: number;
    generalBedsAvailable: number;
    icuBedsTotal: number;
    icuBedsAvailable: number;
    oxygenBedsTotal: number;
    oxygenBedsAvailable: number;
    emergencyBedsTotal: number;
    emergencyBedsAvailable: number;
    ambulancesTotal: number;
    ambulancesAvailable: number;
    bloodBankAvailable: boolean;
    bloodStock: BloodStock;
    generatorAvailable: boolean;
    generatorStatus: 'Operational' | 'Standby' | 'Maintenance';
    oxygenSupplyAvailable: boolean;
    oxygenSupplyPercent: number;
    ventilatorsAvailable: number;
    defibrillatorsAvailable: number;
  };
  specialties: string[];
  additionalServices: string[];
  disasterPreparedness: {
    hasResponseTeam: boolean;
    responseTeamSize: number;
    hasPreparednessPlan: boolean;
    fireSafetyCertificate: boolean;
    emergencyEntryExit: boolean;
    emergencyWaterSupply: boolean;
    backupPowerSupply: boolean;
    decontaminationFacility: boolean;
    emergencyCommunication: boolean;
    readinessCategories: Extract<
      DisasterCategory,
      'Flood' | 'Earthquake' | 'Fire' | 'Cyclone' | 'Landslide' | 'Industrial accident'
    >[];
  };
  documents: OrgDocument[];
  verificationStatus: VerificationStatus;
  rejectionReason?: string;
  activeAssignments: string[];
  medicalTeam: {
    id: string;
    name: string;
    specialty: string;
    role: string;
    onDuty: boolean;
    phone: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export type TransferStatus = 'Pending' | 'Accepted' | 'Rejected' | 'Admitted' | 'Discharged';

export interface PatientTransferRequest {
  id: string;
  victimId: string;
  victimName: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  missionId: string;
  incidentId: string;
  hospitalId: string;
  hospitalName: string;
  requestedByTeam: string;
  severity: SeverityLevel;
  injuries: string;
  medicalRequirements: string[];
  ambulanceNeeded: boolean;
  etaMinutes: number;
  status: TransferStatus;
  assignedWard?: string;
  assignedBedNumber?: string;
  rejectionReason?: string;
  requestedAt: string;
  updatedAt: string;
  handoverNotes?: string;
}

export interface OrgResourceRequest {
  id: string;
  requesterOrgId: string;
  requesterOrgName: string;
  requesterType: 'Hospital' | 'Rehabilitation Center' | 'NGO' | 'Government Complex' | 'SDRF';
  itemName: string;
  category: string;
  quantity: number;
  unit: string;
  urgency: SeverityLevel;
  status: 'Pending' | 'Approved' | 'Dispatched' | 'Rejected';
  reason: string;
  requestedAt: string;
  reviewedAt?: string;
}
