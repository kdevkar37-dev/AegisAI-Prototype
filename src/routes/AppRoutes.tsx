import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';

// Public & AI
import { LandingPage } from '@/pages/landing/LandingPage';
import { LoginPage } from '@/pages/landing/LoginPage';
import { RegisterPage } from '@/pages/landing/RegisterPage';
import { MultiAgentArchitecturePage } from '@/pages/ai/MultiAgentArchitecturePage';

// Citizen
import { CitizenDashboardPage } from '@/pages/citizen/CitizenDashboardPage';
import { ReportEmergencyPage } from '@/pages/citizen/ReportEmergencyPage';
import { ReportTrackingPage } from '@/pages/citizen/ReportTrackingPage';
import { NearbyServicesPage } from '@/pages/citizen/NearbyServicesPage';
import { CitizenProfilePage } from '@/pages/citizen/CitizenProfilePage';

// Hospital
import { HospitalDashboardPage } from '@/pages/hospital/HospitalDashboardPage';
import { HospitalRegistrationPage } from '@/pages/hospital/HospitalRegistrationPage';
import { BedInfrastructurePage } from '@/pages/hospital/BedInfrastructurePage';
import { PatientCoordinationPage } from '@/pages/hospital/PatientCoordinationPage';
import { HospitalDisasterResponsePage } from '@/pages/hospital/HospitalDisasterResponsePage';

// Shelter (Rehab, NGO, Govt Complex)
import { ShelterDashboardPage } from '@/pages/shelter/ShelterDashboardPage';
import { ShelterRegistrationPage } from '@/pages/shelter/ShelterRegistrationPage';
import { ShelterOperationsPage } from '@/pages/shelter/ShelterOperationsPage';
import { ShelterInventoryPage } from '@/pages/shelter/ShelterInventoryPage';

// Admin
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { UserRoleManagementPage } from '@/pages/admin/UserRoleManagementPage';
import { OrganizationManagementPage } from '@/pages/admin/OrganizationManagementPage';
import { IncidentManagementPage } from '@/pages/admin/IncidentManagementPage';
import { ResourceManagementPage } from '@/pages/admin/ResourceManagementPage';
import { AIAgentManagementPage } from '@/pages/admin/AIAgentManagementPage';
import { AlertsNotificationsPage } from '@/pages/admin/AlertsNotificationsPage';
import { SystemConfigPage } from '@/pages/admin/SystemConfigPage';
import {
  BackupRecoveryPage,
  SecurityAuditLogsPage,
  SystemHealthPage,
} from '@/pages/admin/AuditHealthBackupPages';
import { ReportsAnalyticsPage } from '@/pages/admin/ReportsAnalyticsPage';

// SDRF Responder
import { ResponderDashboardPage } from '@/pages/responder/ResponderDashboardPage';
import { MissionManagementPage } from '@/pages/responder/MissionManagementPage';
import { LiveResponderMapPage } from '@/pages/responder/LiveResponderMapPage';
import { VictimManagementPage } from '@/pages/responder/VictimManagementPage';
import {
  AIRescueAssistantPage,
  EmergencyCommsCentrePage,
  EquipmentManagementPage,
  FieldReportsPage,
  MedicalCoordinationPage,
  TeamManagementPage,
  TrainingGuidelinesPage,
} from '@/pages/responder/ResponderFieldOpsPages';

