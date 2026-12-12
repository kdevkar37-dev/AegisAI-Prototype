import React, { useState } from 'react';
import { HeartPulse, Home, MapPin, PhoneCall, ShieldCheck } from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { DisasterMap } from '@/components/maps/DisasterMap';
import { Badge, Card, CardBody, CardHeader, PageHeader } from '@/components/common/UI';
import { EMERGENCY_HELPLINES } from '@/data/puneGeoData';

export const NearbyServicesPage: React.FC = () => {
  const { incidents, hospitals, rehabCenters, ngos, govtComplexes, blockedRoads } = useAegisStore();
  const [tab, setTab] = useState<'hospitals' | 'shelters' | 'ngos' | 'helplines'>('hospitals');

  return (
    <PortalLayout>
      <PageHeader
        title="Nearby Emergency Services & Safe Zones"
        subtitle="Real-time hospital bed availability, relief shelters, NGO hubs, and Pune emergency contacts"
      />

      <div className="mb-6">
        <DisasterMap
          incidents={incidents}
          hospitals={hospitals}
          rehabCenters={rehabCenters}
          ngos={ngos}
          govtComplexes={govtComplexes}
          blockedRoads={blockedRoads}
          height="360px"
        />
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {[
          { id: 'hospitals' as const, label: `Hospitals (${hospitals.length})`, icon: HeartPulse },
          { id: 'shelters' as const, label: `Shelters & Camps (${rehabCenters.length + govtComplexes.length})`, icon: Home },
          { id: 'ngos' as const, label: `NGO Relief Partners (${ngos.length})`, icon: ShieldCheck },
          { id: 'helplines' as const, label: 'Emergency Contacts', icon: PhoneCall },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold border transition-colors ${
                tab === item.id
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'hospitals' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {hospitals.map((h) => (
            <Card key={h.id}>
              <CardHeader
                title={h.name}
                subtitle={`${h.type} • ${h.category}`}
                action={<Badge tone={h.verificationStatus === 'Verified' ? 'green' : 'amber'}>{h.verificationStatus}</Badge>}
              />
              <CardBody className="space-y-3 text-xs">
                <p className="text-slate-600 flex items-start gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" /> {h.address.fullAddress}
                </p>
                <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-2.5">
                  <div>
                    <p className="text-slate-500">Emergency Beds</p>
                    <p className="font-bold text-slate-900">
                      {h.infrastructure.emergencyBedsAvailable} / {h.infrastructure.emergencyBedsTotal}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">ICU Available</p>
                    <p className="font-bold text-slate-900">
                      {h.infrastructure.icuBedsAvailable} / {h.infrastructure.icuBedsTotal}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Oxygen Beds</p>
                    <p className="font-bold text-slate-900">
                      {h.infrastructure.oxygenBedsAvailable} / {h.infrastructure.oxygenBedsTotal}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Ambulances</p>
                    <p className="font-bold text-slate-900">{h.infrastructure.ambulancesAvailable} Free</p>
                  </div>
                </div>
                <p className="font-mono text-slate-700">Helpline: {h.contactNumber}</p>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {tab === 'shelters' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rehabCenters.map((r) => (
            <Card key={r.id}>
              <CardHeader title={r.name} subtitle="Rehabilitation Center" action={<Badge tone="green">Verified</Badge>} />
              <CardBody className="space-y-2 text-xs">
                <p className="text-slate-600">{r.address.fullAddress}</p>
                <p>
                  <strong>Remaining Capacity:</strong> {r.totalCapacity - r.occupiedCapacity} of {r.totalCapacity} beds
                </p>
                <p>
                  <strong>Water & Food:</strong> {r.supplies.waterLiters}L water • {r.supplies.foodMeals} meals ready
                </p>
                <p className="font-mono">Contact: {r.contactNumber}</p>
              </CardBody>
            </Card>
          ))}
          {govtComplexes.map((g) => (
            <Card key={g.id}>
              <CardHeader title={g.name} subtitle={g.departmentName} action={<Badge tone="purple">Govt Complex</Badge>} />
              <CardBody className="space-y-2 text-xs">
                <p className="text-slate-600">{g.address.fullAddress}</p>
                <p>
                  <strong>Open Capacity:</strong> {g.totalCapacity - g.occupiedCapacity} of {g.totalCapacity}
                </p>
                <p>
                  <strong>Power & Water:</strong> {g.powerBackupStatus} • {g.waterSupplyLiters}L reserve
                </p>
                <p className="font-mono">Nodal Officer: {g.authorizedOfficer.phone}</p>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {tab === 'ngos' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ngos.map((n) => (
            <Card key={n.id}>
              <CardHeader title={n.name} subtitle={`DARPAN ID: ${n.darpanUniqueId}`} action={<Badge tone="green">Verified NGO</Badge>} />
              <CardBody className="space-y-2 text-xs">
                <p className="text-slate-600">{n.address.completeAddress}</p>
                <div className="flex flex-wrap gap-1.5">
                  {n.services.map((srv) => (
                    <Badge key={srv} tone="blue">{srv}</Badge>
                  ))}
                </div>
                <p className="font-mono">Coordinator: {n.authorizedRepresentative.fullName} ({n.officialContact})</p>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {tab === 'helplines' && (
        <Card>
          <CardHeader title="Pune & Maharashtra Emergency Helpline Directory" />
          <CardBody className="divide-y divide-slate-100">
            {EMERGENCY_HELPLINES.map((h) => (
              <div key={h.service} className="py-3 flex items-center justify-between text-sm">
                <div>
                  <p className="font-semibold text-slate-900">{h.service}</p>
                  <p className="text-xs text-slate-500">Availability: {h.available}</p>
                </div>
                <span className="font-mono font-bold text-blue-700 text-base">{h.number}</span>
              </div>
            ))}
          </CardBody>
        </Card>
      )}
    </PortalLayout>
  );
};
