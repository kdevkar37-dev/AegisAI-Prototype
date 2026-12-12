import React from 'react';
import { Link } from 'react-router-dom';
import {
  BedDouble,
  Building2,
  ClipboardList,
  Droplets,
  HeartHandshake,
  Home,
  Package,
  ShieldCheck,
  Users,
  Utensils,
  Zap,
} from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { StatCard } from '@/components/dashboard/StatCard';
import { BarChartCard } from '@/components/charts/AnalyticsCharts';
import { Badge, Button, Card, CardBody, CardHeader, PageHeader, SeverityBadge, StatusBadge } from '@/components/common/UI';
import { ShelterSubtype } from '@/types';
import { formatDateTime } from '@/utils/formatters';

export const ShelterDashboardPage: React.FC = () => {
  const { currentUser, switchShelterSubtype } = useAuth();
  const { rehabCenters, ngos, govtComplexes, orgResourceRequests } = useAegisStore();

  const subtype: ShelterSubtype = currentUser?.shelterSubtype || 'rehab';
  const rehab = rehabCenters[0];
  const ngo = ngos[0];
  const govt = govtComplexes[0];

  return (
    <PortalLayout>
      <PageHeader
        title={
          subtype === 'ngo'
            ? ngo.name
            : subtype === 'govt'
            ? govt.name
            : rehab.name
        }
        subtitle={
          subtype === 'ngo'
            ? `NGO Partner Dashboard • DARPAN ID: ${ngo.darpanUniqueId}`
            : subtype === 'govt'
            ? `${govt.departmentName} • Official ID: ${govt.officialIdNumber}`
            : `Rehabilitation Center Dashboard • Reg: ${rehab.registrationNumber}`
        }
        badge={
          <StatusBadge
            status={
              subtype === 'ngo'
                ? ngo.verificationStatus
                : subtype === 'govt'
                ? govt.verificationStatus
                : rehab.verificationStatus
            }
          />
        }
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
              {(
                [
                  ['rehab', 'Rehab Center'],
                  ['ngo', 'NGO Partner'],
                  ['govt', 'Govt Complex'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => switchShelterSubtype(id)}
                  className={`px-3 py-1.5 rounded-md font-semibold transition-colors ${
                    subtype === id ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <Link to="/shelter/operations">
              <Button>Manage Operations</Button>
            </Link>
          </div>
        }
      />

      {subtype === 'rehab' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            <StatCard title="Total Capacity" value={rehab.totalCapacity} subtitle={`${rehab.availableRooms} rooms open`} icon={Home} tone="slate" />
            <StatCard title="Occupied Capacity" value={rehab.occupiedCapacity} subtitle={`${rehab.residents.length} tracked residents`} icon={Users} tone="blue" />
            <StatCard title="Remaining Capacity" value={rehab.totalCapacity - rehab.occupiedCapacity} subtitle={`${rehab.incomingAdmissions} incoming`} icon={BedDouble} tone="green" />
            <StatCard title="Water Reserves" value={`${rehab.supplies.waterLiters} L`} subtitle={`Target ${rehab.supplies.waterTargetLiters} L`} icon={Droplets} tone="indigo" />
            <StatCard title="Food Supplies" value={`${rehab.supplies.foodMeals}`} subtitle={`Ready meals • ${rehab.emergencyRequirements.length} urgent needs`} icon={Utensils} tone="orange" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7">
              <BarChartCard
                title="Rehabilitation Supply & Capacity Levels"
                data={[
                  { metric: 'Bed Capacity', Current: rehab.occupiedCapacity, Remaining: rehab.totalCapacity - rehab.occupiedCapacity },
                  { metric: 'Water (x100 L)', Current: Math.round(rehab.supplies.waterLiters / 100), Remaining: Math.round((rehab.supplies.waterTargetLiters - rehab.supplies.waterLiters) / 100) },
                  { metric: 'Food (x10 Meals)', Current: Math.round(rehab.supplies.foodMeals / 10), Remaining: Math.round((rehab.supplies.foodTargetMeals - rehab.supplies.foodMeals) / 10) },
                ]}
                xKey="metric"
                bars={[
                  { key: 'Current', name: 'In Use / Stocked', color: '#2563EB' },
                  { key: 'Remaining', name: 'Available / Gap', color: '#10B981' },
                ]}
              />
            </div>

            <Card className="lg:col-span-5">
              <CardHeader
                title="Current Residents & Emergency Requirements"
                action={
                  <Link to="/shelter/operations" className="text-xs font-semibold text-blue-600 hover:underline">
                    Admit / Discharge
                  </Link>
                }
              />
              <CardBody className="space-y-3 text-xs">
                {rehab.residents.slice(0, 4).map((res) => (
                  <div key={res.id} className="rounded-lg border border-slate-200 p-2.5 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-900">{res.name} (Room {res.roomNumber})</p>
                      <p className="text-slate-500">{res.medicalNeeds}</p>
                    </div>
                    <StatusBadge status={res.status} />
                  </div>
                ))}
                <div className="pt-2 border-t border-slate-100">
                  <p className="font-bold text-slate-700 mb-1">Emergency Supply Requirements</p>
                  <div className="flex flex-wrap gap-1.5">
                    {rehab.emergencyRequirements.map((req) => (
                      <Badge key={req} tone="orange">{req}</Badge>
                    ))}
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      )}

      {subtype === 'ngo' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Registered Volunteers"
              value={ngo.volunteers.length}
              subtitle={`${ngo.volunteers.filter((v) => v.status !== 'Standby').length} active / deployed`}
              icon={Users}
              tone="blue"
            />
            <StatCard
              title="Relief Distributions"
              value={ngo.distributions.length}
              subtitle={`${ngo.distributions.reduce((s, d) => s + d.beneficiariesCount, 0)} beneficiaries served`}
              icon={HeartHandshake}
              tone="green"
            />
            <StatCard
              title="Pending Aid Requests"
              value={ngo.assistanceRequests.filter((r) => r.status !== 'Completed').length}
              subtitle={`${ngo.ongoingAssignments.length} disaster assignments`}
              icon={ClipboardList}
              tone="orange"
            />
            <StatCard
              title="Active Service Categories"
              value={ngo.services.length}
              subtitle={`Coverage: ${ngo.coverage.districts.join(', ')}`}
              icon={Package}
              tone="indigo"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-7">
              <CardHeader
                title="Pending Assistance Requests"
                action={
                  <Link to="/shelter/operations" className="text-xs font-semibold text-blue-600 hover:underline">
                    Manage Requests
                  </Link>
                }
              />
              <CardBody className="space-y-3 text-xs">
                {ngo.assistanceRequests.map((req) => (
                  <div key={req.id} className="rounded-xl border border-slate-200 p-3 flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge tone="blue">{req.requestedService}</Badge>
                        <SeverityBadge severity={req.urgency} />
                      </div>
                      <p className="font-semibold text-slate-900 mt-1">{req.fromLocation} ({req.peopleAffected} affected)</p>
                      <p className="text-slate-600 mt-0.5">{req.notes}</p>
                    </div>
                    <StatusBadge status={req.status} />
                  </div>
                ))}
              </CardBody>
            </Card>

            <Card className="lg:col-span-5">
              <CardHeader title="Active Service Categories & Coverage" />
              <CardBody className="space-y-3 text-xs">
                <div className="flex flex-wrap gap-1.5">
                  {ngo.services.map((s) => (
                    <Badge key={s} tone="green">{s}</Badge>
                  ))}
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1">
                  <p><strong>States:</strong> {ngo.coverage.states.join(', ')}</p>
                  <p><strong>Districts:</strong> {ngo.coverage.districts.join(', ')}</p>
                  <p><strong>Cities:</strong> {ngo.coverage.cities.join(', ')}</p>
                </div>
                <p className="text-slate-500">
                  Recent Distribution: {ngo.distributions[0]?.itemsDistributed} ({formatDateTime(ngo.distributions[0]?.date)})
                </p>
              </CardBody>
            </Card>
          </div>
        </div>
      )}

      {subtype === 'govt' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Complex Capacity"
              value={govt.totalCapacity}
              subtitle={`${govt.totalCapacity - govt.occupiedCapacity} open • ${govt.availableHalls} halls ready`}
              icon={Building2}
              tone="indigo"
            />
            <StatCard
              title="Current Occupancy"
              value={govt.occupiedCapacity}
              subtitle={`${Math.round((govt.occupiedCapacity / govt.totalCapacity) * 100)}% utilized`}
              icon={Users}
              tone="blue"
            />
            <StatCard
              title="Water & Food Stock"
              value={`${govt.waterSupplyLiters} L`}
              subtitle={`${govt.foodPacketsAvailable} food packets stored`}
              icon={Droplets}
              tone="green"
            />
            <StatCard
              title="Power Backup"
              value={govt.powerBackupStatus}
              subtitle={`${govt.activeAssignments.length} active assignments`}
              icon={Zap}
              tone="orange"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-6">
              <CardHeader title="Emergency Infrastructure & Facilities" />
              <CardBody className="space-y-2 text-xs">
                {govt.emergencyFacilities.map((f) => (
                  <div key={f} className="flex items-center gap-2 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span className="font-medium text-slate-800">{f}</span>
                  </div>
                ))}
              </CardBody>
            </Card>

            <Card className="lg:col-span-6">
              <CardHeader title="Relief Coordination & Active Assignments" />
              <CardBody className="space-y-3 text-xs">
                <p className="text-slate-600">{govt.disasterPreparednessInfo}</p>
                <div className="flex flex-wrap gap-2">
                  {govt.activeAssignments.map((a) => (
                    <Badge key={a} tone="purple">{a}</Badge>
                  ))}
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                  <p><strong>Authorized Officer:</strong> {govt.authorizedOfficer.name} ({govt.authorizedOfficer.rank})</p>
                  <p className="mt-1"><strong>Pending Supply Requests:</strong> {orgResourceRequests.filter((r) => r.requesterOrgId === govt.id).length}</p>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      )}
    </PortalLayout>
  );
};