export const AppRoutes: React.FC = () => (
  <Routes>
    {/* Public Routes */}
    <Route path="/" element={<LandingPage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route path="/ai-architecture" element={<MultiAgentArchitecturePage />} />

    {/* Citizen Portal */}
    <Route path="/citizen/dashboard" element={<ProtectedRoute allowedRoles={['citizen']}><CitizenDashboardPage /></ProtectedRoute>} />
    <Route path="/citizen/report" element={<ProtectedRoute allowedRoles={['citizen']}><ReportEmergencyPage /></ProtectedRoute>} />
    <Route path="/citizen/report-human" element={<ProtectedRoute allowedRoles={['citizen']}><ReportEmergencyPage humanCausedMode /></ProtectedRoute>} />
    <Route path="/citizen/reports" element={<ProtectedRoute allowedRoles={['citizen']}><ReportTrackingPage /></ProtectedRoute>} />
    <Route path="/citizen/services" element={<ProtectedRoute allowedRoles={['citizen']}><NearbyServicesPage /></ProtectedRoute>} />
    <Route path="/citizen/profile" element={<ProtectedRoute allowedRoles={['citizen']}><CitizenProfilePage /></ProtectedRoute>} />

    {/* Hospital Portal */}
    <Route path="/hospital/dashboard" element={<ProtectedRoute allowedRoles={['hospital']}><HospitalDashboardPage /></ProtectedRoute>} />
    <Route path="/hospital/register" element={<ProtectedRoute allowedRoles={['hospital']}><HospitalRegistrationPage /></ProtectedRoute>} />
    <Route path="/hospital/profile" element={<ProtectedRoute allowedRoles={['hospital']}><HospitalRegistrationPage isProfileMode /></ProtectedRoute>} />
    <Route path="/hospital/infrastructure" element={<ProtectedRoute allowedRoles={['hospital']}><BedInfrastructurePage /></ProtectedRoute>} />
    <Route path="/hospital/patients" element={<ProtectedRoute allowedRoles={['hospital']}><PatientCoordinationPage /></ProtectedRoute>} />
    <Route path="/hospital/disaster-response" element={<ProtectedRoute allowedRoles={['hospital']}><HospitalDisasterResponsePage /></ProtectedRoute>} />

    {/* Shelter Management Portal (Rehab, NGO, Govt Complex) */}
    <Route path="/shelter/dashboard" element={<ProtectedRoute allowedRoles={['shelter']}><ShelterDashboardPage /></ProtectedRoute>} />
    <Route path="/shelter/register" element={<ProtectedRoute allowedRoles={['shelter']}><ShelterRegistrationPage /></ProtectedRoute>} />
    <Route path="/shelter/profile" element={<ProtectedRoute allowedRoles={['shelter']}><ShelterRegistrationPage isProfileMode /></ProtectedRoute>} />
    <Route path="/shelter/operations" element={<ProtectedRoute allowedRoles={['shelter']}><ShelterOperationsPage /></ProtectedRoute>} />
    <Route path="/shelter/inventory" element={<ProtectedRoute allowedRoles={['shelter']}><ShelterInventoryPage /></ProtectedRoute>} />
    <Route path="/shelter/requests" element={<ProtectedRoute allowedRoles={['shelter']}><ShelterInventoryPage /></ProtectedRoute>} />

    {/* System Admin Portal */}
    <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboardPage /></ProtectedRoute>} />
    <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><UserRoleManagementPage /></ProtectedRoute>} />
    <Route path="/admin/organizations" element={<ProtectedRoute allowedRoles={['admin']}><OrganizationManagementPage /></ProtectedRoute>} />
    <Route path="/admin/incidents" element={<ProtectedRoute allowedRoles={['admin']}><IncidentManagementPage /></ProtectedRoute>} />
    <Route path="/admin/resources" element={<ProtectedRoute allowedRoles={['admin']}><ResourceManagementPage /></ProtectedRoute>} />
    <Route path="/admin/ai-agents" element={<ProtectedRoute allowedRoles={['admin']}><AIAgentManagementPage /></ProtectedRoute>} />
    <Route path="/admin/alerts" element={<ProtectedRoute allowedRoles={['admin']}><AlertsNotificationsPage /></ProtectedRoute>} />
    <Route path="/admin/config" element={<ProtectedRoute allowedRoles={['admin']}><SystemConfigPage /></ProtectedRoute>} />
    <Route path="/admin/audit-logs" element={<ProtectedRoute allowedRoles={['admin']}><SecurityAuditLogsPage /></ProtectedRoute>} />
    <Route path="/admin/health" element={<ProtectedRoute allowedRoles={['admin']}><SystemHealthPage /></ProtectedRoute>} />
    <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['admin']}><ReportsAnalyticsPage /></ProtectedRoute>} />
    <Route path="/admin/backup" element={<ProtectedRoute allowedRoles={['admin']}><BackupRecoveryPage /></ProtectedRoute>} />

    {/* SDRF Responder Portal */}
    <Route path="/responder/dashboard" element={<ProtectedRoute allowedRoles={['responder']}><ResponderDashboardPage /></ProtectedRoute>} />
    <Route path="/responder/missions" element={<ProtectedRoute allowedRoles={['responder']}><MissionManagementPage /></ProtectedRoute>} />
    <Route path="/responder/history" element={<ProtectedRoute allowedRoles={['responder']}><MissionManagementPage historyOnly /></ProtectedRoute>} />
    <Route path="/responder/map" element={<ProtectedRoute allowedRoles={['responder']}><LiveResponderMapPage /></ProtectedRoute>} />
    <Route path="/responder/victims" element={<ProtectedRoute allowedRoles={['responder']}><VictimManagementPage /></ProtectedRoute>} />
    <Route path="/responder/team" element={<ProtectedRoute allowedRoles={['responder']}><TeamManagementPage /></ProtectedRoute>} />
    <Route path="/responder/equipment" element={<ProtectedRoute allowedRoles={['responder']}><EquipmentManagementPage /></ProtectedRoute>} />
    <Route path="/responder/comms" element={<ProtectedRoute allowedRoles={['responder']}><EmergencyCommsCentrePage /></ProtectedRoute>} />
    <Route path="/responder/field-reports" element={<ProtectedRoute allowedRoles={['responder']}><FieldReportsPage /></ProtectedRoute>} />
    <Route path="/responder/medical" element={<ProtectedRoute allowedRoles={['responder']}><MedicalCoordinationPage /></ProtectedRoute>} />
    <Route path="/responder/ai-assistant" element={<ProtectedRoute allowedRoles={['responder']}><AIRescueAssistantPage /></ProtectedRoute>} />
    <Route path="/responder/training" element={<ProtectedRoute allowedRoles={['responder']}><TrainingGuidelinesPage /></ProtectedRoute>} />

    {/* Fallback */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);
