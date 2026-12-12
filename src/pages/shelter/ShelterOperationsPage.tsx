import React, { useState } from 'react';
import { Plus, UserPlus } from 'lucide-react';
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
  SeverityBadge,
  StatusBadge,
} from '@/components/common/UI';
import { NgoServiceCategory, RehabResident, ShelterSubtype } from '@/types';
import { formatDateTime, generateId } from '@/utils/formatters';

export const ShelterOperationsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const {
    rehabCenters,
    ngos,
    govtComplexes,
    updateRehabCenter,
    addOrUpdateResident,
    addNgoVolunteer,
    addNgoDistribution,
    updateNgoAssistanceRequest,
    updateGovtComplex,
  } = useAegisStore();
  const { toast } = useToast();

  const subtype: ShelterSubtype = currentUser?.shelterSubtype || 'rehab';
  const rehab = rehabCenters[0];
  const ngo = ngos[0];
  const govt = govtComplexes[0];

  // Rehab resident modal
  const [resModal, setResModal] = useState(false);
  const [resName, setResName] = useState('');
  const [resAge, setResAge] = useState(35);
  const [resGender, setResGender] = useState<'Male' | 'Female' | 'Other'>('Female');
  const [resRoom, setResRoom] = useState('B-108');
  const [resMedical, setResMedical] = useState('Routine check');

  // NGO volunteer & distribution
  const [volModal, setVolModal] = useState(false);
  const [volName, setVolName] = useState('');
  const [volRole, setVolRole] = useState('Field Distribution');
  const [volPhone, setVolPhone] = useState('9850101999');
  const [volArea, setVolArea] = useState('Sinhagad Road');

  const [distArea, setDistArea] = useState('Anand Nagar, Sinhagad Road');
  const [distItems, setDistItems] = useState('200 Meal Kits & 400L Water');
  const [distCount, setDistCount] = useState(200);
  const [distCat, setDistCat] = useState<NgoServiceCategory>('Food distribution');

  const handleAddResident = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: RehabResident = {
      id: generateId('RES'),
      name: resName,
      age: Number(resAge),
      gender: resGender,
      originIncidentId: 'inc-1',
      roomNumber: resRoom,
      medicalNeeds: resMedical,
      status: 'Admitted',
      admittedAt: new Date().toISOString(),
    };
    addOrUpdateResident(rehab.id, entry);
    setResModal(false);
    setResName('');
    toast({ title: 'Resident Admitted', description: `${entry.name} assigned to Room ${entry.roomNumber}.`, variant: 'success' });
  };

  const handleAddVolunteer = (e: React.FormEvent) => {
    e.preventDefault();
    addNgoVolunteer(ngo.id, {
      id: generateId('VOL'),
      name: volName,
      role: volRole,
      phone: volPhone,
      skills: ['Emergency Relief', 'First Aid'],
      status: 'Active',
      assignedArea: volArea,
    });
    setVolModal(false);
    setVolName('');
    toast({ title: 'Volunteer Added', description: `${volName} added to NGO roster.`, variant: 'success' });
  };

  const handleLogDistribution = (e: React.FormEvent) => {
    e.preventDefault();
    addNgoDistribution(ngo.id, {
      id: generateId('DIST'),
      date: new Date().toISOString(),
      area: distArea,
      serviceCategory: distCat,
      itemsDistributed: distItems,
      beneficiariesCount: Number(distCount),
      leadVolunteer: ngo.volunteers[0]?.name || 'Rohan Patwardhan',
    });
    toast({ title: 'Relief Distribution Logged', variant: 'success' });
  };

  return (
    <PortalLayout>
      <PageHeader
        title={
          subtype === 'ngo'
            ? 'NGO Volunteers, Relief Distribution & Aid Requests'
            : subtype === 'govt'
            ? 'Government Complex Occupancy & Relief Coordination'
            : 'Rehabilitation Resident & Capacity Management'
        }
        subtitle="Operational updates sync directly with Citizen, SDRF & System Admin capacity views"
      />

      {subtype === 'rehab' && (
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Live Shelter Occupancy Controls"
              subtitle={`Total Capacity: ${rehab.totalCapacity} • Available: ${rehab.totalCapacity - rehab.occupiedCapacity}`}
            />
            <CardBody className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    updateRehabCenter({
                      ...rehab,
                      occupiedCapacity: Math.max(0, rehab.occupiedCapacity - 5),
                      updatedAt: new Date().toISOString(),
                    })
                  }
                >
                  -5 Occupied
                </Button>
                <span className="text-lg font-bold text-slate-900 px-2">
                  {rehab.occupiedCapacity} / {rehab.totalCapacity}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    updateRehabCenter({
                      ...rehab,
                      occupiedCapacity: Math.min(rehab.totalCapacity, rehab.occupiedCapacity + 5),
                      updatedAt: new Date().toISOString(),
                    })
                  }
                >
                  +5 Occupied
                </Button>
              </div>
              <Button onClick={() => setResModal(true)}>
                <UserPlus className="h-4 w-4" /> Admit New Resident
              </Button>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Resident Admission & Discharge Tracker" />
            <CardBody className="divide-y divide-slate-100">
              {rehab.residents.map((r) => (
                <div key={r.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-slate-900 text-sm">
                      {r.name} <span className="text-slate-500 font-normal">({r.age}y, {r.gender})</span>
                    </p>
                    <p className="text-slate-600 mt-0.5">
                      Room: <strong>{r.roomNumber}</strong> • Medical: {r.medicalNeeds}
                    </p>
                    <p className="text-[11px] text-slate-400">Admitted {formatDateTime(r.admittedAt)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={r.status} />
                    {r.status !== 'Discharged' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          addOrUpdateResident(rehab.id, {
                            ...r,
                            status: 'Discharged',
                            dischargedAt: new Date().toISOString(),
                          });
                          updateRehabCenter({
                            ...rehab,
                            occupiedCapacity: Math.max(0, rehab.occupiedCapacity - 1),
                          });
                          toast({ title: 'Resident Discharged', variant: 'info' });
                        }}
                      >
                        Discharge
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      )}

      {subtype === 'ngo' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-6">
            <Card>
              <CardHeader
                title="Volunteer Roster"
                action={
                  <Button size="sm" onClick={() => setVolModal(true)}>
                    <Plus className="h-3.5 w-3.5" /> Add Volunteer
                  </Button>
                }
              />
              <CardBody className="divide-y divide-slate-100 text-xs">
                {ngo.volunteers.map((v) => (
                  <div key={v.id} className="py-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-slate-900">{v.name}</p>
                      <p className="text-slate-500">{v.role} • {v.assignedArea} • {v.phone}</p>
                    </div>
                    <StatusBadge status={v.status} />
                  </div>
                ))}
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Incoming Assistance Requests" />
              <CardBody className="space-y-3 text-xs">
                {ngo.assistanceRequests.map((req) => (
                  <div key={req.id} className="rounded-xl border border-slate-200 p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge tone="blue">{req.requestedService}</Badge>
                      <SeverityBadge severity={req.urgency} />
                    </div>
                    <p className="font-semibold text-slate-900">{req.fromLocation} • {req.peopleAffected} people</p>
                    <p className="text-slate-600">{req.notes}</p>
                    <div className="flex items-center justify-between pt-1">
                      <StatusBadge status={req.status} />
                      <div className="flex gap-1.5">
                        {req.status === 'Pending' && (
                          <Button size="sm" onClick={() => updateNgoAssistanceRequest(ngo.id, req.id, 'Accepted')}>
                            Accept
                          </Button>
                        )}
                        {req.status !== 'Completed' && (
                          <Button size="sm" variant="success" onClick={() => updateNgoAssistanceRequest(ngo.id, req.id, 'Completed')}>
                            Mark Completed
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </CardBody>
            </Card>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <Card>
              <CardHeader title="Log Relief Distribution" />
              <CardBody>
                <form onSubmit={handleLogDistribution} className="space-y-3">
                  <Select label="Service Category" value={distCat} onChange={(e) => setDistCat(e.target.value as NgoServiceCategory)}>
                    {ngo.services.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </Select>
                  <Input label="Distribution Area" required value={distArea} onChange={(e) => setDistArea(e.target.value)} />
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Items Distributed" required value={distItems} onChange={(e) => setDistItems(e.target.value)} />
                    <Input label="Beneficiaries" type="number" required value={distCount} onChange={(e) => setDistCount(Number(e.target.value))} />
                  </div>
                  <Button type="submit" className="w-full">Record Distribution</Button>
                </form>
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Distribution Activity History" />
              <CardBody className="divide-y divide-slate-100 text-xs">
                {ngo.distributions.map((d) => (
                  <div key={d.id} className="py-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{d.area}</span>
                      <Badge tone="green">{d.beneficiariesCount} served</Badge>
                    </div>
                    <p className="text-slate-600 mt-0.5">{d.itemsDistributed}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Lead: {d.leadVolunteer} • {formatDateTime(d.date)}</p>
                  </div>
                ))}
              </CardBody>
            </Card>
          </div>
        </div>
      )}

      {subtype === 'govt' && (
        <Card>
          <CardHeader title="Government Complex Hall & Occupancy Coordination" />
          <CardBody className="space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              <Button
                variant="outline"
                onClick={() =>
                  updateGovtComplex({
                    ...govt,
                    occupiedCapacity: Math.max(0, govt.occupiedCapacity - 25),
                    updatedAt: new Date().toISOString(),
                  })
                }
              >
                -25 Evacuees
              </Button>
              <div className="text-center">
                <p className="text-2xl font-bold text-slate-900">
                  {govt.occupiedCapacity} / {govt.totalCapacity}
                </p>
                <p className="text-xs text-slate-500">Current Occupancy</p>
              </div>
              <Button
                variant="outline"
                onClick={() =>
                  updateGovtComplex({
                    ...govt,
                    occupiedCapacity: Math.min(govt.totalCapacity, govt.occupiedCapacity + 25),
                    updatedAt: new Date().toISOString(),
                  })
                }
              >
                +25 Evacuees
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      <Modal open={resModal} onClose={() => setResModal(false)} title="Admit Evacuee / Resident">
        <form onSubmit={handleAddResident} className="space-y-3">
          <Input label="Resident Full Name" required value={resName} onChange={(e) => setResName(e.target.value)} />
          <div className="grid grid-cols-3 gap-3">
            <Input label="Age" type="number" required value={resAge} onChange={(e) => setResAge(Number(e.target.value))} />
            <Select label="Gender" value={resGender} onChange={(e) => setResGender(e.target.value as 'Male' | 'Female' | 'Other')}>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </Select>
            <Input label="Room Number" required value={resRoom} onChange={(e) => setResRoom(e.target.value)} />
          </div>
          <Input label="Medical / Dietary Needs" value={resMedical} onChange={(e) => setResMedical(e.target.value)} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setResModal(false)}>Cancel</Button>
            <Button type="submit">Confirm Admission</Button>
          </div>
        </form>
      </Modal>

      <Modal open={volModal} onClose={() => setVolModal(false)} title="Register NGO Volunteer">
        <form onSubmit={handleAddVolunteer} className="space-y-3">
          <Input label="Volunteer Name" required value={volName} onChange={(e) => setVolName(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Role" required value={volRole} onChange={(e) => setVolRole(e.target.value)} />
            <Input label="Phone" required value={volPhone} onChange={(e) => setVolPhone(e.target.value)} />
          </div>
          <Input label="Assigned Area" required value={volArea} onChange={(e) => setVolArea(e.target.value)} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setVolModal(false)}>Cancel</Button>
            <Button type="submit">Add Volunteer</Button>
          </div>
        </form>
      </Modal>
    </PortalLayout>
  );
};
