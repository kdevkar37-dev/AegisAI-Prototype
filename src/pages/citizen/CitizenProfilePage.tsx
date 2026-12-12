import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { Button, Card, CardBody, CardHeader, Input, PageHeader, SeverityBadge, StatusBadge } from '@/components/common/UI';

export const CitizenProfilePage: React.FC = () => {
  const { currentUser, updateCurrentProfile } = useAuth();
  const { incidents } = useAegisStore();
  const { toast } = useToast();

  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [street, setStreet] = useState(currentUser?.address.street || '');
  const [area, setArea] = useState(currentUser?.address.area || '');
  const [city, setCity] = useState(currentUser?.address.city || 'Pune');
  const [pinCode, setPinCode] = useState(currentUser?.address.pinCode || '411051');
  const [emName, setEmName] = useState(currentUser?.emergencyContact?.name || '');
  const [emRelation, setEmRelation] = useState(currentUser?.emergencyContact?.relation || 'Family');
  const [emPhone, setEmPhone] = useState(currentUser?.emergencyContact?.phone || '');
  const [prefs, setPrefs] = useState(
    currentUser?.notificationPrefs || { inApp: true, email: true, sms: true, push: true, criticalOnly: false }
  );

  const myHistory = incidents.filter((i) => i.citizenId === currentUser?.id || i.citizenName === currentUser?.name);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    updateCurrentProfile({
      name,
      phone,
      address: { ...currentUser.address, street, area, city, pinCode },
      emergencyContact: { name: emName, relation: emRelation, phone: emPhone },
      notificationPrefs: prefs,
    });
    toast({ title: 'Citizen Profile Saved', description: 'Contact & alert preferences updated.', variant: 'success' });
  };

  return (
    <PortalLayout>
      <PageHeader title="Citizen Profile & Alert Preferences" subtitle="Manage personal details, emergency contacts, and report history" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-7 space-y-6">
          <Card>
            <CardHeader title="Personal & Address Information" />
            <CardBody className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
                <Input label="Mobile Number" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </div>
              <Input label="Email Address" value={currentUser?.email || ''} disabled />
              <Input label="Street / Building" value={street} onChange={(e) => setStreet(e.target.value)} />
              <div className="grid grid-cols-3 gap-3">
                <Input label="Area" value={area} onChange={(e) => setArea(e.target.value)} />
                <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} />
                <Input label="PIN Code" value={pinCode} onChange={(e) => setPinCode(e.target.value)} />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Emergency Contact & Notification Channels" />
            <CardBody className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input label="Emergency Contact Name" value={emName} onChange={(e) => setEmName(e.target.value)} />
                <Input label="Relationship" value={emRelation} onChange={(e) => setEmRelation(e.target.value)} />
                <Input label="Contact Phone" value={emPhone} onChange={(e) => setEmPhone(e.target.value)} />
              </div>
              <div className="pt-2 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-700 mb-2">Alert Delivery Preferences</p>
                <div className="flex flex-wrap gap-3 text-xs">
                  {(
                    [
                      ['inApp', 'In-App Alerts'],
                      ['sms', 'SMS Alerts'],
                      ['email', 'Email Updates'],
                      ['push', 'Push Notifications'],
                      ['criticalOnly', 'Critical Severity Only'],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={prefs[key]}
                        onChange={(e) => setPrefs((p) => ({ ...p, [key]: e.target.checked }))}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </div>
              <Button type="submit">
                <Save className="h-4 w-4" /> Save Profile Changes
              </Button>
            </CardBody>
          </Card>
        </form>

        <div className="lg:col-span-5">
          <Card>
            <CardHeader title="Submitted Report History" subtitle={`${myHistory.length} records`} />
            <CardBody className="divide-y divide-slate-100">
              {myHistory.map((rep) => (
                <div key={rep.id} className="py-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-blue-700">{rep.reportCode}</span>
                    <StatusBadge status={rep.status} />
                  </div>
                  <p className="text-xs font-semibold text-slate-900">{rep.title}</p>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>{rep.area}</span>
                    <SeverityBadge severity={rep.severity} />
                  </div>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      </div>
    </PortalLayout>
  );
};
