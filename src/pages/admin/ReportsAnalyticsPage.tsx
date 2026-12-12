import React, { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { downloadCsvReport, triggerSimulatedPdfPrint } from '@/services/exportService';
import { BarChartCard } from '@/components/charts/AnalyticsCharts';
import { Button, Card, CardBody, CardHeader, PageHeader, Select } from '@/components/common/UI';

type ReportType =
  | 'disaster'
  | 'rescue'
  | 'hospital'
  | 'shelter'
  | 'ngo'
  | 'resource'
  | 'user'
  | 'ai';

export const ReportsAnalyticsPage: React.FC = () => {
  const {
    incidents,
    missions,
    hospitals,
    rehabCenters,
    govtComplexes,
    ngos,
    resourcePool,
    users,
    aiAgents,
  } = useAegisStore();
  const { toast } = useToast();

  const [reportType, setReportType] = useState<ReportType>('disaster');
  const [cityFilter, setCityFilter] = useState('All');

  const getReportPayload = (): {
    title: string;
    headers: string[];
    rows: (string | number)[][];
    chartData: Record<string, string | number>[];
    chartKey: string;
    chartValue: string;
  } => {
    switch (reportType) {
      case 'disaster': {
        const list = cityFilter === 'All' ? incidents : incidents.filter((i) => i.city === cityFilter);
        return {
          title: 'Disaster Incidents Report',
          headers: ['Report ID', 'Category', 'Area', 'City', 'Severity', 'Status', 'Affected'],
          rows: list.map((i) => [i.reportCode, i.category, i.area, i.city, i.severity, i.status, i.affectedPeople]),
          chartData: list.map((i) => ({ label: i.reportCode, Value: i.affectedPeople })),
          chartKey: 'label',
          chartValue: 'Value',
        };
      }
      case 'rescue':
        return {
          title: 'Rescue Operations Report',
          headers: ['Mission Code', 'Title', 'Team', 'Location', 'Severity', 'Status'],
          rows: missions.map((m) => [m.missionCode, m.title, m.assignedTeamName, m.locationName, m.severity, m.status]),
          chartData: missions.map((m) => ({ label: m.missionCode, Value: m.affectedPopulation })),
          chartKey: 'label',
          chartValue: 'Value',
        };
      case 'hospital':
        return {
          title: 'Hospital Capacity Report',
          headers: ['Hospital', 'Type', 'Total Beds', 'ER Free', 'ICU Free', 'Ambulances Free', 'Status'],
          rows: hospitals.map((h) => [
            h.name,
            h.type,
            h.infrastructure.totalBeds,
            h.infrastructure.emergencyBedsAvailable,
            h.infrastructure.icuBedsAvailable,
            h.infrastructure.ambulancesAvailable,
            h.verificationStatus,
          ]),
          chartData: hospitals.map((h) => ({ label: h.name.split(' ')[0], Value: h.infrastructure.emergencyBedsAvailable + h.infrastructure.icuBedsAvailable })),
          chartKey: 'label',
          chartValue: 'Value',
        };
      case 'shelter':
        return {
          title: 'Shelter & Complex Occupancy Report',
          headers: ['Facility', 'Type', 'Total Capacity', 'Occupied', 'Available'],
          rows: [
            ...rehabCenters.map((r) => [r.name, 'Rehab Center', r.totalCapacity, r.occupiedCapacity, r.totalCapacity - r.occupiedCapacity]),
            ...govtComplexes.map((g) => [g.name, 'Govt Complex', g.totalCapacity, g.occupiedCapacity, g.totalCapacity - g.occupiedCapacity]),
          ],
          chartData: [
            ...rehabCenters.map((r) => ({ label: r.name.split(' ')[0], Value: r.occupiedCapacity })),
            ...govtComplexes.map((g) => ({ label: g.name.split(' ')[0], Value: g.occupiedCapacity })),
          ],
          chartKey: 'label',
          chartValue: 'Value',
        };
      case 'ngo':
        return {
          title: 'NGO Activity Report',
          headers: ['NGO Name', 'Darpan ID', 'Volunteers', 'Distributions', 'Open Requests'],
          rows: ngos.map((n) => [n.name, n.darpanUniqueId, n.volunteers.length, n.distributions.length, n.assistanceRequests.length]),
          chartData: ngos.map((n) => ({ label: n.name.split(' ')[0], Value: n.volunteers.length })),
          chartKey: 'label',
          chartValue: 'Value',
        };
      case 'resource':
        return {
          title: 'Resource Utilization Report',
          headers: ['Resource', 'Category', 'Total', 'Available', 'Deployed', 'Hub'],
          rows: resourcePool.map((r) => [r.name, r.category, r.totalUnits, r.availableUnits, r.deployedUnits, r.hubLocation]),
          chartData: resourcePool.map((r) => ({ label: r.category.split(' ')[0], Value: r.deployedUnits })),
          chartKey: 'label',
          chartValue: 'Value',
        };
      case 'user':
        return {
          title: 'User Activity & Role Distribution Report',
          headers: ['Name', 'Email', 'Role', 'Status', 'Verified'],
          rows: users.map((u) => [u.name, u.email, u.role, u.status, u.verified ? 'Yes' : 'No']),
          chartData: ['citizen', 'hospital', 'shelter', 'responder', 'admin'].map((r) => ({
            label: r,
            Value: users.filter((u) => u.role === r).length,
          })),
          chartKey: 'label',
          chartValue: 'Value',
        };
      case 'ai':
        return {
          title: 'AI Agent Performance Report',
          headers: ['Agent Name', 'Status', 'Avg Latency (ms)', 'Success Rate (%)', 'Executions', 'Tokens Today'],
          rows: aiAgents.map((a) => [a.name, a.status, a.avgResponseMs, a.successRate, a.totalExecutions, a.tokensUsedToday]),
          chartData: aiAgents.map((a) => ({ label: a.shortName, Value: a.avgResponseMs })),
          chartKey: 'label',
          chartValue: 'Value',
        };
    }
  };

  const payload = getReportPayload();

  return (
    <PortalLayout>
      <PageHeader
        title="Reports & Analytics Export Centre"
        subtitle="Generate operational reports across all 8 disaster domains with interactive charts and CSV / Print-PDF export"
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => {
                downloadCsvReport(`aegisai_${reportType}_report.csv`, payload.headers, payload.rows);
                toast({ title: 'CSV Exported', description: `${payload.title} downloaded.`, variant: 'success' });
              }}
            >
              <Download className="h-4 w-4" /> Export CSV
            </Button>
            <Button
              onClick={() => {
                triggerSimulatedPdfPrint(payload.title);
                toast({ title: 'Print / Save PDF Opened', variant: 'info' });
              }}
            >
              <Printer className="h-4 w-4" /> Export PDF (Print)
            </Button>
          </>
        }
      />

      <Card className="mb-6 no-print">
        <CardBody className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select label="Report Domain" value={reportType} onChange={(e) => setReportType(e.target.value as ReportType)}>
            <option value="disaster">1. Disaster Incidents Report</option>
            <option value="rescue">2. Rescue Operations Report</option>
            <option value="hospital">3. Hospital Capacity Report</option>
            <option value="shelter">4. Shelter Occupancy Report</option>
            <option value="ngo">5. NGO Activity Report</option>
            <option value="resource">6. Resource Utilization Report</option>
            <option value="user">7. User Activity Report</option>
            <option value="ai">8. AI Agent Performance Report</option>
          </Select>
          <Select label="City Filter (Disaster Report)" value={cityFilter} onChange={(e) => setCityFilter(e.target.value)}>
            <option value="All">All Cities</option>
            <option value="Pune">Pune</option>
            <option value="Pimpri-Chinchwad">Pimpri-Chinchwad</option>
            <option value="Mulshi">Mulshi</option>
          </Select>
        </CardBody>
      </Card>

      <div className="mb-6">
        <BarChartCard
          title={payload.title}
          data={payload.chartData}
          xKey={payload.chartKey}
          bars={[{ key: payload.chartValue, name: payload.chartValue, color: '#2563EB' }]}
        />
      </div>

      <Card>
        <CardHeader title={`${payload.title} — Tabular Data (${payload.rows.length} rows)`} />
        <CardBody className="overflow-x-auto p-0">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                {payload.headers.map((h) => (
                  <th key={h} className="px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payload.rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-50">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-2.5 text-slate-800">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </CardBody>
      </Card>
    </PortalLayout>
  );
};
