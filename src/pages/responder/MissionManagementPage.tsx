import React, { useState } from 'react';
import { Check, CheckCircle2, FileText, ShieldAlert, X } from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { StatusTimeline } from '@/components/dashboard/StatusTimeline';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Input,
  Modal,
  PageHeader,
  SeverityBadge,
  StatusBadge,
  Textarea,
} from '@/components/common/UI';
import { MissionStatus, RescueMission } from '@/types';
import { formatDateTime } from '@/utils/formatters';

const LIFECYCLE_STAGES: MissionStatus[] = [
  'Assigned',
  'Accepted',
  'Mobilizing',
  'On Scene',
  'In Progress',
  'Completed',
];

export const MissionManagementPage: React.FC<{ historyOnly?: boolean }> = ({
  historyOnly = false,
}) => {
  const { currentUser } = useAuth();
  const { missions, victims, fieldReports, updateMissionStatus, submitOrgResourceRequest } = useAegisStore();
  const { toast } = useToast();

  const [rejectTarget, setRejectTarget] = useState<RescueMission | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [completeTarget, setCompleteTarget] = useState<RescueMission | null>(null);
  const [completionSummary, setCompletionSummary] = useState('');
  const [assistTarget, setAssistTarget] = useState<RescueMission | null>(null);
  const [assistItem, setAssistItem] = useState('Additional Inflatable Rescue Boat & 2 Divers');

  const actor = currentUser?.name || 'Inspector Rajesh Sawant';

  const visibleMissions = historyOnly
    ? missions.filter((m) => m.status === 'Completed' || m.status === 'Cancelled' || m.status === 'Rejected')
    : missions;

  const advanceStatus = (m: RescueMission, next: MissionStatus, note: string) => {
    updateMissionStatus(m.id, next, actor, note);
    toast({ title: `${m.missionCode} -> ${next}`, description: note, variant: 'success' });
  };

  return (
    <PortalLayout>
      <PageHeader
        title={historyOnly ? 'Mission History & Completed Operations' : 'Rescue Mission & Assignment Management'}
        subtitle={
          historyOnly
            ? 'Review completed/cancelled missions, victim handovers, and submitted field reports'
            : 'Accept assignments, progress field lifecycle, request backup, and file final completion reports'
        }
      />

      <div className="space-y-5">
        {visibleMissions.map((m) => {
          const nextIdx = LIFECYCLE_STAGES.indexOf(m.status);
          const nextStage = nextIdx >= 0 && nextIdx < LIFECYCLE_STAGES.length - 1 ? LIFECYCLE_STAGES[nextIdx + 1] : null;
          const missionVictims = victims.filter((v) => v.missionId === m.missionCode);

          return (
            <Card key={m.id}>
              <CardHeader
                title={`${m.missionCode} — ${m.title}`}
                subtitle={`${m.locationName} • Affected: ${m.affectedPopulation} • Assigned: ${formatDateTime(m.assignedAt)}`}
                action={
                  <div className="flex items-center gap-2">
                    <SeverityBadge severity={m.severity} />
                    <StatusBadge status={m.status} />
                  </div>
                }
              />
              <CardBody className="space-y-4">
                <p className="text-xs text-slate-700 leading-relaxed">{m.description}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-slate-50 rounded-xl border border-slate-200 p-3">
                  <div>
                    <p><strong>Recommended Route:</strong> {m.recommendedRoute}</p>
                    <p className="mt-1"><strong>Assigned Unit:</strong> {m.assignedTeamName}</p>
                  </div>
                  <div>
                    <p><strong>Assigned Equipment:</strong></p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {m.assignedEquipment.map((eq) => (
                        <Badge key={eq} tone="neutral">{eq}</Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <StatusTimeline
                  stages={LIFECYCLE_STAGES}
                  currentStage={m.status}
                  rejected={['Rejected', 'Cancelled'].includes(m.status)}
                />

                {!historyOnly && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <div className="flex flex-wrap gap-2">
                      {m.status === 'Assigned' && (
                        <>
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => advanceStatus(m, 'Accepted', 'Mission accepted by SDRF Unit Commander.')}
                          >
                            <Check className="h-3.5 w-3.5" /> Accept Mission
                          </Button>
                          <Button size="sm" variant="danger" onClick={() => setRejectTarget(m)}>
                            <X className="h-3.5 w-3.5" /> Reject
                          </Button>
                        </>
                      )}

                      {nextStage && m.status !== 'Assigned' && nextStage !== 'Completed' && (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => advanceStatus(m, nextStage, `Field status advanced to ${nextStage}.`)}
                        >
                          Advance to {nextStage}
                        </Button>
                      )}

                      {['On Scene', 'In Progress', 'Mobilizing', 'Accepted'].includes(m.status) && (
                        <Button size="sm" variant="success" onClick={() => setCompleteTarget(m)}>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Complete & Submit Report
                        </Button>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {!['Completed', 'Cancelled', 'Rejected'].includes(m.status) && (
                        <>
                          <Button size="sm" variant="outline" onClick={() => setAssistTarget(m)}>
                            Request Assistance
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              updateMissionStatus(m.id, 'On Hold', actor, 'Operations temporarily paused due to hazard.', 'Safety Hold')
                            }
                          >
                            Hold
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() =>
                              updateMissionStatus(m.id, 'Escalated', actor, 'Escalated to State Command for additional battalion support.', 'High Hazard')
                            }
                          >
                            <ShieldAlert className="h-3.5 w-3.5" /> Escalate
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {historyOnly && (
                  <div className="text-xs text-slate-600 pt-2 border-t border-slate-100 space-y-1">
                    <p><strong>Completion Report:</strong> {m.missionReportSummary || m.rejectionReason || 'Archived.'}</p>
                    <p><strong>Victims Tracked:</strong> {missionVictims.length} • <strong>Field Reports:</strong> {fieldReports.filter((f) => f.missionId === m.missionCode).length}</p>
                  </div>
                )}
              </CardBody>
            </Card>
          );
        })}
      </div>

      <Modal open={Boolean(rejectTarget)} onClose={() => setRejectTarget(null)} title={`Reject Mission ${rejectTarget?.missionCode || ''}`}>
        <div className="space-y-4">
          <Input label="Reason for Rejection" required value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="e.g., Unit already committed to critical collapse rescue" />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRejectTarget(null)}>Cancel</Button>
            <Button
              variant="danger"
              onClick={() => {
                if (!rejectTarget) return;
                updateMissionStatus(rejectTarget.id, 'Rejected', actor, rejectReason || 'Rejected by unit commander', rejectReason);
                toast({ title: 'Mission Rejected', variant: 'warning' });
                setRejectTarget(null);
                setRejectReason('');
              }}
            >
              Confirm Rejection
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(completeTarget)} onClose={() => setCompleteTarget(null)} title={`Complete Mission ${completeTarget?.missionCode || ''}`}>
        <div className="space-y-4">
          <Textarea
            label="Final Mission Report Summary"
            rows={3}
            value={completionSummary}
            onChange={(e) => setCompletionSummary(e.target.value)}
            placeholder="Summarize total rescued, hospital/shelter handovers, and site clearance..."
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCompleteTarget(null)}>Cancel</Button>
            <Button
              variant="success"
              onClick={() => {
                if (!completeTarget) return;
                updateMissionStatus(
                  completeTarget.id,
                  'Completed',
                  actor,
                  completionSummary || 'Mission completed; all victims evacuated and accounted for.'
                );
                toast({ title: `${completeTarget.missionCode} Completed`, description: 'System Admin & Incident status updated to Resolved.', variant: 'success' });
                setCompleteTarget(null);
                setCompletionSummary('');
              }}
            >
              <FileText className="h-4 w-4" /> Submit & Complete Mission
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(assistTarget)} onClose={() => setAssistTarget(null)} title={`Request Additional Assistance (${assistTarget?.missionCode || ''})`}>
        <div className="space-y-4">
          <Input label="Personnel / Equipment Needed" value={assistItem} onChange={(e) => setAssistItem(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAssistTarget(null)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!assistTarget) return;
                submitOrgResourceRequest({
                  requesterOrgId: 'team-alpha',
                  requesterOrgName: assistTarget.assignedTeamName,
                  requesterType: 'SDRF',
                  itemName: assistItem,
                  category: 'Rescue Teams',
                  quantity: 1,
                  unit: 'Dispatch',
                  urgency: 'Critical',
                  reason: `Field backup requested for ${assistTarget.missionCode}.`,
                });
                toast({ title: 'Assistance Request Sent to Command', variant: 'success' });
                setAssistTarget(null);
              }}
            >
              Send Request
            </Button>
          </div>
        </div>
      </Modal>
    </PortalLayout>
  );
};
