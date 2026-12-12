import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { Badge, Button, Card, CardBody, CardHeader, Input, PageHeader, Select } from '@/components/common/UI';
import { BloodStock } from '@/types';

export const BedInfrastructurePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { hospitals, updateHospitalInfrastructure } = useAegisStore();
  const { toast } = useToast();

  const hospital = hospitals.find((h) => h.id === currentUser?.organizationId) || hospitals[0];
  const [infra, setInfra] = useState(hospital.infrastructure);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const totalBeds =
      Number(infra.generalBedsTotal) +
      Number(infra.icuBedsTotal) +
      Number(infra.oxygenBedsTotal) +
      Number(infra.emergencyBedsTotal);
    updateHospitalInfrastructure(hospital.id, { ...infra, totalBeds });
    toast({
      title: 'Hospital Infrastructure Updated',
      description: 'Live bed, ICU, oxygen & ambulance counts synced to Citizen, SDRF, and Admin dashboards.',
      variant: 'success',
    });
  };

  const adjust = (key: keyof typeof infra, delta: number, maxKey?: keyof typeof infra) => {
    const curr = Number(infra[key]);
    const maxVal = maxKey ? Number(infra[maxKey]) : 999;
    const next = Math.max(0, Math.min(maxVal, curr + delta));
    setInfra({ ...infra, [key]: next });
  };

  return (
    <PortalLayout>
      <PageHeader
        title="Bed & Medical Infrastructure Management"
        subtitle={`Live capacity controls for ${hospital.name} — updates propagate across all portals`}
        badge={<Badge tone="blue">Total Capacity: {infra.totalBeds} Beds</Badge>}
      />

      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {(
            [
              ['General Beds', 'generalBedsAvailable', 'generalBedsTotal'],
              ['ICU Beds', 'icuBedsAvailable', 'icuBedsTotal'],
              ['Oxygen-Supported Beds', 'oxygenBedsAvailable', 'oxygenBedsTotal'],
              ['Emergency Trauma Beds', 'emergencyBedsAvailable', 'emergencyBedsTotal'],
            ] as const
          ).map(([label, availKey, totKey]) => (
            <Card key={label}>
              <CardHeader title={label} subtitle={`Total Capacity: ${infra[totKey]}`} />
              <CardBody className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">Available Now</span>
                  <span className="text-2xl font-bold text-emerald-600">{infra[availKey]}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => adjust(availKey, -1, totKey)}>
                    -1 Occupied
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => adjust(availKey, 1, totKey)}>
                    +1 Freed
                  </Button>
                </div>
                <Input
                  label="Edit Total Capacity"
                  type="number"
                  value={infra[totKey]}
                  onChange={(e) => setInfra({ ...infra, [totKey]: Math.max(0, Number(e.target.value)) })}
                />
              </CardBody>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-6">
            <CardHeader title="Ambulances, Oxygen & Critical Equipment" />
            <CardBody className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Available Ambulances"
                type="number"
                value={infra.ambulancesAvailable}
                onChange={(e) => setInfra({ ...infra, ambulancesAvailable: Number(e.target.value) })}
              />
              <Input
                label="Total Fleet Ambulances"
                type="number"
                value={infra.ambulancesTotal}
                onChange={(e) => setInfra({ ...infra, ambulancesTotal: Number(e.target.value) })}
              />
              <Input
                label="Oxygen Reserve (%)"
                type="number"
                min={0}
                max={100}
                value={infra.oxygenSupplyPercent}
                onChange={(e) => setInfra({ ...infra, oxygenSupplyPercent: Number(e.target.value) })}
              />
              <Select
                label="Backup Generator Status"
                value={infra.generatorStatus}
                onChange={(e) =>
                  setInfra({
                    ...infra,
                    generatorStatus: e.target.value as 'Operational' | 'Standby' | 'Maintenance',
                  })
                }
              >
                <option value="Operational">Operational</option>
                <option value="Standby">Standby</option>
                <option value="Maintenance">Maintenance</option>
              </Select>
              <Input
                label="Ventilators Available"
                type="number"
                value={infra.ventilatorsAvailable}
                onChange={(e) => setInfra({ ...infra, ventilatorsAvailable: Number(e.target.value) })}
              />
              <Input
                label="Defibrillators Available"
                type="number"
                value={infra.defibrillatorsAvailable}
                onChange={(e) => setInfra({ ...infra, defibrillatorsAvailable: Number(e.target.value) })}
              />
            </CardBody>
          </Card>

          <Card className="lg:col-span-6">
            <CardHeader
              title="Blood Bank Inventory (Units Available)"
              action={
                <label className="text-xs font-medium flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={infra.bloodBankAvailable}
                    onChange={(e) => setInfra({ ...infra, bloodBankAvailable: e.target.checked })}
                  />
                  Blood Bank Active
                </label>
              }
            />
            <CardBody className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(Object.keys(infra.bloodStock) as (keyof BloodStock)[]).map((group) => (
                <Input
                  key={group}
                  label={`Group ${group}`}
                  type="number"
                  value={infra.bloodStock[group]}
                  onChange={(e) =>
                    setInfra({
                      ...infra,
                      bloodStock: { ...infra.bloodStock, [group]: Math.max(0, Number(e.target.value)) },
                    })
                  }
                />
              ))}
            </CardBody>
          </Card>
        </div>

        <div className="flex justify-end">
          <Button type="submit" size="lg">
            <Save className="h-4 w-4" /> Save & Broadcast Live Capacity
          </Button>
        </div>
      </form>
    </PortalLayout>
  );
};
