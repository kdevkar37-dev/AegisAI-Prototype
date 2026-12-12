import React from 'react';
import { AlertTriangle, Check, X } from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { StatCard } from '@/components/dashboard/StatCard';
import { BarChartCard } from '@/components/charts/AnalyticsCharts';
import { Badge, Button, Card, CardBody, CardHeader, PageHeader, SeverityBadge, StatusBadge } from '@/components/common/UI';
import { formatDateTime } from '@/utils/formatters';

export const ResourceManagementPage: React.FC = () => {
  const { resourcePool, orgResourceRequests, reviewOrgResourceRequest, sdrfTeams } = useAegisStore();
  const { toast } = useToast();

  const shortages = resourcePool.filter((r) => r.availableUnits <= r.shortageThreshold);

  const chartData = resourcePool.map((r) => ({
    name: r.category.split(' ')[0],
    Available: r.availableUnits,
    Deployed: r.deployedUnits,
  }));

  return (
    <PortalLayout>
      <PageHeader
        title="Rescue Team & Resource Management"
        subtitle="Monitor regional rescue assets, detect shortages, and approve hospital/shelter/SDRF supply requests"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {resourcePool.slice(0, 4).map((item) => (
          <StatCard
            key={item.id}
            title={item.name}
            value={`${item.availableUnits} / ${item.totalUnits}`}
            subtitle={`${item.deployedUnits} deployed • ${item.hubLocation}`}
            icon={AlertTriangle}
            tone={item.availableUnits <= item.shortageThreshold ? 'red' : 'blue'}
          />
        ))}
      </div>

      {shortages.length > 0 && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-center justify-between gap-3">
          <div className="text-xs text-amber-900">
            <strong>Shortage Watch ({shortages.length} categories):</strong>{' '}
            {shortages.map((s) => `${s.name} (${s.availableUnits} ${s.unitLabel} remaining)`).join(' • ')}
          </div>
          <Badge tone="orange">Replenishment Suggested</Badge>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <div className="lg:col-span-6">
          <BarChartCard
            title="Resource Pool: Available vs Deployed"
            data={chartData}
            xKey="name"
            bars={[
              { key: 'Available', name: 'Available', color: '#10B981' },
              { key: 'Deployed', name: 'Deployed', color: '#2563EB' },
            ]}
          />
        </div>

        <Card className="lg:col-span-6">
          <CardHeader title="Incoming Organization & Field Resource Requests" />
          <CardBody className="space-y-3 max-h-[320px] overflow-y-auto">
            {orgResourceRequests.map((req) => (
              <div key={req.id} className="rounded-xl border border-slate-200 p-3 text-xs space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-900">{req.itemName} ({req.quantity} {req.unit})</p>
                    <p className="text-slate-500">{req.requesterOrgName} ({req.requesterType})</p>
                  </div>
                  <SeverityBadge severity={req.urgency} />
                </div>
                <p className="text-slate-600">{req.reason}</p>
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={req.status} />
                    <span className="text-[10px] text-slate-400">{formatDateTime(req.requestedAt)}</span>
                  </div>
                  {req.status === 'Pending' && (
                    <div className="flex gap-1.5">
                      <Button
                        size="sm"
                        variant="success"
                        onClick={() => {
                          reviewOrgResourceRequest(req.id, 'Approved');
                          toast({ title: 'Resource Request Approved', variant: 'success' });
                        }}
                      >
                        <Check className="h-3.5 w-3.5" /> Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          reviewOrgResourceRequest(req.id, 'Rejected');
                          toast({ title: 'Request Declined', variant: 'warning' });
                        }}
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Registered SDRF Rescue Units & Readiness" />
        <CardBody className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {sdrfTeams.map((t) => (
            <div key={t.id} className="rounded-xl border border-slate-200 p-4 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-900 text-sm">{t.name}</p>
                <p className="text-slate-600 mt-0.5">Commander: {t.leaderName} • {t.baseLocation}</p>
                <p className="text-slate-500 mt-0.5">{t.members.length} Active Personnel</p>
              </div>
              <StatusBadge status={t.availability} />
            </div>
          ))}
        </CardBody>
      </Card>
    </PortalLayout>
  );
};
