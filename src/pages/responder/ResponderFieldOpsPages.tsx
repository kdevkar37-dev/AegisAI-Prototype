import React, { useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  MapPin,
  Radio,
  Send,
  ShieldCheck,
  Siren,
  UserPlus,
} from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { generateResponderAssistantReply } from '@/services/aiSimulatorService';
import { FileUploadField } from '@/components/common/FileUploadField';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Input,
  PageHeader,
  Select,
  StatusBadge,
  Textarea,
} from '@/components/common/UI';
import { AIAssistantMessage, CommsMessage, EvidenceFile, FieldReport, SeverityLevel } from '@/types';
import { formatDateTime, generateId } from '@/utils/formatters';

export const TeamManagementPage: React.FC = () => {
  const { sdrfTeams, submitOrgResourceRequest } = useAegisStore();
  const { toast } = useToast();
  const team = sdrfTeams[0];

  return (
    <PortalLayout>
      <PageHeader
        title="SDRF Team & Squad Management"
        subtitle={`${team.name} • Base: ${team.baseLocation}`}
        badge={<StatusBadge status={team.availability} />}
        actions={
          <Button
            onClick={() => {
              submitOrgResourceRequest({
                requesterOrgId: team.id,
                requesterOrgName: team.name,
                requesterType: 'SDRF',
                itemName: '4 Additional Swift-Water Rescue Specialists',
                category: 'Rescue Teams',
                quantity: 4,
                unit: 'Personnel',
                urgency: 'High',
                reason: 'Concurrent operations at Wakad & Sinhagad Road.',
              });
              toast({ title: 'Additional Personnel Requested', variant: 'success' });
            }}
          >
            <UserPlus className="h-4 w-4" /> Request Backup Personnel
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {team.members.map((m) => (
          <Card key={m.id}>
            <CardBody className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-sm">{m.name}</span>
                <StatusBadge status={m.status} />
              </div>
              <p className="text-blue-700 font-semibold">{m.rank}</p>
              <p className="text-slate-600">Specialization: {m.specialization}</p>
              <p className="font-mono text-slate-500">Comms: {m.phone}</p>
            </CardBody>
          </Card>
        ))}
      </div>
    </PortalLayout>
  );
};

export const EquipmentManagementPage: React.FC = () => {
  const { equipment, updateEquipmentItem, submitOrgResourceRequest, sdrfTeams } = useAegisStore();
  const { toast } = useToast();
  const team = sdrfTeams[0];

  return (
    <PortalLayout>
      <PageHeader
        title="Rescue Equipment & Gear Inventory"
        subtitle="Track assigned boats, life jackets, ropes, stretchers, vehicles & report damaged or missing gear"
        actions={
          <Button
            onClick={() => {
              submitOrgResourceRequest({
                requesterOrgId: team.id,
                requesterOrgName: team.name,
                requesterType: 'SDRF',
                itemName: 'Solas Life Jackets & Trauma Kits Bundle',
                category: 'Safety Equipment',
                quantity: 20,
                unit: 'Kits',
                urgency: 'High',
                reason: 'Replenish field unit gear for monsoon flood ops.',
              });
              toast({ title: 'Equipment Replenishment Requested', variant: 'success' });
            }}
          >
            Request Additional Gear
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {equipment.map((eq) => (
          <Card key={eq.id}>
            <CardBody className="space-y-3 text-xs">
              <div className="flex items-start justify-between">
                <div>
                  <Badge tone="blue">{eq.category}</Badge>
                  <h3 className="text-sm font-bold text-slate-900 mt-1">{eq.name}</h3>
                </div>
                <span className="font-mono font-bold text-slate-700">Total: {eq.totalQuantity}</span>
              </div>
              <div className="grid grid-cols-4 gap-2 rounded-lg bg-slate-50 p-2 text-center">
                <div><p className="text-slate-500">Avail</p><p className="font-bold text-emerald-700">{eq.availableQuantity}</p></div>
                <div><p className="text-slate-500">Deployed</p><p className="font-bold text-blue-700">{eq.deployedQuantity}</p></div>
                <div><p className="text-slate-500">Damaged</p><p className="font-bold text-amber-700">{eq.damagedQuantity}</p></div>
                <div><p className="text-slate-500">Missing</p><p className="font-bold text-rose-700">{eq.missingQuantity}</p></div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (eq.availableQuantity <= 0) return;
                    updateEquipmentItem({
                      ...eq,
                      availableQuantity: eq.availableQuantity - 1,
                      deployedQuantity: eq.deployedQuantity + 1,
                    });
                  }}
                >
                  Deploy 1
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (eq.deployedQuantity <= 0) return;
                    updateEquipmentItem({
                      ...eq,
                      deployedQuantity: eq.deployedQuantity - 1,
                      availableQuantity: eq.availableQuantity + 1,
                    });
                  }}
                >
                  Return 1
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    updateEquipmentItem({ ...eq, damagedQuantity: eq.damagedQuantity + 1 });
                    toast({ title: 'Damaged Equipment Logged', variant: 'warning' });
                  }}
                >
                  Report Damaged
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => {
                    updateEquipmentItem({ ...eq, missingQuantity: eq.missingQuantity + 1 });
                    toast({ title: 'Missing Gear Alerted', variant: 'error' });
                  }}
                >
                  Report Missing
                </Button>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>
    </PortalLayout>
  );
};

