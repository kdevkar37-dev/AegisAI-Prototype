import React, { useState } from 'react';
import { CheckCircle2, Plus, Send } from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { Badge, Button, Card, CardBody, CardHeader, Input, PageHeader, Select, StatusBadge, Textarea } from '@/components/common/UI';
import { SeverityLevel } from '@/types';
import { formatDateTime } from '@/utils/formatters';

export const HospitalDisasterResponsePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { hospitals, missions, orgResourceRequests, submitOrgResourceRequest, upsertHospital } = useAegisStore();
  const { toast } = useToast();

  const hospital = hospitals.find((h) => h.id === currentUser?.organizationId) || hospitals[0];
  const assignedMissions = missions.filter((m) => hospital.activeAssignments.includes(m.missionCode));
  const myRequests = orgResourceRequests.filter((r) => r.requesterOrgId === hospital.id);

  const [itemName, setItemName] = useState('O-Negative Blood Units');
  const [quantity, setQuantity] = useState(10);
  const [urgency, setUrgency] = useState<SeverityLevel>('High');
  const [reason, setReason] = useState('');

  const toggleDuty = (memberId: string) => {
    upsertHospital({
      ...hospital,
      medicalTeam: hospital.medicalTeam.map((m) => (m.id === memberId ? { ...m, onDuty: !m.onDuty } : m)),
    });
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitOrgResourceRequest({
      requesterOrgId: hospital.id,
      requesterOrgName: hospital.name,
      requesterType: 'Hospital',
      itemName,
      category: 'Medical Equipment',
      quantity: Number(quantity),
      unit: 'Units',
      urgency,
      reason: reason || 'Disaster surge replenishment required.',
    });
    setReason('');
    toast({
      title: 'Resource Request Sent',
      description: 'Submitted to System Admin Resource Management queue.',
      variant: 'success',
    });
  };

  return (
    <PortalLayout>
      <PageHeader
        title="Hospital Disaster Response & Preparedness"
        subtitle="Manage active disaster assignments, medical response team roster, preparedness checklist, and supply requests"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <Card>
            <CardHeader title="Active Disaster Operations Linked to Hospital" />
            <CardBody className="space-y-3">
              {assignedMissions.length === 0 ? (
                <p className="text-xs text-slate-500">No active missions linked right now.</p>
              ) : (
                assignedMissions.map((m) => (
                  <div key={m.id} className="rounded-xl border border-slate-200 p-4 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <Badge tone="purple">{m.missionCode}</Badge>
                      <StatusBadge status={m.status} />
                    </div>
                    <p className="text-sm font-bold text-slate-900">{m.title}</p>
                    <p className="text-slate-600">{m.description}</p>
                    <p className="text-slate-500">Assigned SDRF Unit: {m.assignedTeamName}</p>
                  </div>
                ))
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Medical Disaster Response Team Roster" subtitle="Toggle on-duty status for emergency triage" />
            <CardBody className="divide-y divide-slate-100">
              {hospital.medicalTeam.map((member) => (
                <div key={member.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-slate-900">{member.name}</p>
                    <p className="text-slate-500">{member.role} • {member.specialty} • {member.phone}</p>
                  </div>
                  <Button
                    size="sm"
                    variant={member.onDuty ? 'success' : 'outline'}
                    onClick={() => toggleDuty(member.id)}
                  >
                    {member.onDuty ? 'On Duty' : 'Off Duty'}
                  </Button>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <Card>
            <CardHeader title="Emergency Preparedness Status" />
            <CardBody className="space-y-2 text-xs">
              {[
                ['Disaster Response Team', hospital.disasterPreparedness.hasResponseTeam],
                ['Preparedness Plan Active', hospital.disasterPreparedness.hasPreparednessPlan],
                ['Fire Safety Certificate', hospital.disasterPreparedness.fireSafetyCertificate],
                ['Decontamination Bay', hospital.disasterPreparedness.decontaminationFacility],
                ['Backup Power & Water', hospital.disasterPreparedness.backupPowerSupply && hospital.disasterPreparedness.emergencyWaterSupply],
              ].map(([label, ok]) => (
                <div key={String(label)} className="flex items-center justify-between py-1.5 border-b border-slate-100 last:border-0">
                  <span className="text-slate-700">{label}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> {ok ? 'Ready' : 'Pending'}
                  </span>
                </div>
              ))}
              <div className="pt-2 flex flex-wrap gap-1.5">
                {hospital.disasterPreparedness.readinessCategories.map((c) => (
                  <Badge key={c} tone="blue">{c} Ready</Badge>
                ))}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Request Emergency Medical Supplies" subtitle="Routes directly to System Admin" />
            <CardBody>
              <form onSubmit={handleRequestSubmit} className="space-y-3">
                <Input label="Item / Supply Needed" required value={itemName} onChange={(e) => setItemName(e.target.value)} />
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Quantity" type="number" required value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
                  <Select label="Urgency" value={urgency} onChange={(e) => setUrgency(e.target.value as SeverityLevel)}>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </Select>
                </div>
                <Textarea label="Operational Justification" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} />
                <Button type="submit" className="w-full">
                  <Send className="h-4 w-4" /> Submit Supply Request
                </Button>
              </form>

              {myRequests.length > 0 && (
                <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                  <p className="text-[11px] font-bold uppercase text-slate-500">Recent Requests</p>
                  {myRequests.map((r) => (
                    <div key={r.id} className="flex items-center justify-between text-xs bg-slate-50 rounded-lg p-2">
                      <div>
                        <p className="font-semibold text-slate-800">{r.itemName} ({r.quantity} {r.unit})</p>
                        <p className="text-[10px] text-slate-500">{formatDateTime(r.requestedAt)}</p>
                      </div>
                      <StatusBadge status={r.status} />
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </PortalLayout>
  );
};
