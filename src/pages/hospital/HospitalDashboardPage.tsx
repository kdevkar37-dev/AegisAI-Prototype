import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Ambulance,
  BedDouble,
  HeartPulse,
  ShieldAlert,
  Stethoscope,
  UserPlus,
} from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { StatCard } from '@/components/dashboard/StatCard';
import { BarChartCard, DonutChartCard } from '@/components/charts/AnalyticsCharts';
import { Badge, Button, Card, CardBody, CardHeader, PageHeader, SeverityBadge, StatusBadge } from '@/components/common/UI';

export const HospitalDashboardPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { hospitals, patientTransfers, missions, orgResourceRequests } = useAegisStore();

  const hospital =
    hospitals.find((h) => h.id === currentUser?.organizationId) || hospitals[0];

  const infra = hospital.infrastructure;
  const totalAvailableBeds =
    infra.generalBedsAvailable +
    infra.icuBedsAvailable +
    infra.oxygenBedsAvailable +
    infra.emergencyBedsAvailable;
  const occupiedBeds = Math.max(0, infra.totalBeds - totalAvailableBeds);

  const myTransfers = patientTransfers.filter((t) => t.hospitalId === hospital.id);
  const pendingTransfers = myTransfers.filter((t) => t.status === 'Pending');
  const activeMissions = missions.filter((m) => hospital.activeAssignments.includes(m.missionCode));

  const bedChartData = [
    {
      ward: 'General',
      Occupied: Math.max(0, infra.generalBedsTotal - infra.generalBedsAvailable),
      Available: infra.generalBedsAvailable,
    },
    {
      ward: 'ICU',
      Occupied: Math.max(0, infra.icuBedsTotal - infra.icuBedsAvailable),
      Available: infra.icuBedsAvailable,
    },
    {
      ward: 'Oxygen',
      Occupied: Math.max(0, infra.oxygenBedsTotal - infra.oxygenBedsAvailable),
      Available: infra.oxygenBedsAvailable,
    },
    {
      ward: 'Emergency',
      Occupied: Math.max(0, infra.emergencyBedsTotal - infra.emergencyBedsAvailable),
      Available: infra.emergencyBedsAvailable,
    },
  ];

  const utilizationDonut = [
    { name: 'Occupied Beds', value: occupiedBeds, color: '#2563EB' },
    { name: 'Available Beds', value: totalAvailableBeds, color: '#10B981' },
  ];

  return (
    <PortalLayout>
      <PageHeader
        title={hospital.name}
        subtitle={`${hospital.type} (${hospital.category}) • ${hospital.address.city}, ${hospital.address.state}`}
        badge={<StatusBadge status={hospital.verificationStatus} />}
        actions={
          <>
            <Link to="/hospital/infrastructure">
              <Button variant="primary">
                <BedDouble className="h-4 w-4" /> Update Bed Capacity
              </Button>
            </Link>
            <Link to="/hospital/patients">
              <Button variant="outline">
                <UserPlus className="h-4 w-4" /> Incoming Transfers ({pendingTransfers.length})
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <StatCard title="Total Bed Capacity" value={infra.totalBeds} subtitle={`${occupiedBeds} occupied`} icon={BedDouble} tone="slate" />
        <StatCard title="Available Beds" value={totalAvailableBeds} subtitle="Live across all wards" icon={Activity} tone="green" />
        <StatCard title="ICU Available" value={`${infra.icuBedsAvailable}/${infra.icuBedsTotal}`} subtitle={`O2 Beds: ${infra.oxygenBedsAvailable} free`} icon={HeartPulse} tone="red" />
        <StatCard title="Emergency & Ambulances" value={`${infra.emergencyBedsAvailable} ER`} subtitle={`${infra.ambulancesAvailable}/${infra.ambulancesTotal} ambulances ready`} icon={Ambulance} tone="orange" />
        <StatCard title="Pending Transfers" value={pendingTransfers.length} subtitle={`${activeMissions.length} active disaster ops`} icon={ShieldAlert} tone="blue" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <div className="lg:col-span-7">
          <BarChartCard
            title="Ward-Wise Bed Occupancy vs Availability"
            subtitle="Changes made in Bed Management update immediately here and in Citizen/SDRF views"
            data={bedChartData}
            xKey="ward"
            bars={[
              { key: 'Occupied', name: 'Occupied', color: '#1D3557' },
              { key: 'Available', name: 'Available', color: '#10B981' },
            ]}
          />
        </div>
        <div className="lg:col-span-5">
          <DonutChartCard
            title="Overall Bed Utilization"
            subtitle={`Oxygen Supply: ${infra.oxygenSupplyPercent}% • Generator: ${infra.generatorStatus}`}
            data={utilizationDonut}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7">
          <CardHeader
            title="Incoming Emergency Patient Transfers"
            subtitle="Dispatched by SDRF field paramedics"
            action={
              <Link to="/hospital/patients" className="text-xs font-semibold text-blue-600 hover:underline">
                Manage Transfers
              </Link>
            }
          />
          <CardBody className="divide-y divide-slate-100 p-0">
            {myTransfers.length === 0 ? (
              <p className="p-5 text-xs text-slate-500">No incoming patient transfers queued.</p>
            ) : (
              myTransfers.map((trf) => (
                <div key={trf.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-blue-700">{trf.victimId}</span>
                      <span className="text-sm font-semibold text-slate-900">{trf.victimName}</span>
                      <SeverityBadge severity={trf.severity} />
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{trf.injuries}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Team: {trf.requestedByTeam} {trf.etaMinutes > 0 ? `• ETA ${trf.etaMinutes} min` : ''}
                    </p>
                  </div>
                  <StatusBadge status={trf.status} />
                </div>
              ))
            )}
          </CardBody>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader
            title="Active Disaster Assignments & Requests"
            action={
              <Link to="/hospital/disaster-response" className="text-xs font-semibold text-blue-600 hover:underline">
                Response Desk
              </Link>
            }
          />
          <CardBody className="space-y-3 text-xs">
            {activeMissions.map((m) => (
              <div key={m.id} className="rounded-xl border border-slate-200 p-3">
                <div className="flex items-center justify-between">
                  <Badge tone="purple">{m.missionCode}</Badge>
                  <StatusBadge status={m.status} />
                </div>
                <p className="font-semibold text-slate-900 mt-1.5">{m.title}</p>
                <p className="text-slate-500 mt-0.5">{m.locationName}</p>
              </div>
            ))}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-slate-600 flex items-center gap-1.5">
                <Stethoscope className="h-4 w-4 text-blue-600" />
                On-Duty Disaster Team: {hospital.medicalTeam.filter((m) => m.onDuty).length} Doctors
              </span>
              <Badge tone="blue">{orgResourceRequests.filter((r) => r.requesterOrgId === hospital.id).length} Supply Reqs</Badge>
            </div>
          </CardBody>
        </Card>
      </div>
    </PortalLayout>
  );
};
