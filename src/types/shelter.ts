import { OrgDocument, VerificationStatus } from './hospital';
import { SeverityLevel } from './incident';

export interface SupplyInventory {
  waterLiters: number;
  waterTargetLiters: number;
  foodMeals: number;
  foodTargetMeals: number;
  medicalKits: number;
  blankets: number;
  hygieneKits: number;
}

export interface RehabResident {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  originIncidentId: string;
  roomNumber: string;
  medicalNeeds: string;
  status: 'Admitted' | 'Under Observation' | 'Discharged';
  admittedAt: string;
  dischargedAt?: string;
}

export interface RehabCenterRecord {
  id: string;
  name: string;
  registrationNumber: string;
  address: {
    fullAddress: string;
    city: string;
    district: string;
    state: string;
    pinCode: string;
    latitude: number;
    longitude: number;
  };
  contactNumber: string;
  officialEmail: string;
  administrator: {
    name: string;
    designation: string;
    phone: string;
    email: string;
  };
  totalCapacity: number;
  occupiedCapacity: number;
  totalRooms: number;
  availableRooms: number;
  incomingAdmissions: number;
  facilities: string[];
  geographicCoverage: string[];
  supplies: SupplyInventory;
  emergencyRequirements: string[];
  residents: RehabResident[];
  documents: OrgDocument[];
  verificationStatus: VerificationStatus;
  updatedAt: string;
}

export type NgoServiceCategory =
  | 'Shelter and relief camp management'
  | 'Food distribution'
  | 'Drinking water supply'
  | 'Medical assistance'
  | 'Rescue and evacuation support'
  | 'Clothing and essential supplies'
  | 'Sanitation and hygiene'
  | 'Child and women assistance'
  | 'Animal rescue'
  | 'Transportation and logistics';

export interface NgoVolunteer {
  id: string;
  name: string;
  role: string;
  phone: string;
  skills: string[];
  status: 'Active' | 'Deployed' | 'Standby';
  assignedArea: string;
}

export interface NgoDistribution {
  id: string;
  date: string;
  area: string;
  serviceCategory: NgoServiceCategory;
  itemsDistributed: string;
  beneficiariesCount: number;
  leadVolunteer: string;
}

export interface NgoAssistanceRequest {
  id: string;
  fromLocation: string;
  incidentId?: string;
  requestedService: NgoServiceCategory;
  peopleAffected: number;
  urgency: SeverityLevel;
  status: 'Pending' | 'Accepted' | 'In Progress' | 'Completed';
  notes: string;
  createdAt: string;
}

export interface NgoRecord {
  id: string;
  name: string;
  registrationType: 'Trust' | 'Society' | 'Section 8 Company';
  registrationNumber: string;
  panNumber: string;
  darpanUniqueId: string;
  yearEstablished: number;
  website: string;
  logoUrl?: string;
  address: {
    completeAddress: string;
    city: string;
    district: string;
    state: string;
    pinCode: string;
    latitude: number;
    longitude: number;
  };
  officialEmail: string;
  officialContact: string;
  authorizedRepresentative: {
    fullName: string;
    designation: string;
    mobile: string;
    email: string;
    idProofNumber: string;
  };
  services: NgoServiceCategory[];
  coverage: {
    states: string[];
    districts: string[];
    cities: string[];
  };
  volunteers: NgoVolunteer[];
  distributions: NgoDistribution[];
  assistanceRequests: NgoAssistanceRequest[];
  supplies: SupplyInventory;
  ongoingAssignments: string[];
  documents: OrgDocument[];
  verificationStatus: VerificationStatus;
  updatedAt: string;
}

export interface GovtComplexRecord {
  id: string;
  name: string;
  departmentName: string;
  officialIdNumber: string;
  address: {
    fullAddress: string;
    city: string;
    district: string;
    state: string;
    pinCode: string;
    latitude: number;
    longitude: number;
  };
  contactNumber: string;
  officialEmail: string;
  authorizedOfficer: {
    name: string;
    rank: string;
    phone: string;
    email: string;
  };
  totalCapacity: number;
  occupiedCapacity: number;
  availableHalls: number;
  emergencyFacilities: string[];
  powerBackupStatus: 'Active - DG 250kVA' | 'Standby' | 'Grid Only';
  waterSupplyLiters: number;
  foodPacketsAvailable: number;
  disasterPreparednessInfo: string;
  activeAssignments: string[];
  documents: OrgDocument[];
  verificationStatus: VerificationStatus;
  updatedAt: string;
}
