import React, { useState } from 'react';
import { Ambulance, Building2, Plus, UserCheck } from 'lucide-react';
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
  Select,
  StatusBadge,
} from '@/components/common/UI';
import { SeverityLevel, VictimRecord, VictimStatus } from '@/types';
import { formatDateTime } from '@/utils/formatters';

export const VictimManagementPage: React.FC = () => {
  const { currentUser } = useAuth();
  const {
    victims,
    missions,
    hospitals,
    rehabCenters,
    registerVictim,
    updateVictimStatus,
    createHospitalTransfer,
    transferVictimToShelter,
  } = useAegisStore();
  const { toast } = useToast();

  const [regModal, setRegModal] = useState(false);
  const [name, setName] = useState('');
  const [age, setAge] = useState(32);
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [missionCode, setMissionCode] = useState(missions[0]?.missionCode || 'MSN-301');
  const [discoveryLocation, setDiscoveryLocation] = useState('Lane 4, Anand Nagar, Sinhagad Road');
  const [condition, setCondition] = useState<VictimRecord['condition']>('Serious');
  const [injuries, setInjuries] = useState('');
  const [medReqs, setMedReqs] = useState('Oxygen Support, Trauma Evaluation');

  const [hospModal, setHospModal] = useState<VictimRecord | null>(null);
  const [selectedHospId, setSelectedHospId] = useState(hospitals[0]?.id || 'hosp-1');
  const [ambulanceNeeded, setAmbulanceNeeded] = useState(true);
  const [etaMins, setEtaMins] = useState(12);

  const [shelterModal, setShelterModal] = useState<VictimRecord | null>(null);
  const [selectedShelterId, setSelectedShelterId] = useState(rehabCenters[0]?.id || 'rehab-1');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const linkedMission = missions.find((m) => m.missionCode === missionCode) || missions[0];
    const created = registerVictim({
      missionId: missionCode,
      incidentId: linkedMission?.incidentId || 'inc-1',
      name,
      age: Number(age),
      gender,
      discoveryLocation,
      condition,
      injuries: injuries || 'Exhaustion & minor abrasions',
      medicalRequirements: medReqs.split(',').map((s) => s.trim()).filter(Boolean),
      status: 'Rescued',
      registeredBy: currentUser?.name || 'Inspector Rajesh Sawant',
    });
    setRegModal(false);
    setName('');
    setInjuries('');
    toast({ title: `Victim ${created.victimCode} Registered`, description: `${created.name} logged on field roster.`, variant: 'success' });
  };

  const handleHospitalTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hospModal) return;
    const targetHosp = hospitals.find((h) => h.id === selectedHospId) || hospitals[0];
    const sev: SeverityLevel = hospModal.condition === 'Critical' ? 'Critical' : hospModal.condition === 'Serious' ? 'High' : 'Medium';
    createHospitalTransfer({
      victimId: hospModal.victimCode,
      victimName: hospModal.name,
      age: hospModal.age,
      gender: hospModal.gender,
      missionId: hospModal.missionId,
      incidentId: hospModal.incidentId,
      hospitalId: targetHosp.id,
      hospitalName: targetHosp.name,
      requestedByTeam: 'SDRF Alpha-Pune Unit 01',
      severity: sev,
      injuries: hospModal.injuries,
      medicalRequirements: hospModal.medicalRequirements,
      ambulanceNeeded,
      etaMinutes: Number(etaMins),
    });
    toast({
      title: `Transfer Sent to ${targetHosp.name}`,
      description: 'Hospital Portal now shows this incoming patient transfer.',
      variant: 'success',
    });
    setHospModal(null);
  };

  const handleShelterTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shelterModal) return;
    const shelter = rehabCenters.find((r) => r.id === selectedShelterId) || rehabCenters[0];
    transferVictimToShelter(shelterModal.id, shelter.id, shelter.name);
    toast({ title: `Transferred to ${shelter.name}`, variant: 'success' });
    setShelterModal(null);
  };

  return (
    <PortalLayout>
      <PageHeader
        title="Victim Registration & Handover Management"
        subtitle="Assign unique Victim IDs, record triage conditions, and coordinate Hospital / Shelter transfers (fictional data)"
        actions={
          <Button onClick={() => setRegModal(true)}>
            <Plus className="h-4 w-4" /> Register Rescued Victim
          </Button>
        }
      />

      <div className="space-y-4">
        {victims.map((v) => (
          <Card key={v.id}>
            <CardHeader
              title={`${v.victimCode} — ${v.name} (${v.age}y, ${v.gender})`}
              subtitle={`Mission ${v.missionId} • Found at ${v.discoveryLocation}`}
              action={
                <div className="flex items-center gap-2">
                  <Badge tone={v.condition === 'Critical' ? 'red' : v.condition === 'Serious' ? 'orange' : 'green'}>
                    {v.condition}
                  </Badge>
                  <StatusBadge status={v.status} />
                </div>
              }
            />
            <CardBody className="space-y-3 text-xs">
              <p><strong>Injuries:</strong> {v.injuries}</p>
              <div className="flex flex-wrap gap-1.5">
                {v.medicalRequirements.map((r) => (
                  <Badge key={r} tone="blue">{r}</Badge>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <Select
                    value={v.status}
                    onChange={(e) =>
                      updateVictimStatus(v.id, e.target.value as VictimStatus, `Updated by ${currentUser?.name || 'Responder'}`)
                    }
                  >
                    {(['Reported', 'Located', 'Rescued', 'Under Medical Care', 'Transferred', 'Unreachable', 'Unaccounted For'] as const).map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </Select>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="danger" onClick={() => setHospModal(v)}>
                    <Ambulance className="h-3.5 w-3.5" /> Transfer to Hospital
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setShelterModal(v)}>
                    <Building2 className="h-3.5 w-3.5" /> Transfer to Shelter
                  </Button>
                </div>
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5 space-y-1">
                <p className="font-bold text-slate-600 text-[11px] uppercase">Handover Audit Trail</p>
                {v.handoverHistory.map((h, i) => (
                  <p key={i} className="text-[11px] text-slate-600">
                    • <strong>{h.action}</strong> ({h.destination}) — {h.notes} [{formatDateTime(h.timestamp)}]
                  </p>
                ))}
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <Modal open={regModal} onClose={() => setRegModal(false)} title="Register Rescued / Located Victim">
        <form onSubmit={handleRegister} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input label="Victim Name" required value={name} onChange={(e) => setName(e.target.value)} />
            <Input label="Age" type="number" required value={age} onChange={(e) => setAge(Number(e.target.value))} />
            <Select label="Gender" value={gender} onChange={(e) => setGender(e.target.value as 'Male' | 'Female' | 'Other')}>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </Select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select label="Linked Mission" value={missionCode} onChange={(e) => setMissionCode(e.target.value)}>
              {missions.map((m) => (
                <option key={m.id} value={m.missionCode}>{m.missionCode} — {m.locationName}</option>
              ))}
            </Select>
            <Select label="Condition" value={condition} onChange={(e) => setCondition(e.target.value as VictimRecord['condition'])}>
              <option value="Stable">Stable</option>
              <option value="Serious">Serious</option>
              <option value="Critical">Critical</option>
              <option value="Deceased">Deceased</option>
            </Select>
          </div>
          <Input label="Discovery Location" required value={discoveryLocation} onChange={(e) => setDiscoveryLocation(e.target.value)} />
          <Input label="Observed Injuries" required value={injuries} onChange={(e) => setInjuries(e.target.value)} placeholder="e.g., Hypothermia & leg laceration" />
          <Input label="Immediate Medical Requirements (comma separated)" value={medReqs} onChange={(e) => setMedReqs(e.target.value)} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setRegModal(false)}>Cancel</Button>
            <Button type="submit">
              <UserCheck className="h-4 w-4" /> Generate Victim ID & Save
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(hospModal)} onClose={() => setHospModal(null)} title={`Hospital Transfer — ${hospModal?.name || ''}`}>
        <form onSubmit={handleHospitalTransfer} className="space-y-4">
          <Select label="Select Destination Hospital (Live Bed Availability)" value={selectedHospId} onChange={(e) => setSelectedHospId(e.target.value)}>
            {hospitals.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name} ({h.infrastructure.emergencyBedsAvailable} ER / {h.infrastructure.icuBedsAvailable} ICU Open)
              </option>
            ))}
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Estimated ETA (minutes)" type="number" value={etaMins} onChange={(e) => setEtaMins(Number(e.target.value))} />
            <label className="flex items-center gap-2 text-xs font-medium pt-6">
              <input type="checkbox" checked={ambulanceNeeded} onChange={(e) => setAmbulanceNeeded(e.target.checked)} />
              Request Hospital Ambulance Dispatch
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setHospModal(null)}>Cancel</Button>
            <Button type="submit" variant="danger">Dispatch Transfer Request</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(shelterModal)} onClose={() => setShelterModal(null)} title={`Shelter Transfer — ${shelterModal?.name || ''}`}>
        <form onSubmit={handleShelterTransfer} className="space-y-4">
          <Select label="Destination Rehabilitation Shelter" value={selectedShelterId} onChange={(e) => setSelectedShelterId(e.target.value)}>
            {rehabCenters.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.totalCapacity - r.occupiedCapacity} beds open)
              </option>
            ))}
          </Select>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShelterModal(null)}>Cancel</Button>
            <Button type="submit" variant="success">Confirm Shelter Transfer</Button>
          </div>
        </form>
      </Modal>
    </PortalLayout>
  );
};
