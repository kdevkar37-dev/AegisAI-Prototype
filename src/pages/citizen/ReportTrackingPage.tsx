import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, MessageSquarePlus, Plus } from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { ColumnDef, DataTable } from '@/components/tables/DataTable';
import { StatusTimeline } from '@/components/dashboard/StatusTimeline';
import {
  Badge,
  Button,
  Card,
  CardBody,
  Modal,
  PageHeader,
  SeverityBadge,
  StatusBadge,
  Textarea,
} from '@/components/common/UI';
import { DisasterIncident } from '@/types';
import { formatDateTime } from '@/utils/formatters';

const REPORT_STAGES = ['Submitted', 'Under Verification', 'Verified', 'Response Assigned', 'In Progress', 'Resolved'];

export const ReportTrackingPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { incidents, addCitizenFollowUp } = useAegisStore();
  const { toast } = useToast();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [followUpText, setFollowUpText] = useState('');
  const [filterScope, setFilterScope] = useState<'mine' | 'all'>('mine');

  const visibleReports =
    filterScope === 'mine'
      ? incidents.filter((i) => i.citizenId === currentUser?.id || i.citizenName === currentUser?.name)
      : incidents;

  const selectedIncident = incidents.find((i) => i.id === selectedId) || null;

  const columns: ColumnDef<DisasterIncident>[] = [
    {
      key: 'code',
      header: 'Report ID',
      sortable: true,
      sortValue: (r) => r.reportCode,
      render: (r) => <span className="font-mono text-xs font-semibold text-blue-700">{r.reportCode}</span>,
    },
    {
      key: 'title',
      header: 'Incident & Location',
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900 text-xs sm:text-sm">{r.title}</p>
          <p className="text-[11px] text-slate-500">
            {r.category} • {r.area}, {r.city}
          </p>
        </div>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      sortable: true,
      sortValue: (r) => r.severity,
      render: (r) => <SeverityBadge severity={r.severity} />,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortValue: (r) => r.status,
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'updated',
      header: 'Last Update',
      sortable: true,
      sortValue: (r) => r.updatedAt,
      render: (r) => <span className="text-xs text-slate-500">{formatDateTime(r.updatedAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <Button size="sm" variant="outline" onClick={() => setSelectedId(r.id)}>
          <Eye className="h-3.5 w-3.5" /> Track
        </Button>
      ),
    },
  ];

  const handleAddFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncident || !followUpText.trim()) return;
    addCitizenFollowUp(selectedIncident.id, currentUser?.name || 'Citizen', followUpText.trim());
    setFollowUpText('');
    toast({
      title: 'Additional Information Submitted',
      description: `Follow-up appended to ${selectedIncident.reportCode}.`,
      variant: 'success',
    });
  };

  return (
    <PortalLayout>
      <PageHeader
        title="Emergency Report Tracking"
        subtitle="Inspect live verification status, authority remarks, linked rescue missions, and add follow-up updates"
        actions={
          <Link to="/citizen/report">
            <Button variant="danger">
              <Plus className="h-4 w-4" /> New Emergency Report
            </Button>
          </Link>
        }
      />

      <DataTable
        data={visibleReports}
        columns={columns}
        keyExtractor={(r) => r.id}
        searchPlaceholder="Search by Report ID, area, or category..."
        toolbarExtra={
          <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setFilterScope('mine')}
              className={`px-3 py-1 rounded-md font-medium ${filterScope === 'mine' ? 'bg-navy-900 text-white' : 'text-slate-600'}`}
            >
              My Reports
            </button>
            <button
              type="button"
              onClick={() => setFilterScope('all')}
              className={`px-3 py-1 rounded-md font-medium ${filterScope === 'all' ? 'bg-navy-900 text-white' : 'text-slate-600'}`}
            >
              All Region Reports
            </button>
          </div>
        }
      />

      <Modal
        open={Boolean(selectedIncident)}
        onClose={() => setSelectedId(null)}
        title={selectedIncident ? `${selectedIncident.reportCode} — ${selectedIncident.title}` : ''}
        subtitle={selectedIncident ? `${selectedIncident.exactLocation} (${selectedIncident.latitude}, ${selectedIncident.longitude})` : ''}
        size="xl"
      >
        {selectedIncident && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="blue">{selectedIncident.category}</Badge>
              <SeverityBadge severity={selectedIncident.severity} />
              <StatusBadge status={selectedIncident.status} />
              {selectedIncident.linkedMissionIds.map((m) => (
                <Badge key={m} tone="purple">
                  Linked Mission: {m}
                </Badge>
              ))}
            </div>

            <Card>
              <CardBody className="py-3">
                <StatusTimeline
                  stages={REPORT_STAGES}
                  currentStage={selectedIncident.status}
                  rejected={selectedIncident.status === 'Rejected'}
                />
              </CardBody>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5">
                <p><strong>Description:</strong> {selectedIncident.description}</p>
                <p><strong>Additional Info:</strong> {selectedIncident.additionalInfo || 'None'}</p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5">
                <p><strong>Affected People:</strong> {selectedIncident.affectedPeople}</p>
                <p><strong>Immediate Help Needed:</strong> {selectedIncident.immediateAssistanceCount}</p>
                <p><strong>Assigned Authority:</strong> {selectedIncident.assignedAuthority || 'Pending Assignment'}</p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Authority & Response Updates
              </h4>
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {selectedIncident.updates.map((u) => (
                  <div key={u.id} className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">
                        {u.author} <span className="text-slate-400 font-normal">({u.roleLabel})</span>
                      </span>
                      <span className="text-[11px] text-slate-400">{formatDateTime(u.timestamp)}</span>
                    </div>
                    <p className="text-slate-700 mt-1">{u.message}</p>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleAddFollowUp} className="space-y-2 pt-2 border-t border-slate-200">
              <Textarea
                label="Submit Additional Information / Situation Update"
                rows={2}
                value={followUpText}
                onChange={(e) => setFollowUpText(e.target.value)}
                placeholder="Share water level changes, exact landmark clarifications, or medical needs..."
              />
              <div className="flex justify-end">
                <Button type="submit" size="sm">
                  <MessageSquarePlus className="h-3.5 w-3.5" /> Post Update
                </Button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </PortalLayout>
  );
};
