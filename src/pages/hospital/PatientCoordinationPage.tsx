import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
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
} from '@/components/common/UI';
import { ColumnDef, DataTable } from '@/components/tables/DataTable';
import { PatientTransferRequest } from '@/types';
import { formatDateTime } from '@/utils/formatters';

export const PatientCoordinationPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { hospitals, patientTransfers, respondToHospitalTransfer } = useAegisStore();
  const { toast } = useToast();

  const hospital = hospitals.find((h) => h.id === currentUser?.organizationId) || hospitals[0];
  const myTransfers = patientTransfers.filter((t) => t.hospitalId === hospital.id);

  const [acceptTarget, setAcceptTarget] = useState<PatientTransferRequest | null>(null);
  const [ward, setWard] = useState('Emergency Trauma Ward A');
  const [bedNum, setBedNum] = useState('EB-07');
  const [rejectTarget, setRejectTarget] = useState<PatientTransferRequest | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const handleAccept = () => {
    if (!acceptTarget) return;
    respondToHospitalTransfer(acceptTarget.id, 'Accepted', {
      assignedWard: ward,
      assignedBedNumber: bedNum,
      handoverNotes: `Bed ${bedNum} reserved in ${ward}. Trauma team alerted.`,
    });
    toast({
      title: `Transfer Accepted: ${acceptTarget.victimName}`,
      description: `Assigned ${ward} (${bedNum}). SDRF Responder notified.`,
      variant: 'success',
    });
    setAcceptTarget(null);
  };

  const handleReject = () => {
    if (!rejectTarget) return;
    respondToHospitalTransfer(rejectTarget.id, 'Rejected', {
      rejectionReason: rejectReason || 'ICU capacity saturated; reroute to Pune Regional Civil Hospital.',
    });
    toast({
      title: `Transfer Declined: ${rejectTarget.victimName}`,
      description: 'SDRF Responder notified to reroute patient.',
      variant: 'warning',
    });
    setRejectTarget(null);
    setRejectReason('');
  };

  const columns: ColumnDef<PatientTransferRequest>[] = [
    {
      key: 'victim',
      header: 'Victim ID & Patient',
      render: (t) => (
        <div>
          <p className="font-mono text-xs font-bold text-blue-700">{t.victimId}</p>
          <p className="font-semibold text-slate-900 text-xs">{t.victimName} ({t.age}y, {t.gender})</p>
        </div>
      ),
    },
    {
      key: 'injuries',
      header: 'Injuries & Requirements',
      render: (t) => (
        <div className="max-w-xs">
          <p className="text-xs text-slate-800">{t.injuries}</p>
          <div className="flex flex-wrap gap-1 mt-1">
            {t.medicalRequirements.map((req) => (
              <Badge key={req} tone="neutral">{req}</Badge>
            ))}
          </div>
        </div>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      render: (t) => <SeverityBadge severity={t.severity} />,
    },
    {
      key: 'status',
      header: 'Admission Status',
      render: (t) => (
        <div>
          <StatusBadge status={t.status} />
          {t.assignedBedNumber && (
            <p className="text-[11px] text-slate-500 mt-1">
              {t.assignedWard} • {t.assignedBedNumber}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'time',
      header: 'Updated',
      render: (t) => <span className="text-xs text-slate-500">{formatDateTime(t.updatedAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Coordination',
      render: (t) => (
        <div className="flex items-center gap-1.5">
          {t.status === 'Pending' && (
            <>
              <Button size="sm" variant="success" onClick={() => setAcceptTarget(t)}>
                <Check className="h-3.5 w-3.5" /> Accept
              </Button>
              <Button size="sm" variant="danger" onClick={() => setRejectTarget(t)}>
                <X className="h-3.5 w-3.5" /> Reject
              </Button>
            </>
          )}
          {t.status === 'Accepted' && (
            <Button
              size="sm"
              onClick={() => {
                respondToHospitalTransfer(t.id, 'Admitted', {
                  handoverNotes: 'Patient physically received and admitted to trauma bay.',
                });
                toast({ title: 'Patient Admitted', description: `${t.victimName} marked Admitted.`, variant: 'success' });
              }}
            >
              Mark Admitted
            </Button>
          )}
          {t.status === 'Admitted' && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                respondToHospitalTransfer(t.id, 'Discharged', {
                  handoverNotes: 'Stabilized and discharged / stepped down.',
                });
                toast({ title: 'Patient Discharged', variant: 'info' });
              }}
            >
              Discharge
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <PortalLayout>
      <PageHeader
        title="Emergency Patient Transfer Coordination"
        subtitle="Review incoming SDRF victim transfers, assign wards/beds, and track patient handover history (fictional patient data)"
      />

      <DataTable
        data={myTransfers}
        columns={columns}
        keyExtractor={(t) => t.id}
        searchPlaceholder="Search by Victim ID, patient name, or injuries..."
      />

      <Card className="mt-6">
        <CardHeader title="Patient Handover & Audit Log" />
        <CardBody className="divide-y divide-slate-100 text-xs">
          {myTransfers.map((t) => (
            <div key={t.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="font-mono font-bold text-slate-800">{t.victimId}</span> — {t.victimName} ({t.requestedByTeam})
                <p className="text-slate-500 mt-0.5">{t.handoverNotes || t.rejectionReason || 'Awaiting hospital triage response.'}</p>
              </div>
              <StatusBadge status={t.status} />
            </div>
          ))}
        </CardBody>
      </Card>

      <Modal
        open={Boolean(acceptTarget)}
        onClose={() => setAcceptTarget(null)}
        title={`Accept Patient Transfer — ${acceptTarget?.victimName || ''}`}
      >
        <div className="space-y-4">
          <Input label="Assign Ward / Unit" value={ward} onChange={(e) => setWard(e.target.value)} />
          <Input label="Reserve Bed Number" value={bedNum} onChange={(e) => setBedNum(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAcceptTarget(null)}>Cancel</Button>
            <Button variant="success" onClick={handleAccept}>Confirm Acceptance & Reserve Bed</Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={`Decline Transfer — ${rejectTarget?.victimName || ''}`}
      >
        <div className="space-y-4">
          <Input
            label="Reason for Declining (Sent to SDRF)"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g., Trauma ICU currently full; redirect to Pune Civil Hospital"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRejectTarget(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleReject}>Confirm Rejection</Button>
          </div>
        </div>
      </Modal>
    </PortalLayout>
  );
};
