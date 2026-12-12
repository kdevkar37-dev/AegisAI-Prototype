import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Compass,
  HeartPulse,
  Radio,
  ShieldAlert,
  UserCheck,
  Users,
} from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { StatCard } from '@/components/dashboard/StatCard';
import { DisasterMap } from '@/components/maps/DisasterMap';
import { Badge, Button, Card, CardBody, CardHeader, PageHeader, SeverityBadge, StatusBadge } from '@/components/common/UI';
import { formatRelativeTime } from '@/utils/formatters';

export const ResponderDashboardPage: React.FC = () => {
  const {
    missions,
    victims,
    sdrfTeams,
    alerts,
    incidents,
    hospitals,
    rehabCenters,
    blockedRoads,
    commsMessages,
    notifications,
  } = useAegisStore();

  const team = sdrfTeams[0];
  const activeMissions = missions.filter((m) => ['Accepted', 'Mobilizing', 'On Scene', 'In Progress', 'Escalated'].includes(m.status));
  const pendingMissions = missions.filter((m) => m.status === 'Assigned');
  const completedMissions = missions.filter((m) => m.status === 'Completed');
  const criticalVictims = victims.filter((v) => v.condition === 'Critical').length;
  const urgentNotifs = notifications.filter((n) => n.targetRole === 'responder');

  return (
    <PortalLayout>
      <PageHeader
        title="SDRF Field Operations Dashboard"
        subtitle={`${team.name} (${team.unitCode}) • Commander: ${team.leaderName}`}
        badge={<StatusBadge status={team.availability} />}
        actions={
          <>
            <Link to="/responder/missions">
              <Button variant="primary">
                <Compass className="h-4 w-4" /> Missions ({pendingMissions.length} New)
              </Button>
            </Link>
            <Link to="/responder/comms">
              <Button variant="danger">
                <Radio className="h-4 w-4" /> Comms & SOS
              </Button>
            </Link>
          </>
        }
      />

      {/* 8 Field KPI Widgets */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3 mb-6">
        <StatCard title="Assigned" value={missions.length} icon={Compass} tone="blue" />
        <StatCard title="Active Ops" value={activeMissions.length} icon={ShieldAlert} tone="orange" />
        <StatCard title="Pending Accept" value={pendingMissions.length} icon={AlertTriangle} tone="red" />
        <StatCard title="Completed" value={completedMissions.length} icon={CheckCircle2} tone="green" />
        <StatCard title="Victims Rescued" value={victims.length} icon={Users} tone="blue" />
        <StatCard title="Critical Victims" value={criticalVictims} icon={HeartPulse} tone="red" />
        <StatCard title="Team Ready" value={`${team.members.filter((m) => m.status !== 'On Rest').length}/${team.members.length}`} icon={UserCheck} tone="indigo" />
        <StatCard title="Active Alerts" value={alerts.filter((a) => a.active).length} icon={Bell} tone="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <Card className="lg:col-span-6">
          <CardHeader
            title="Active & Assigned Rescue Missions"
            action={
              <Link to="/responder/missions" className="text-xs font-semibold text-blue-600 hover:underline">
                Manage Lifecycle
              </Link>
            }
          />
          <CardBody className="space-y-3">
            {missions
              .filter((m) => m.status !== 'Completed' && m.status !== 'Cancelled')
              .map((m) => (
                <div key={m.id} className="rounded-xl border border-slate-200 p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-blue-700">{m.missionCode}</span>
                      <SeverityBadge severity={m.severity} />
                    </div>
                    <StatusBadge status={m.status} />
                  </div>
                  <p className="text-sm font-bold text-slate-900">{m.title}</p>
                  <p className="text-xs text-slate-600">{m.locationName} • ~{m.affectedPopulation} affected</p>
                  <p className="text-[11px] text-slate-500">Route: {m.recommendedRoute}</p>
                </div>
              ))}
          </CardBody>
        </Card>

        <div className="lg:col-span-6">
          <DisasterMap
            incidents={incidents}
            hospitals={hospitals}
            rehabCenters={rehabCenters}
            teams={sdrfTeams}
            missions={missions}
            blockedRoads={blockedRoads}
            height="340px"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Recent Operational & Comms Updates" />
          <CardBody className="divide-y divide-slate-100 text-xs">
            {commsMessages.slice(-4).reverse().map((msg) => (
              <div key={msg.id} className="py-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">
                    {msg.senderName} <Badge tone={msg.isSos ? 'red' : 'blue'}>{msg.channel}</Badge>
                  </span>
                  <span className="text-slate-400">{formatRelativeTime(msg.timestamp)}</span>
                </div>
                <p className="text-slate-700 mt-1">{msg.message}</p>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Urgent Responder Notifications" />
          <CardBody className="divide-y divide-slate-100 text-xs">
            {urgentNotifs.map((n) => (
              <div key={n.id} className="py-2.5 flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-900">{n.title}</p>
                  <p className="text-slate-600 mt-0.5">{n.message}</p>
                </div>
                <span className="text-slate-400 shrink-0">{formatRelativeTime(n.createdAt)}</span>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>
    </PortalLayout>
  );
};
