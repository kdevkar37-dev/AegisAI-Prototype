import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Building2,
  ClipboardCheck,
  Flame,
  HeartPulse,
  Home,
  MapPin,
  PhoneCall,
} from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { StatCard } from '@/components/dashboard/StatCard';
import { Badge, Button, Card, CardBody, CardHeader, PageHeader, SeverityBadge, StatusBadge } from '@/components/common/UI';
import { EMERGENCY_HELPLINES } from '@/data/puneGeoData';
import { formatRelativeTime } from '@/utils/formatters';

export const CitizenDashboardPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { incidents, alerts, hospitals, rehabCenters, govtComplexes } = useAegisStore();

  const myReports = incidents.filter((i) => i.citizenId === currentUser?.id || i.citizenName === currentUser?.name);
  const activeIncidents = incidents.filter((i) => i.status !== 'Resolved' && i.status !== 'Rejected');
  const activeAlerts = alerts.filter((a) => a.active);
  const openShelterSpots =
    rehabCenters.reduce((acc, r) => acc + (r.totalCapacity - r.occupiedCapacity), 0) +
    govtComplexes.reduce((acc, g) => acc + (g.totalCapacity - g.occupiedCapacity), 0);

  return (
    <PortalLayout>
      <PageHeader
        title={`Welcome, ${currentUser?.name || 'Citizen'}`}
        subtitle={`Location Context: ${currentUser?.address.area || 'Pune'}, ${currentUser?.address.city || 'Pune'} • Live safety alerts & emergency access`}
        actions={
          <>
            <Link to="/citizen/report">
              <Button variant="danger">
                <AlertTriangle className="h-4 w-4" /> Report Disaster
              </Button>
            </Link>
            <Link to="/citizen/report-human">
              <Button variant="outline">
                <Flame className="h-4 w-4 text-orange-600" /> Report Human-Caused Incident
              </Button>
            </Link>
          </>
        }
      />

      {/* Active Disaster Alerts */}
      {activeAlerts.length > 0 && (
        <div className="mb-6 space-y-2.5">
          {activeAlerts.map((alert) => (
            <div
              key={alert.id}
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <Bell className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-rose-800">{alert.title}</span>
                    <SeverityBadge severity={alert.severity} />
                  </div>
                  <p className="text-xs text-rose-700 mt-1">{alert.message}</p>
                </div>
              </div>
              <Link to="/citizen/services" className="text-xs font-semibold text-rose-700 underline shrink-0">
                Find Safe Shelter
              </Link>
            </div>
          ))}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="My Submitted Reports"
          value={myReports.length}
          subtitle={`${myReports.filter((r) => r.status !== 'Resolved').length} active tracking`}
          icon={ClipboardCheck}
          tone="blue"
        />
        <StatCard
          title="Nearby Active Incidents"
          value={activeIncidents.length}
          subtitle="Across Pune & PCMC sectors"
          icon={AlertTriangle}
          tone="red"
        />
        <StatCard
          title="Verified Hospitals Open"
          value={hospitals.filter((h) => h.verificationStatus === 'Verified').length}
          subtitle={`${hospitals.reduce((s, h) => s + h.infrastructure.emergencyBedsAvailable, 0)} ER beds open`}
          icon={HeartPulse}
          tone="orange"
        />
        <StatCard
          title="Available Shelter Capacity"
          value={openShelterSpots}
          subtitle="Across Rehab & Govt Complexes"
          icon={Home}
          tone="green"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: My Reports + Nearby Incidents */}
        <div className="lg:col-span-7 space-y-6">
          <Card>
            <CardHeader
              title="My Recent Emergency Reports"
              subtitle="Live status updates from Command Authority & SDRF"
              action={
                <Link to="/citizen/reports" className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1">
                  Track All <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
            <CardBody className="divide-y divide-slate-100 p-0">
              {myReports.length === 0 ? (
                <p className="p-5 text-xs text-slate-500">You have not submitted any reports yet.</p>
              ) : (
                myReports.slice(0, 4).map((rep) => (
                  <div key={rep.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-semibold text-blue-700">{rep.reportCode}</span>
                        <Badge tone="neutral">{rep.category}</Badge>
                        <SeverityBadge severity={rep.severity} />
                      </div>
                      <p className="text-sm font-semibold text-slate-900 mt-1 truncate">{rep.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {rep.area}, {rep.city} • Updated {formatRelativeTime(rep.updatedAt)}
                      </p>
                    </div>
                    <StatusBadge status={rep.status} />
                  </div>
                ))
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Nearby Emergency Incidents (Pune Region)" subtitle="Verified alerts & ongoing operations" />
            <CardBody className="space-y-3">
              {activeIncidents.map((inc) => (
                <div key={inc.id} className="rounded-xl border border-slate-200 p-3.5 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono text-slate-500">{inc.reportCode}</span>
                      <SeverityBadge severity={inc.severity} />
                      <StatusBadge status={inc.status} />
                    </div>
                    <p className="text-sm font-semibold text-slate-900">{inc.title}</p>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" /> {inc.exactLocation}
                    </p>
                  </div>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>

        {/* Right: Nearby Hospitals, Shelters, Announcements & Helplines */}
        <div className="lg:col-span-5 space-y-6">
          <Card>
            <CardHeader
              title="Nearby Hospitals & Live Beds"
              action={
                <Link to="/citizen/services" className="text-xs font-semibold text-blue-600 hover:underline">
                  Open Map
                </Link>
              }
            />
            <CardBody className="space-y-3">
              {hospitals.slice(0, 3).map((h) => (
                <div key={h.id} className="rounded-xl border border-slate-200 p-3 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-slate-900">{h.name}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{h.address.city} • {h.contactNumber}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <Badge tone="blue">{h.infrastructure.emergencyBedsAvailable} ER Open</Badge>
                    <p className="text-[10px] text-slate-500 mt-1">ICU: {h.infrastructure.icuBedsAvailable}</p>
                  </div>
                </div>
              ))}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Nearby Relief Shelters & Complexes" />
            <CardBody className="space-y-3">
              {rehabCenters.map((r) => (
                <div key={r.id} className="rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-slate-900">{r.name}</p>
                    <p className="text-[11px] text-slate-500">{r.address.city} • Rehab Center</p>
                  </div>
                  <Badge tone="green">{r.totalCapacity - r.occupiedCapacity} Open</Badge>
                </div>
              ))}
              {govtComplexes.map((g) => (
                <div key={g.id} className="rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-slate-900">{g.name}</p>
                    <p className="text-[11px] text-slate-500">{g.address.city} • Govt Complex</p>
                  </div>
                  <Badge tone="purple">{g.totalCapacity - g.occupiedCapacity} Open</Badge>
                </div>
              ))}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="24x7 Emergency Helplines" />
            <CardBody className="divide-y divide-slate-100 py-2">
              {EMERGENCY_HELPLINES.slice(0, 4).map((hl) => (
                <div key={hl.service} className="py-2 flex items-center justify-between text-xs">
                  <span className="text-slate-700 flex items-center gap-1.5">
                    <PhoneCall className="h-3.5 w-3.5 text-rose-600" /> {hl.service}
                  </span>
                  <span className="font-mono font-bold text-slate-900">{hl.number}</span>
                </div>
              ))}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Latest Authority Announcements" />
            <CardBody className="space-y-2.5 text-xs">
              {alerts.map((a) => (
                <div key={a.id} className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                  <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-blue-600" /> {a.title}
                  </p>
                  <p className="text-slate-600 mt-1">{a.message}</p>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      </div>
    </PortalLayout>
  );
};
