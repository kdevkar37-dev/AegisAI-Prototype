import React, { useState } from 'react';
import { Check, Eye, FileWarning, X } from 'lucide-react';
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
  StatusBadge,
} from '@/components/common/UI';
import { OrgDocument, VerificationStatus } from '@/types';
import { formatDateTime } from '@/utils/formatters';

interface UnifiedOrgRow {
  kind: 'hospital' | 'rehab' | 'ngo' | 'govt';
  kindLabel: string;
  id: string;
  name: string;
  regNumber: string;
  city: string;
  capacityLabel: string;
  status: VerificationStatus;
  documents: OrgDocument[];
  updatedAt: string;
}

export const OrganizationManagementPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { hospitals, rehabCenters, ngos, govtComplexes, verifyOrganization, auditLogs } = useAegisStore();
  const { toast } = useToast();

  const [filterKind, setFilterKind] = useState<string>('all');
  const [inspectOrg, setInspectOrg] = useState<UnifiedOrgRow | null>(null);
  const [reason, setReason] = useState('');

  const rows: UnifiedOrgRow[] = [
    ...hospitals.map((h) => ({
      kind: 'hospital' as const,
      kindLabel: 'Hospital',
      id: h.id,
      name: h.name,
      regNumber: h.registrationNumber,
      city: h.address.city,
      capacityLabel: `${h.infrastructure.emergencyBedsAvailable + h.infrastructure.icuBedsAvailable} ER/ICU Open / ${h.infrastructure.totalBeds} Total`,
      status: h.verificationStatus,
      documents: h.documents,
      updatedAt: h.updatedAt,
    })),
    ...rehabCenters.map((r) => ({
      kind: 'rehab' as const,
      kindLabel: 'Rehab Center',
      id: r.id,
      name: r.name,
      regNumber: r.registrationNumber,
      city: r.address.city,
      capacityLabel: `${r.totalCapacity - r.occupiedCapacity} Open / ${r.totalCapacity} Beds`,
      status: r.verificationStatus,
      documents: r.documents,
      updatedAt: r.updatedAt,
    })),
    ...ngos.map((n) => ({
      kind: 'ngo' as const,
      kindLabel: 'NGO',
      id: n.id,
      name: n.name,
      regNumber: n.registrationNumber,
      city: n.address.city,
      capacityLabel: `${n.volunteers.length} Volunteers • ${n.services.length} Services`,
      status: n.verificationStatus,
      documents: n.documents,
      updatedAt: n.updatedAt,
    })),
    ...govtComplexes.map((g) => ({
      kind: 'govt' as const,
      kindLabel: 'Govt Complex',
      id: g.id,
      name: g.name,
      regNumber: g.officialIdNumber,
      city: g.address.city,
      capacityLabel: `${g.totalCapacity - g.occupiedCapacity} Open / ${g.totalCapacity} Cap`,
      status: g.verificationStatus,
      documents: g.documents,
      updatedAt: g.updatedAt,
    })),
  ];

  const visible = filterKind === 'all' ? rows : rows.filter((r) => r.kind === filterKind);
  const orgAudit = auditLogs.filter((l) => l.category === 'Org Verification');

  const handleDecision = (status: VerificationStatus) => {
    if (!inspectOrg) return;
    verifyOrganization(
      inspectOrg.kind,
      inspectOrg.id,
      status,
      currentUser?.name || 'Vikramaditya Gokhale',
      reason || undefined
    );
    toast({
      title: `Organization ${status}`,
      description: `${inspectOrg.name} marked as ${status}.`,
      variant: status === 'Verified' ? 'success' : 'warning',
    });
    setInspectOrg(null);
    setReason('');
  };

  return (
    <PortalLayout>
      <PageHeader
        title="Organization Verification & Capacity Oversight"
        subtitle="Verify registration certificates, approve or reject applications, request docs, and monitor live capacity"
        actions={
          <div className="flex flex-wrap gap-1.5">
            {[
              ['all', 'All Orgs'],
              ['hospital', 'Hospitals'],
              ['rehab', 'Rehab Centers'],
              ['ngo', 'NGOs'],
              ['govt', 'Govt Complexes'],
            ].map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilterKind(k)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold border ${
                  filterKind === k ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {visible.map((org) => (
          <Card key={org.id}>
            <CardBody className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge tone="blue">{org.kindLabel}</Badge>
                    <span className="font-mono text-[11px] text-slate-500">{org.regNumber}</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mt-1.5">{org.name}</h3>
                  <p className="text-xs text-slate-500">{org.city} • {org.capacityLabel}</p>
                </div>
                <StatusBadge status={org.status} />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <span className="text-slate-500">{org.documents.length} Submitted Documents</span>
                <Button size="sm" variant="outline" onClick={() => setInspectOrg(org)}>
                  <Eye className="h-3.5 w-3.5" /> Inspect & Verify
                </Button>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader title="Organization Verification History" />
        <CardBody className="divide-y divide-slate-100 text-xs">
          {orgAudit.map((log) => (
            <div key={log.id} className="py-2.5 flex items-center justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-900">{log.action} ({log.targetEntity})</p>
                <p className="text-slate-500">{log.details}</p>
              </div>
              <span className="text-slate-400 shrink-0">{formatDateTime(log.timestamp)}</span>
            </div>
          ))}
        </CardBody>
      </Card>

      <Modal
        open={Boolean(inspectOrg)}
        onClose={() => setInspectOrg(null)}
        title={inspectOrg ? `Verify Organization: ${inspectOrg.name}` : ''}
        subtitle={inspectOrg ? `${inspectOrg.kindLabel} • Reg: ${inspectOrg.regNumber}` : ''}
      >
        {inspectOrg && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 divide-y divide-slate-100">
              {inspectOrg.documents.map((doc) => (
                <div key={doc.id} className="p-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-slate-900">{doc.label}</p>
                    <p className="font-mono text-[11px] text-slate-500">{doc.fileName}</p>
                  </div>
                  <StatusBadge status={doc.status} />
                </div>
              ))}
            </div>

            <Input
              label="Verification Remarks / Rejection or Document Request Reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Optional remarks for approval, or mandatory reason for rejection..."
            />

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => handleDecision('Additional Docs Requested')}>
                <FileWarning className="h-4 w-4 text-amber-600" /> Request Docs
              </Button>
              <Button variant="danger" onClick={() => handleDecision('Rejected')}>
                <X className="h-4 w-4" /> Reject
              </Button>
              <Button variant="outline" onClick={() => handleDecision('Suspended')}>
                Suspend Org
              </Button>
              <Button variant="success" onClick={() => handleDecision('Verified')}>
                <Check className="h-4 w-4" /> Approve & Verify
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </PortalLayout>
  );
};
