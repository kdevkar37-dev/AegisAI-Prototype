import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Building2,
  Compass,
  Cpu,
  HeartHandshake,
  HeartPulse,
  Home,
  Package,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { StatCard } from '@/components/dashboard/StatCard';
import { BarChartCard, DonutChartCard, TrendAreaChartCard } from '@/components/charts/AnalyticsCharts';
import { DisasterMap } from '@/components/maps/DisasterMap';
import { Button, PageHeader } from '@/components/common/UI';

export const AdminDashboardPage: React.FC = () => {
  const {
    users,
    hospitals,
    rehabCenters,
    ngos,
    govtComplexes,
    incidents,
    missions,
    victims,
    resourcePool,
    aiAgents,
    sdrfTeams,
    blockedRoads,
  } = useAegisStore();

  const activeUsers = users.filter((u) => u.status === 'active').length;
  const activeDisasters = incidents.filter((i) => i.status !== 'Resolved' && i.status !== 'Rejected').length;
  const pendingReports = incidents.filter((i) => i.status === 'Submitted' || i.status === 'Under Verification').length;
  const activeMissions = missions.filter((m) => m.status !== 'Completed' && m.status !== 'Cancelled').length;
  const totalAvailablePool = resourcePool.reduce((s, r) => s + r.availableUnits, 0);
  const healthyAgents = aiAgents.filter((a) => a.status === 'Active').length;

  // Chart 1: Disasters by Category
  const categoryCounts = Object.entries(
    incidents.reduce<Record<string, number>>((acc, inc) => {
      acc[inc.category] = (acc[inc.category] || 0) + 1;
      return acc;
    }, {})
  ).map(([category, count]) => ({ category, Count: count }));

  // Chart 2: Disasters by Location
  const locationCounts = Object.entries(
    incidents.reduce<Record<string, number>>((acc, inc) => {
      acc[inc.area] = (acc[inc.area] || 0) + 1;
      return acc;
    }, {})
  ).map(([area, count]) => ({ area, Incidents: count }));

  // Chart 3: Monthly Incident Trends (Simulated Historical + Current)
  const monthlyTrends = [
    { month: 'Jul', Incidents: 14, Resolved: 13 },
    { month: 'Aug', Incidents: 22, Resolved: 21 },
    { month: 'Sep', Incidents: 18, Resolved: 18 },
    { month: 'Oct', Incidents: 9, Resolved: 9 },
    { month: 'Nov', Incidents: 11, Resolved: 10 },
    { month: 'Dec', Incidents: incidents.length + 12, Resolved: incidents.filter((i) => i.status === 'Resolved').length + 10 },
  ];

  // Chart 4: Rescue Operation Stats
  const rescueStats = [
    { name: 'Active / In Progress', value: activeMissions, color: '#2563EB' },
    { name: 'Completed', value: missions.filter((m) => m.status === 'Completed').length, color: '#10B981' },
    { name: 'On Hold / Escalated', value: missions.filter((m) => ['On Hold', 'Escalated'].includes(m.status)).length, color: '#F59E0B' },
  ];

  // Chart 5: Organization Registrations
  const orgStats = [
    { type: 'Hospitals', Count: hospitals.length },
    { type: 'Rehab', Count: rehabCenters.length },
    { type: 'NGOs', Count: ngos.length },
    { type: 'Govt Complex', Count: govtComplexes.length },
  ];

  // Chart 6: Resource Utilization
  const resourceChart = resourcePool.slice(0, 5).map((r) => ({
    name: r.category.split(' ')[0],
    Available: r.availableUnits,
    Deployed: r.deployedUnits,
  }));

  // Chart 7: AI Agent Performance
  const aiPerfChart = aiAgents.map((a) => ({
    agent: a.shortName,
    LatencyMs: a.avgResponseMs,
    SuccessPct: a.successRate,
  }));

  return (
    <PortalLayout>
      <PageHeader
        title="System Admin Central Command"
        subtitle="Real-time Pune & Maharashtra multi-agency situational awareness, verification, and AI orchestration"
        actions={
          <>
            <Link to="/admin/incidents">
              <Button variant="danger">
                <AlertTriangle className="h-4 w-4" /> Triage Reports ({pendingReports})
              </Button>
            </Link>
            <Link to="/ai-architecture">
              <Button variant="primary">
                <Cpu className="h-4 w-4" /> Multi-Agent AI Flow
              </Button>
            </Link>
          </>
        }
      />

      {/* 12 Admin KPI Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-3.5 mb-6">
        <StatCard title="Registered Users" value={users.length} subtitle={`${activeUsers} active`} icon={Users} tone="blue" />
        <StatCard title="Active Users" value={activeUsers} subtitle="RBAC verified" icon={UserCheck} tone="green" />
        <StatCard title="Hospitals" value={hospitals.length} subtitle="Medical nodes" icon={HeartPulse} tone="red" />
        <StatCard title="Rehab Shelters" value={rehabCenters.length} subtitle="Relief centers" icon={Home} tone="orange" />
        <StatCard title="NGOs" value={ngos.length} subtitle="Aid partners" icon={HeartHandshake} tone="green" />
        <StatCard title="Govt Complexes" value={govtComplexes.length} subtitle="Public shelters" icon={Building2} tone="indigo" />
        <StatCard title="Active Disasters" value={activeDisasters} subtitle={`${incidents.length} total logged`} icon={AlertTriangle} tone="red" />
        <StatCard title="Pending Reports" value={pendingReports} subtitle="Awaiting triage" icon={Activity} tone="orange" />
        <StatCard title="Active Missions" value={activeMissions} subtitle={`${missions.length} total`} icon={Compass} tone="blue" />
        <StatCard title="Victims Tracked" value={victims.length} subtitle="Rescue & medical" icon={ShieldCheck} tone="green" />
        <StatCard title="Available Resources" value={totalAvailablePool} subtitle="Across 7 pools" icon={Package} tone="slate" />
        <StatCard title="AI Agent Health" value={`${healthyAgents}/6`} subtitle="All pipelines ready" icon={Cpu} tone="indigo" />
      </div>

      {/* Live Disaster Map */}
      <div className="mb-6">
        <DisasterMap
          incidents={incidents}
          hospitals={hospitals}
          rehabCenters={rehabCenters}
          ngos={ngos}
          govtComplexes={govtComplexes}
          teams={sdrfTeams}
          missions={missions}
          blockedRoads={blockedRoads}
          height="400px"
        />
      </div>

      {/* 7 Required Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <BarChartCard
          title="Disasters by Category"
          data={categoryCounts}
          xKey="category"
          bars={[{ key: 'Count', name: 'Incidents', color: '#DC2626' }]}
        />
        <BarChartCard
          title="Disasters by Location (Pune Sectors)"
          data={locationCounts}
          xKey="area"
          bars={[{ key: 'Incidents', name: 'Incidents', color: '#2563EB' }]}
        />
        <TrendAreaChartCard
          title="Monthly Incident Trends (2026)"
          data={monthlyTrends}
          xKey="month"
          areas={[
            { key: 'Incidents', name: 'Reported', color: '#F97316' },
            { key: 'Resolved', name: 'Resolved', color: '#10B981' },
          ]}
        />
        <DonutChartCard title="Rescue Operation Statistics" data={rescueStats} />
        <BarChartCard
          title="Organization Registrations by Type"
          data={orgStats}
          xKey="type"
          bars={[{ key: 'Count', name: 'Registered', color: '#6366F1' }]}
        />
        <BarChartCard
          title="Resource Pool Utilization"
          data={resourceChart}
          xKey="name"
          bars={[
            { key: 'Available', name: 'Available', color: '#10B981' },
            { key: 'Deployed', name: 'Deployed', color: '#1D3557' },
          ]}
        />
      </div>

      <BarChartCard
        title="AI Agent Performance (Latency ms & Success %)"
        data={aiPerfChart}
        xKey="agent"
        bars={[
          { key: 'LatencyMs', name: 'Avg Latency (ms)', color: '#2563EB' },
          { key: 'SuccessPct', name: 'Success Rate (%)', color: '#10B981' },
        ]}
        height={230}
      />
    </PortalLayout>
  );
};
