import React, { useState } from 'react';
import { Activity, DatabaseBackup, HardDrive, RotateCcw, Server } from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { ColumnDef, DataTable } from '@/components/tables/DataTable';
import { StatCard } from '@/components/dashboard/StatCard';
import { TrendAreaChartCard } from '@/components/charts/AnalyticsCharts';
import { Badge, Button, Card, CardBody, CardHeader, ConfirmDialog, Input, PageHeader, Select, StatusBadge } from '@/components/common/UI';
import { AuditLogEntry, BackupRecord } from '@/types';
import { formatDateTime } from '@/utils/formatters';

export const SecurityAuditLogsPage: React.FC = () => {
  const { auditLogs } = useAegisStore();
  const [catFilter, setCatFilter] = useState('all');

  const filtered = catFilter === 'all' ? auditLogs : auditLogs.filter((l) => l.category === catFilter);

  const columns: ColumnDef<AuditLogEntry>[] = [
    { key: 'time', header: 'Timestamp', sortable: true, sortValue: (r) => r.timestamp, render: (r) => <span className="text-xs text-slate-500">{formatDateTime(r.timestamp)}</span> },
    { key: 'cat', header: 'Category', render: (r) => <Badge tone={r.category === 'Failed Login' ? 'red' : 'blue'}>{r.category}</Badge> },
    { key: 'actor', header: 'Actor', render: (r) => <div className="text-xs"><strong>{r.actorName}</strong><p className="text-slate-500">{r.actorRole}</p></div> },
    { key: 'action', header: 'Action', render: (r) => <span className="text-xs font-semibold text-slate-900">{r.action}</span> },
    { key: 'details', header: 'Details', render: (r) => <span className="text-xs text-slate-600">{r.details}</span> },
  ];

  return (
    <PortalLayout>
      <PageHeader title="Security & Audit Logs" subtitle="Immutable operational log of logins, RBAC edits, verifications, incidents & admin actions" />
      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(r) => r.id}
        searchPlaceholder="Search actor, action, or entity..."
        toolbarExtra={
          <Select value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="all">All Categories</option>
            <option value="Login Activity">Login Activity</option>
            <option value="Failed Login">Failed Login</option>
            <option value="User Change">User Change</option>
            <option value="Org Verification">Org Verification</option>
            <option value="Incident Modification">Incident Modification</option>
            <option value="Resource Assignment">Resource Assignment</option>
            <option value="Admin Action">Admin Action</option>
          </Select>
        }
      />
    </PortalLayout>
  );
};

export const SystemHealthPage: React.FC = () => {
  const { serviceHealth } = useAegisStore();

  const latencyTrend = [
    { time: '04:00', ApiMs: 36, AiMs: 310 },
    { time: '05:00', ApiMs: 41, AiMs: 335 },
    { time: '06:00', ApiMs: 44, AiMs: 355 },
    { time: '07:00', ApiMs: 52, AiMs: 380 },
    { time: '08:00', ApiMs: 39, AiMs: 340 },
    { time: '09:00', ApiMs: 38, AiMs: 325 },
  ];

  return (
    <PortalLayout>
      <PageHeader title="System Health & Telemetry (Simulated)" subtitle="Simulated backend, state store, AI service, latency, storage, and uptime metrics" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="System Uptime" value="99.96%" subtitle="30-day rolling window" icon={Server} tone="green" />
        <StatCard title="Avg API Latency" value="38 ms" subtitle="Local simulated gateway" icon={Activity} tone="blue" />
        <StatCard title="Storage Used" value="42.8 GB" subtitle="Of 250 GB allocated" icon={HardDrive} tone="indigo" />
        <StatCard title="Active Connections" value={serviceHealth.reduce((s, x) => s + x.activeConnections, 0)} subtitle="Across 5 services" icon={Server} tone="slate" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6">
          <Card>
            <CardHeader title="Service Component Status" />
            <CardBody className="divide-y divide-slate-100 text-xs">
              {serviceHealth.map((s) => (
                <div key={s.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{s.name}</p>
                    <p className="text-slate-500">{s.category} • Latency: {s.latencyMs}ms • Error Rate: {s.errorRatePercent}%</p>
                  </div>
                  <StatusBadge status={s.status} />
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
        <div className="lg:col-span-6">
          <TrendAreaChartCard
            title="API & AI Response Latency (ms)"
            data={latencyTrend}
            xKey="time"
            areas={[
              { key: 'ApiMs', name: 'Core API (ms)', color: '#2563EB' },
              { key: 'AiMs', name: 'AI Orchestrator (ms)', color: '#6366F1' },
            ]}
          />
        </div>
      </div>
    </PortalLayout>
  );
};

export const BackupRecoveryPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { backups, createBackup, restoreBackup } = useAegisStore();
  const { toast } = useToast();

  const [schedule, setSchedule] = useState('Daily at 02:00 IST');
  const [label, setLabel] = useState('Pre-Deployment Manual Checkpoint');
  const [restoreTarget, setRestoreTarget] = useState<BackupRecord | null>(null);

  return (
    <PortalLayout>
      <PageHeader title="Backup & Disaster Recovery" subtitle="Create state snapshots, configure automated backup schedules, and simulate point-in-time recovery" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5">
          <CardHeader title="Create Manual Snapshot & Schedule" />
          <CardBody className="space-y-4">
            <Input label="Snapshot Label" value={label} onChange={(e) => setLabel(e.target.value)} />
            <Button
              className="w-full"
              onClick={() => {
                const b = createBackup(label || 'Manual Snapshot', 'Manual');
                toast({ title: 'Backup Snapshot Created', description: `${b.label} (${b.sizeMb} MB)`, variant: 'success' });
              }}
            >
              <DatabaseBackup className="h-4 w-4" /> Trigger Backup Now
            </Button>
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <Select label="Automated Schedule" value={schedule} onChange={(e) => setSchedule(e.target.value)}>
                <option>Daily at 02:00 IST</option>
                <option>Every 6 Hours</option>
                <option>Weekly (Sunday 01:00 IST)</option>
              </Select>
              <p className="text-xs text-slate-500">Retention policy: 30 days encrypted local & regional mirror (simulated).</p>
            </div>
          </CardBody>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader title="Backup Snapshot History" />
          <CardBody className="divide-y divide-slate-100 text-xs">
            {backups.map((b) => (
              <div key={b.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-slate-900 text-sm">{b.label}</p>
                  <p className="text-slate-500">
                    {b.type} • {b.sizeMb} MB • {b.recordsIncluded.toLocaleString()} records • {formatDateTime(b.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={b.status} />
                  <Button size="sm" variant="outline" onClick={() => setRestoreTarget(b)}>
                    <RotateCcw className="h-3.5 w-3.5" /> Restore
                  </Button>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      <ConfirmDialog
        open={Boolean(restoreTarget)}
        onClose={() => setRestoreTarget(null)}
        title="Simulate Snapshot Restore"
        message={`Verify and simulate restoring platform database from "${restoreTarget?.label}"? This logs a verified recovery audit event without erasing your active session.`}
        confirmLabel="Run Restore Simulation"
        onConfirm={() => {
          if (restoreTarget) {
            restoreBackup(restoreTarget.id, currentUser?.name || 'System Admin');
            toast({ title: 'Restore Simulation Completed', description: `Integrity verified for ${restoreTarget.id}.`, variant: 'success' });
          }
        }}
      />
    </PortalLayout>
  );
};