export const EmergencyCommsCentrePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { commsMessages, sendCommsMessage } = useAegisStore();
  const { toast } = useToast();

  const [channel, setChannel] = useState<CommsMessage['channel']>('Team Alpha');
  const [text, setText] = useState('');
  const [sharingGps, setSharingGps] = useState(true);

  const visibleMsgs = commsMessages.filter((m) => m.channel === channel || channel === 'All Units');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendCommsMessage({
      channel,
      senderName: currentUser?.name || 'Inspector Rajesh Sawant',
      senderRole: 'SDRF Responder',
      message: text.trim(),
      coordinates: sharingGps ? { lat: 18.4816, lng: 73.8224 } : undefined,
    });
    setText('');
  };

  const handleSos = () => {
    sendCommsMessage({
      channel: 'SOS Priority',
      senderName: currentUser?.name || 'Inspector Rajesh Sawant',
      senderRole: 'SDRF Field Unit',
      message: 'SOS DISTRESS BEACON ACTIVATED — Immediate extraction & command backup requested at 18.4816, 73.8224!',
      isSos: true,
      coordinates: { lat: 18.4816, lng: 73.8224 },
    });
    toast({
      title: 'SOS EMERGENCY BEACON TRANSMITTED',
      description: 'High-priority alert dispatched to System Admin & all units.',
      variant: 'error',
    });
  };

  return (
    <PortalLayout>
      <PageHeader
        title="Emergency Communication Centre"
        subtitle="Team channels, Command HQ link, live GPS telemetry sharing & instant SOS distress trigger"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant={sharingGps ? 'success' : 'outline'}
              onClick={() => setSharingGps((s) => !s)}
            >
              <MapPin className="h-4 w-4" /> {sharingGps ? 'GPS Sharing: ON' : 'GPS Sharing: OFF'}
            </Button>
            <Button variant="danger" onClick={handleSos}>
              <Siren className="h-4 w-4 animate-pulse" /> TRIGGER SOS
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-3 space-y-2">
          {(['Team Alpha', 'Command HQ', 'All Units', 'SOS Priority'] as const).map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => setChannel(ch)}
              className={`w-full text-left rounded-xl border px-4 py-3 text-xs font-bold flex items-center justify-between ${
                channel === ch ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center gap-2"><Radio className="h-3.5 w-3.5" /> {ch}</span>
              {ch === 'SOS Priority' && <Badge tone="red">SOS</Badge>}
            </button>
          ))}
        </div>

        <Card className="lg:col-span-9 flex flex-col">
          <CardHeader title={`Channel: ${channel}`} />
          <CardBody className="flex-1 flex flex-col gap-4">
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {visibleMsgs.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-xl border p-3 text-xs ${
                    m.isSos ? 'bg-rose-50 border-rose-300' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">
                      {m.senderName} <span className="text-slate-500 font-normal">({m.senderRole})</span>
                    </span>
                    <span className="text-[10px] text-slate-400">{formatDateTime(m.timestamp)}</span>
                  </div>
                  <p className="text-slate-800 mt-1">{m.message}</p>
                  {m.coordinates && (
                    <p className="text-[10px] font-mono text-blue-600 mt-1">
                      GPS Attached: {m.coordinates.lat}, {m.coordinates.lng}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <form onSubmit={handleSend} className="flex gap-2 pt-2 border-t border-slate-100">
              <Input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={`Transmit message to ${channel}...`}
                className="flex-1"
              />
              <Button type="submit">
                <Send className="h-4 w-4" /> Send
              </Button>
            </form>
          </CardBody>
        </Card>
      </div>
    </PortalLayout>
  );
};

export const FieldReportsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { missions, fieldReports, addFieldReport, reportBlockedRoad } = useAegisStore();
  const { toast } = useToast();

  const [missionCode, setMissionCode] = useState(missions[0]?.missionCode || 'MSN-301');
  const [reportType, setReportType] = useState<FieldReport['reportType']>('Progress Update');
  const [summary, setSummary] = useState('');
  const [sevUpdate, setSevUpdate] = useState<SeverityLevel>('High');
  const [media, setMedia] = useState<EvidenceFile[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const m = missions.find((x) => x.missionCode === missionCode) || missions[0];
    addFieldReport({
      missionId: missionCode,
      incidentId: m?.incidentId || 'inc-1',
      authorName: currentUser?.name || 'Inspector Rajesh Sawant',
      reportType,
      summary,
      severityUpdate: sevUpdate,
      mediaAttachments: media.map((f) => ({
        name: f.name,
        kind: f.type.startsWith('video') ? 'video' : 'image',
        previewUrl: f.previewUrl,
      })),
      latitude: m?.latitude || 18.4816,
      longitude: m?.longitude || 73.8224,
    });
    if (reportType === 'Road Blockage') {
      reportBlockedRoad({
        roadName: `${m?.locationName || 'Field Sector'} Approach`,
        reason: summary,
        severity: sevUpdate,
        latitude: m?.latitude || 18.4816,
        longitude: m?.longitude || 73.8224,
        reportedBy: currentUser?.name || 'SDRF Unit',
      });
    }
    setSummary('');
    setMedia([]);
    toast({ title: 'Field Situation Report Filed', variant: 'success' });
  };

  return (
    <PortalLayout>
      <PageHeader title="Field Situation & Incident Reporting" subtitle="Submit live on-scene assessments, road blockages, damaged infrastructure, and media evidence" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5">
          <CardHeader title="Submit Field SitRep" />
          <CardBody>
            <form onSubmit={handleSubmit} className="space-y-3">
              <Select label="Mission" value={missionCode} onChange={(e) => setMissionCode(e.target.value)}>
                {missions.map((m) => (
                  <option key={m.id} value={m.missionCode}>{m.missionCode} — {m.locationName}</option>
                ))}
              </Select>
              <div className="grid grid-cols-2 gap-3">
                <Select label="Report Type" value={reportType} onChange={(e) => setReportType(e.target.value as FieldReport['reportType'])}>
                  <option value="Progress Update">Progress Update</option>
                  <option value="Road Blockage">Road Blockage</option>
                  <option value="Infrastructure Damage">Infrastructure Damage</option>
                  <option value="Additional Victims">Additional Victims</option>
                  <option value="New Hazard">New Hazard</option>
                </Select>
                <Select label="Incident Severity" value={sevUpdate} onChange={(e) => setSevUpdate(e.target.value as SeverityLevel)}>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </Select>
              </div>
              <Textarea label="Field Observations" rows={3} required value={summary} onChange={(e) => setSummary(e.target.value)} />
              <FileUploadField label="Field Photographs / Videos" files={media} onChange={setMedia} />
              <Button type="submit" className="w-full">Submit Field Report</Button>
            </form>
          </CardBody>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader title="Submitted Field Reports" />
          <CardBody className="divide-y divide-slate-100 text-xs">
            {fieldReports.map((fr) => (
              <div key={fr.id} className="py-3 space-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge tone="purple">{fr.missionId}</Badge>
                    <Badge tone="orange">{fr.reportType}</Badge>
                  </div>
                  <span className="text-slate-400">{formatDateTime(fr.createdAt)}</span>
                </div>
                <p className="text-slate-800 font-medium">{fr.summary}</p>
                <p className="text-slate-500">By {fr.authorName}</p>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>
    </PortalLayout>
  );
};

export const MedicalCoordinationPage: React.FC = () => {
  const { hospitals, patientTransfers } = useAegisStore();
  return (
    <PortalLayout>
      <PageHeader
        title="Medical & Hospital Coordination"
        subtitle="Inspect live hospital bed/ICU availability and track victim handover statuses (register transfers in Victim Management)"
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {hospitals.map((h) => (
          <Card key={h.id}>
            <CardHeader title={h.name} subtitle={h.address.city} action={<StatusBadge status={h.verificationStatus} />} />
            <CardBody className="space-y-2 text-xs">
              <p><strong>Emergency Beds Open:</strong> {h.infrastructure.emergencyBedsAvailable}</p>
              <p><strong>ICU Beds Open:</strong> {h.infrastructure.icuBedsAvailable}</p>
              <p><strong>Oxygen Beds Open:</strong> {h.infrastructure.oxygenBedsAvailable}</p>
              <p><strong>Ambulances Ready:</strong> {h.infrastructure.ambulancesAvailable}</p>
              <p className="font-mono text-slate-600">Desk: {h.contactNumber}</p>
            </CardBody>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader title="Hospital Transfer & Handover Status" />
        <CardBody className="divide-y divide-slate-100 text-xs">
          {patientTransfers.map((t) => (
            <div key={t.id} className="py-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-bold text-slate-900">{t.victimId} — {t.victimName} → {t.hospitalName}</p>
                <p className="text-slate-600">{t.injuries}</p>
              </div>
              <StatusBadge status={t.status} />
            </div>
          ))}
        </CardBody>
      </Card>
    </PortalLayout>
  );
};

export const AIRescueAssistantPage: React.FC = () => {
  const { missions, hospitals, blockedRoads, aiAgents } = useAegisStore();
  const [messages, setMessages] = useState<AIAssistantMessage[]>([
    {
      id: 'ai-init',
      sender: 'ai',
      text: 'AegisAI Field Assistant Ready (Simulated Prototype Mode). Ask for mission briefs, live hospital bed availability, blocked roads, or rescue triage priorities.',
      timestamp: new Date().toISOString(),
      isSimulatedNotice: true,
      tags: ['Simulated AI'],
    },
  ]);
  const [query, setQuery] = useState('');

  const sendPrompt = (text: string) => {
    if (!text.trim()) return;
    const userMsg: AIAssistantMessage = {
      id: generateId('Q'),
      sender: 'responder',
      text: text.trim(),
      timestamp: new Date().toISOString(),
    };
    const reply = generateResponderAssistantReply(text, missions, hospitals, blockedRoads, aiAgents);
    const aiMsg: AIAssistantMessage = {
      id: generateId('A'),
      sender: 'ai',
      text: reply.text,
      timestamp: new Date().toISOString(),
      isSimulatedNotice: true,
      tags: reply.tags,
    };
    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setQuery('');
  };

  return (
    <PortalLayout>
      <PageHeader
        title="AI Rescue Assistant (Field Support)"
        subtitle="Simulated AI field advisor for mission summaries, rescue priorities, hospital capacity, and route info"
        badge={<Badge tone="amber">Simulated AI Suggestions</Badge>}
      />

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 mb-4 flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
        <span>
          All responses below are generated by the prototype&apos;s deterministic simulation engine using live store
          records. Verify critical life-safety decisions with Command HQ.
        </span>
      </div>

      <Card>
        <CardBody className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              'Summarize active mission',
              'Show hospital bed availability',
              'Check blocked roads & route',
              'Suggest rescue priorities',
            ].map((q) => (
              <Button key={q} size="sm" variant="outline" onClick={() => sendPrompt(q)}>
                {q}
              </Button>
            ))}
          </div>

          <div className="space-y-3 max-h-[380px] overflow-y-auto rounded-xl bg-slate-50 border border-slate-200 p-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl p-3 text-xs whitespace-pre-line ${
                  m.sender === 'responder'
                    ? 'bg-navy-900 text-white ml-auto max-w-xl'
                    : 'bg-white border border-slate-200 text-slate-800 mr-auto max-w-2xl'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  {m.sender === 'ai' && <Bot className="h-3.5 w-3.5 text-blue-600" />}
                  <span className="font-bold">{m.sender === 'ai' ? 'AegisAI Field Assistant' : 'Responder'}</span>
                  {m.tags?.map((t) => (
                    <Badge key={t} tone="blue">{t}</Badge>
                  ))}
                </div>
                {m.text}
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(query);
            }}
            className="flex gap-2"
          >
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask about mission summary, nearby hospital beds, blocked roads, or triage SOP..."
              className="flex-1"
            />
            <Button type="submit">
              <Send className="h-4 w-4" /> Ask AI
            </Button>
          </form>
        </CardBody>
      </Card>
    </PortalLayout>
  );
};

export const TrainingGuidelinesPage: React.FC = () => {
  const { trainingRecords } = useAegisStore();
  return (
    <PortalLayout>
      <PageHeader title="SDRF Training, SOPs & Safety Guidelines" subtitle="Standard Operating Procedures, safety checklists, unit certifications & drill schedules" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {trainingRecords.map((tr) => (
          <Card key={tr.id}>
            <CardHeader
              title={tr.title}
              subtitle={tr.dateOrValidity}
              action={<StatusBadge status={tr.status} />}
            />
            <CardBody className="space-y-2.5 text-xs">
              <Badge tone="blue">{tr.category}</Badge>
              <p className="text-slate-700">{tr.summary}</p>
              {tr.checklist && (
                <div className="space-y-1 pt-1">
                  {tr.checklist.map((item) => (
                    <p key={item} className="flex items-center gap-1.5 text-slate-600">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" /> {item}
                    </p>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        ))}
      </div>
    </PortalLayout>
  );
};
