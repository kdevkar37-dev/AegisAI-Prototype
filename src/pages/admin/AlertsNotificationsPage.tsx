import React, { useState } from 'react';
import { Bell, Send } from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { Badge, Button, Card, CardBody, CardHeader, Input, PageHeader, Select, SeverityBadge, Textarea } from '@/components/common/UI';
import { AlertChannel, EmergencyAlert, SeverityLevel } from '@/types';
import { formatDateTime } from '@/utils/formatters';

const TEMPLATES = [
  {
    name: 'Flood Evacuation Protocol',
    title: 'URGENT: Riverbank Flood Evacuation Advisory',
    message: 'Water levels rising rapidly. Relocate immediately to designated municipal relief centers and await SDRF boats.',
  },
  {
    name: 'Mass Casualty Hospital Alert',
    title: 'Hospital Trauma Readiness Directive',
    message: 'Prepare Emergency & Orthopedic Trauma bays for incoming ambulance transfers from active rescue zone.',
  },
  {
    name: 'Industrial Hazmat Shelter-in-Place',
    title: 'Industrial Smoke & Hazmat Advisory',
    message: 'Keep windows closed within a 2km radius of affected industrial sector until air clearance is issued.',
  },
];

export const AlertsNotificationsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { alerts, publishAlert } = useAegisStore();
  const { toast } = useToast();

  const [templateName, setTemplateName] = useState(TEMPLATES[0].name);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [severity, setSeverity] = useState<SeverityLevel>('High');
  const [areas, setAreas] = useState('Sinhagad Road, Deccan Gymkhana, Pune');
  const [targets, setTargets] = useState<EmergencyAlert['targetOrganizations']>(['All']);
  const [channels, setChannels] = useState<AlertChannel[]>(['In-app', 'SMS', 'Push']);

  const applyTemplate = (name: string) => {
    setTemplateName(name);
    const tpl = TEMPLATES.find((t) => t.name === name);
    if (tpl) {
      setTitle(tpl.title);
      setMessage(tpl.message);
    }
  };

  const toggleChannel = (c: AlertChannel) => {
    setChannels((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  };

  const toggleOrgTarget = (t: EmergencyAlert['targetOrganizations'][number]) => {
    setTargets((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    publishAlert({
      title,
      message,
      severity,
      targetAreas: areas.split(',').map((s) => s.trim()).filter(Boolean),
      targetOrganizations: targets.length ? targets : ['All'],
      channels: channels.length ? channels : ['In-app'],
      templateName,
      createdBy: currentUser?.name || 'System Admin',
    });
    setTitle('');
    setMessage('');
    toast({
      title: 'Emergency Alert Broadcasted',
      description: `Simulated delivery triggered across ${channels.join(', ')}.`,
      variant: 'success',
    });
  };

  return (
    <PortalLayout>
      <PageHeader
        title="Emergency Alerts & Multi-Channel Notifications"
        subtitle="Publish targeted disaster advisories and announcements across In-App, Email, SMS, and Push channels (simulated delivery)"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5">
          <CardHeader title="Broadcast New Alert / Announcement" />
          <CardBody>
            <form onSubmit={handlePublish} className="space-y-4">
              <Select label="Load Notification Template" value={templateName} onChange={(e) => applyTemplate(e.target.value)}>
                {TEMPLATES.map((t) => (
                  <option key={t.name} value={t.name}>{t.name}</option>
                ))}
              </Select>
              <Input label="Alert Headline" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Enter alert title" />
              <Textarea label="Alert Message" rows={3} required value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Actionable instructions for citizens/organizations..." />
              <div className="grid grid-cols-2 gap-3">
                <Select label="Severity" value={severity} onChange={(e) => setSeverity(e.target.value as SeverityLevel)}>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </Select>
                <Input label="Target Geographical Areas" value={areas} onChange={(e) => setAreas(e.target.value)} />
              </div>

              <div>
                <p className="text-xs font-medium text-slate-700 mb-1.5">Target Organizations</p>
                <div className="flex flex-wrap gap-1.5">
                  {(['All', 'Citizens', 'Hospitals', 'Shelters', 'NGOs', 'Govt Complexes', 'SDRF'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleOrgTarget(t)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium border ${
                        targets.includes(t) ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-700 mb-1.5">Delivery Channels</p>
                <div className="flex flex-wrap gap-2 text-xs">
                  {(['In-app', 'Email', 'SMS', 'Push'] as const).map((c) => (
                    <label key={c} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 cursor-pointer">
                      <input type="checkbox" checked={channels.includes(c)} onChange={() => toggleChannel(c)} />
                      <span>{c}</span>
                    </label>
                  ))}
                </div>
              </div>

              <Button type="submit" variant="danger" className="w-full">
                <Send className="h-4 w-4" /> Publish & Simulate Delivery
              </Button>
            </form>
          </CardBody>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader title="Broadcast History & Delivery Telemetry" />
          <CardBody className="space-y-3">
            {alerts.map((a) => (
              <div key={a.id} className="rounded-xl border border-slate-200 p-4 space-y-2 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-rose-600 shrink-0" />
                    <span className="font-bold text-slate-900 text-sm">{a.title}</span>
                  </div>
                  <SeverityBadge severity={a.severity} />
                </div>
                <p className="text-slate-700">{a.message}</p>
                <div className="flex flex-wrap gap-1.5">
                  {a.channels.map((ch) => (
                    <Badge key={ch} tone="blue">{ch}</Badge>
                  ))}
                  {a.targetAreas.map((ar) => (
                    <Badge key={ar} tone="neutral">{ar}</Badge>
                  ))}
                </div>
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between text-[11px] text-slate-500">
                  <span>
                    Delivery: <strong className="text-emerald-700">{a.deliveryStats.delivered}</strong> / {a.deliveryStats.sent} delivered ({a.deliveryStats.failed} failed)
                  </span>
                  <span>{formatDateTime(a.createdAt)}</span>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>
    </PortalLayout>
  );
};
