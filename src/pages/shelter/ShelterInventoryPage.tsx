import React, { useState } from 'react';
import { Save, Send } from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { Button, Card, CardBody, CardHeader, Input, PageHeader, Select, StatusBadge, Textarea } from '@/components/common/UI';
import { SeverityLevel, ShelterSubtype } from '@/types';
import { formatDateTime } from '@/utils/formatters';

export const ShelterInventoryPage: React.FC = () => {
  const { currentUser } = useAuth();
  const {
    rehabCenters,
    ngos,
    govtComplexes,
    orgResourceRequests,
    updateRehabCenter,
    updateNgo,
    updateGovtComplex,
    submitOrgResourceRequest,
  } = useAegisStore();
  const { toast } = useToast();

  const subtype: ShelterSubtype = currentUser?.shelterSubtype || 'rehab';
  const rehab = rehabCenters[0];
  const ngo = ngos[0];
  const govt = govtComplexes[0];

  const activeSupplies = subtype === 'ngo' ? ngo.supplies : rehab.supplies;
  const [water, setWater] = useState(subtype === 'govt' ? govt.waterSupplyLiters : activeSupplies.waterLiters);
  const [food, setFood] = useState(subtype === 'govt' ? govt.foodPacketsAvailable : activeSupplies.foodMeals);
  const [medicalKits, setMedicalKits] = useState(activeSupplies.medicalKits);
  const [blankets, setBlankets] = useState(activeSupplies.blankets);
  const [hygieneKits, setHygieneKits] = useState(activeSupplies.hygieneKits);

  const [reqItem, setReqItem] = useState('Drinking Water Tanker (5000L)');
  const [reqQty, setReqQty] = useState(2);
  const [reqUrgency, setReqUrgency] = useState<SeverityLevel>('High');
  const [reqReason, setReqReason] = useState('');

  const orgId = subtype === 'ngo' ? ngo.id : subtype === 'govt' ? govt.id : rehab.id;
  const orgName = subtype === 'ngo' ? ngo.name : subtype === 'govt' ? govt.name : rehab.name;
  const orgType = subtype === 'ngo' ? 'NGO' : subtype === 'govt' ? 'Government Complex' : 'Rehabilitation Center';

  const handleSaveInventory = (e: React.FormEvent) => {
    e.preventDefault();
    if (subtype === 'rehab') {
      updateRehabCenter({
        ...rehab,
        supplies: { ...rehab.supplies, waterLiters: water, foodMeals: food, medicalKits, blankets, hygieneKits },
        updatedAt: new Date().toISOString(),
      });
    } else if (subtype === 'ngo') {
      updateNgo({
        ...ngo,
        supplies: { ...ngo.supplies, waterLiters: water, foodMeals: food, medicalKits, blankets, hygieneKits },
        updatedAt: new Date().toISOString(),
      });
    } else {
      updateGovtComplex({
        ...govt,
        waterSupplyLiters: water,
        foodPacketsAvailable: food,
        updatedAt: new Date().toISOString(),
      });
    }
    toast({ title: 'Inventory Updated', description: 'Water, food & relief stock persisted.', variant: 'success' });
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitOrgResourceRequest({
      requesterOrgId: orgId,
      requesterOrgName: orgName,
      requesterType: orgType,
      itemName: reqItem,
      category: 'Food & Water',
      quantity: Number(reqQty),
      unit: 'Units',
      urgency: reqUrgency,
      reason: reqReason || 'Disaster shelter replenishment.',
    });
    setReqReason('');
    toast({ title: 'Relief Request Submitted', description: 'Sent to System Admin Resource Management.', variant: 'success' });
  };

  const myRequests = orgResourceRequests.filter((r) => r.requesterOrgId === orgId);

  return (
    <PortalLayout>
      <PageHeader
        title="Food, Water & Relief Supply Inventory"
        subtitle={`Managing stocks for ${orgName}`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSaveInventory} className="lg:col-span-6">
          <Card>
            <CardHeader title="Current Inventory Stock" />
            <CardBody className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input label="Drinking Water Reserves (Liters)" type="number" value={water} onChange={(e) => setWater(Number(e.target.value))} />
                <Input label="Food Meals / Packets Ready" type="number" value={food} onChange={(e) => setFood(Number(e.target.value))} />
                {subtype !== 'govt' && (
                  <>
                    <Input label="First-Aid & Medical Kits" type="number" value={medicalKits} onChange={(e) => setMedicalKits(Number(e.target.value))} />
                    <Input label="Thermal Blankets" type="number" value={blankets} onChange={(e) => setBlankets(Number(e.target.value))} />
                    <Input label="Sanitation & Hygiene Kits" type="number" value={hygieneKits} onChange={(e) => setHygieneKits(Number(e.target.value))} />
                  </>
                )}
              </div>
              <Button type="submit">
                <Save className="h-4 w-4" /> Update Inventory
              </Button>
            </CardBody>
          </Card>
        </form>

        <div className="lg:col-span-6 space-y-6">
          <Card>
            <CardHeader title="Request Disaster Relief Supplies from Admin" />
            <CardBody>
              <form onSubmit={handleRequestSubmit} className="space-y-3">
                <Input label="Requested Item / Kit" required value={reqItem} onChange={(e) => setReqItem(e.target.value)} />
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Quantity" type="number" required value={reqQty} onChange={(e) => setReqQty(Number(e.target.value))} />
                  <Select label="Urgency" value={reqUrgency} onChange={(e) => setReqUrgency(e.target.value as SeverityLevel)}>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </Select>
                </div>
                <Textarea label="Justification" rows={2} value={reqReason} onChange={(e) => setReqReason(e.target.value)} />
                <Button type="submit" className="w-full">
                  <Send className="h-4 w-4" /> Submit Relief Request
                </Button>
              </form>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Submitted Supply Requests" />
            <CardBody className="divide-y divide-slate-100 text-xs">
              {myRequests.length === 0 ? (
                <p className="text-slate-500">No requests submitted yet.</p>
              ) : (
                myRequests.map((r) => (
                  <div key={r.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-900">{r.itemName} ({r.quantity} {r.unit})</p>
                      <p className="text-slate-500">{formatDateTime(r.requestedAt)}</p>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                ))
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </PortalLayout>
  );
};
