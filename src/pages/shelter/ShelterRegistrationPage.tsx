import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Save } from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { ngoRegistrationSchema } from '@/utils/validators';
import { z } from 'zod';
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
import { MultiStepStepper } from '@/components/forms/MultiStepStepper';
import { FileUploadField } from '@/components/common/FileUploadField';
import { EvidenceFile, NgoServiceCategory, ShelterSubtype } from '@/types';
import { generateId } from '@/utils/formatters';

type NgoValues = z.infer<typeof ngoRegistrationSchema>;

const NGO_STEPS = [
  '1. Organization Details',
  '2. Registered Office',
  '3. Authorized Rep',
  '4. Services & Coverage',
  '5. Supporting Docs',
];

const ALL_NGO_SERVICES: NgoServiceCategory[] = [
  'Shelter and relief camp management',
  'Food distribution',
  'Drinking water supply',
  'Medical assistance',
  'Rescue and evacuation support',
  'Clothing and essential supplies',
  'Sanitation and hygiene',
  'Child and women assistance',
  'Animal rescue',
  'Transportation and logistics',
];

export const ShelterRegistrationPage: React.FC<{ isProfileMode?: boolean }> = ({
  isProfileMode = false,
}) => {
  const { currentUser, switchShelterSubtype } = useAuth();
  const { rehabCenters, ngos, govtComplexes, updateRehabCenter, updateNgo, updateGovtComplex } =
    useAegisStore();
  const { toast } = useToast();

  const subtype: ShelterSubtype = currentUser?.shelterSubtype || 'rehab';

  // Rehab state
  const rehab = rehabCenters[0];
  const [rehabForm, setRehabForm] = useState(rehab);
  const [rehabDocs, setRehabDocs] = useState<EvidenceFile[]>([]);

  // Govt state
  const govt = govtComplexes[0];
  const [govtForm, setGovtForm] = useState(govt);
  const [govtDocs, setGovtDocs] = useState<EvidenceFile[]>([]);

  // NGO 5-step state
  const ngo = ngos[0];
  const [ngoStep, setNgoStep] = useState(0);
  const [ngoServices, setNgoServices] = useState<NgoServiceCategory[]>(ngo.services);
  const [statesText, setStatesText] = useState(ngo.coverage.states.join(', '));
  const [districtsText, setDistrictsText] = useState(ngo.coverage.districts.join(', '));
  const [citiesText, setCitiesText] = useState(ngo.coverage.cities.join(', '));
  const [ngoLogo, setNgoLogo] = useState<EvidenceFile[]>([]);
  const [ngoDocs, setNgoDocs] = useState(ngo.documents);
  const [ngoUploadFiles, setNgoUploadFiles] = useState<EvidenceFile[]>([]);

  const {
    register,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<NgoValues>({
    resolver: zodResolver(ngoRegistrationSchema),
    defaultValues: {
      name: ngo.name,
      registrationType: ngo.registrationType,
      registrationNumber: ngo.registrationNumber,
      panNumber: ngo.panNumber,
      darpanUniqueId: ngo.darpanUniqueId,
      yearEstablished: ngo.yearEstablished,
      website: ngo.website,
      state: ngo.address.state,
      district: ngo.address.district,
      city: ngo.address.city,
      pinCode: ngo.address.pinCode,
      completeAddress: ngo.address.completeAddress,
      officialEmail: ngo.officialEmail,
      officialContact: ngo.officialContact,
      repName: ngo.authorizedRepresentative.fullName,
      repDesignation: ngo.authorizedRepresentative.designation,
      repMobile: ngo.authorizedRepresentative.mobile,
      repEmail: ngo.authorizedRepresentative.email,
      repIdProofNumber: ngo.authorizedRepresentative.idProofNumber,
    },
  });

  const handleSaveRehab = (e: React.FormEvent) => {
    e.preventDefault();
    updateRehabCenter({
      ...rehabForm,
      documents: [
        ...rehabForm.documents,
        ...rehabDocs.map((f) => ({
          id: f.id,
          label: 'Supporting Document',
          fileName: f.name,
          status: 'Pending Review' as const,
          uploadedAt: f.uploadedAt,
        })),
      ],
      updatedAt: new Date().toISOString(),
    });
    toast({ title: 'Rehabilitation Center Saved', description: 'Registration & profile persisted.', variant: 'success' });
  };

  const handleSaveGovt = (e: React.FormEvent) => {
    e.preventDefault();
    updateGovtComplex({
      ...govtForm,
      documents: [
        ...govtForm.documents,
        ...govtDocs.map((f) => ({
          id: f.id,
          label: 'Official Complex Document',
          fileName: f.name,
          status: 'Pending Review' as const,
          uploadedAt: f.uploadedAt,
        })),
      ],
      updatedAt: new Date().toISOString(),
    });
    toast({ title: 'Government Complex Saved', description: 'Profile & preparedness details updated.', variant: 'success' });
  };

  const handleNgoNext = async () => {
    if (ngoStep <= 2) {
      const valid = await trigger();
      if (!valid) {
        toast({ title: 'Check NGO Form Fields', description: 'Fix validation errors before continuing.', variant: 'warning' });
        return;
      }
    }
    setNgoStep((s) => Math.min(NGO_STEPS.length - 1, s + 1));
  };

  const handleSaveNgo = (submitForReview: boolean) => {
    const v = getValues();
    updateNgo({
      ...ngo,
      name: v.name,
      registrationType: v.registrationType,
      registrationNumber: v.registrationNumber,
      panNumber: v.panNumber,
      darpanUniqueId: v.darpanUniqueId,
      yearEstablished: Number(v.yearEstablished),
      website: v.website || '',
      logoUrl: ngoLogo[0]?.previewUrl || ngo.logoUrl,
      address: {
        ...ngo.address,
        state: v.state,
        district: v.district,
        city: v.city,
        pinCode: v.pinCode,
        completeAddress: v.completeAddress,
      },
      officialEmail: v.officialEmail,
      officialContact: v.officialContact,
      authorizedRepresentative: {
        fullName: v.repName,
        designation: v.repDesignation,
        mobile: v.repMobile,
        email: v.repEmail,
        idProofNumber: v.repIdProofNumber,
      },
      services: ngoServices,
      coverage: {
        states: statesText.split(',').map((s) => s.trim()).filter(Boolean),
        districts: districtsText.split(',').map((s) => s.trim()).filter(Boolean),
        cities: citiesText.split(',').map((s) => s.trim()).filter(Boolean),
      },
      documents: ngoDocs,
      verificationStatus: submitForReview ? 'Pending' : ngo.verificationStatus,
      updatedAt: new Date().toISOString(),
    });
    toast({
      title: 'NGO Organization Profile Saved',
      description: 'Updated services, geographic coverage, and supporting documents.',
      variant: 'success',
    });
  };

  return (
    <PortalLayout>
      <PageHeader
        title={isProfileMode ? 'Shelter Organization Profile' : 'Shelter Organization Registration'}
        subtitle="Select organization subtype to view and update its tailored registration and verification documents"
        actions={
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
            {(
              [
                ['rehab', 'Rehabilitation Center'],
                ['ngo', 'NGO'],
                ['govt', 'Government Complex'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => switchShelterSubtype(id)}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors ${
                  subtype === id ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        }
      />

      {subtype === 'rehab' && (
        <form onSubmit={handleSaveRehab}>
          <Card>
            <CardHeader
              title="Rehabilitation Center Registration & Profile"
              action={<StatusBadge status={rehabForm.verificationStatus} />}
            />
            <CardBody className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Center Name"
                  required
                  value={rehabForm.name}
                  onChange={(e) => setRehabForm({ ...rehabForm, name: e.target.value })}
                />
                <Input
                  label="Registration Number"
                  required
                  value={rehabForm.registrationNumber}
                  onChange={(e) => setRehabForm({ ...rehabForm, registrationNumber: e.target.value })}
                />
              </div>
              <Input
                label="Complete Address"
                required
                value={rehabForm.address.fullAddress}
                onChange={(e) =>
                  setRehabForm({ ...rehabForm, address: { ...rehabForm.address, fullAddress: e.target.value } })
                }
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input
                  label="Administrator Name"
                  value={rehabForm.administrator.name}
                  onChange={(e) =>
                    setRehabForm({ ...rehabForm, administrator: { ...rehabForm.administrator, name: e.target.value } })
                  }
                />
                <Input
                  label="Admin Phone"
                  value={rehabForm.administrator.phone}
                  onChange={(e) =>
                    setRehabForm({ ...rehabForm, administrator: { ...rehabForm.administrator, phone: e.target.value } })
                  }
                />
                <Input
                  label="Official Email"
                  value={rehabForm.officialEmail}
                  onChange={(e) => setRehabForm({ ...rehabForm, officialEmail: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input
                  label="Total Bed Capacity"
                  type="number"
                  value={rehabForm.totalCapacity}
                  onChange={(e) => setRehabForm({ ...rehabForm, totalCapacity: Number(e.target.value) })}
                />
                <Input
                  label="Total Rooms"
                  type="number"
                  value={rehabForm.totalRooms}
                  onChange={(e) => setRehabForm({ ...rehabForm, totalRooms: Number(e.target.value) })}
                />
                <Input
                  label="Geographic Coverage (comma separated)"
                  value={rehabForm.geographicCoverage.join(', ')}
                  onChange={(e) =>
                    setRehabForm({
                      ...rehabForm,
                      geographicCoverage: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    })
                  }
                />
              </div>
              <Input
                label="Facilities Available (comma separated)"
                value={rehabForm.facilities.join(', ')}
                onChange={(e) =>
                  setRehabForm({
                    ...rehabForm,
                    facilities: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                  })
                }
              />
              <FileUploadField label="Supporting Documents" files={rehabDocs} onChange={setRehabDocs} />
              <div className="flex justify-end">
                <Button type="submit">
                  <Save className="h-4 w-4" /> Save Rehabilitation Center
                </Button>
              </div>
            </CardBody>
          </Card>
        </form>
      )}

      {subtype === 'ngo' && (
        <div className="space-y-4">
          <MultiStepStepper steps={NGO_STEPS} currentStep={ngoStep} onSelectStep={setNgoStep} />
          <Card>
            <CardHeader title={NGO_STEPS[ngoStep]} action={<StatusBadge status={ngo.verificationStatus} />} />
            <CardBody className="space-y-4">
              {ngoStep === 0 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input label="NGO Name" required error={errors.name?.message} {...register('name')} />
                    <Select label="NGO Registration Type" {...register('registrationType')}>
                      <option value="Trust">Trust</option>
                      <option value="Society">Society</option>
                      <option value="Section 8 Company">Section 8 Company</option>
                    </Select>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Input label="Registration Number" required error={errors.registrationNumber?.message} {...register('registrationNumber')} />
                    <Input label="Organization PAN Number" required error={errors.panNumber?.message} {...register('panNumber')} />
                    <Input label="NGO Darpan Unique ID" required error={errors.darpanUniqueId?.message} {...register('darpanUniqueId')} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input label="Year of Establishment" type="number" error={errors.yearEstablished?.message} {...register('yearEstablished')} />
                    <Input label="Official Website" {...register('website')} />
                  </div>
                  <FileUploadField label="Organization Logo" files={ngoLogo} onChange={setNgoLogo} accept="image/*" />
                </div>
              )}

              {ngoStep === 1 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <Input label="State" required error={errors.state?.message} {...register('state')} />
                    <Input label="District" required error={errors.district?.message} {...register('district')} />
                    <Input label="City" required error={errors.city?.message} {...register('city')} />
                    <Input label="PIN Code" required error={errors.pinCode?.message} {...register('pinCode')} />
                  </div>
                  <Textarea label="Complete Registered Address" rows={2} required error={errors.completeAddress?.message} {...register('completeAddress')} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input label="Official Email" type="email" required error={errors.officialEmail?.message} {...register('officialEmail')} />
                    <Input label="Official Contact Number" required error={errors.officialContact?.message} {...register('officialContact')} />
                  </div>
                </div>
              )}

              {ngoStep === 2 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input label="Authorized Rep Full Name" required error={errors.repName?.message} {...register('repName')} />
                  <Input label="Designation" required error={errors.repDesignation?.message} {...register('repDesignation')} />
                  <Input label="Mobile Number" required error={errors.repMobile?.message} {...register('repMobile')} />
                  <Input label="Email Address" type="email" required error={errors.repEmail?.message} {...register('repEmail')} />
                  <Input label="Identity Proof Reference" required error={errors.repIdProofNumber?.message} {...register('repIdProofNumber')} />
                </div>
              )}

              {ngoStep === 3 && (
                <div className="space-y-4">
                  <p className="text-xs font-semibold text-slate-700">NGO Services (Click to toggle — reflected in Profile & Admin):</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {ALL_NGO_SERVICES.map((srv) => {
                      const active = ngoServices.includes(srv);
                      return (
                        <button
                          key={srv}
                          type="button"
                          onClick={() =>
                            setNgoServices(active ? ngoServices.filter((s) => s !== srv) : [...ngoServices, srv])
                          }
                          className={`rounded-xl border px-3 py-2.5 text-xs font-medium text-left ${
                            active ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          {srv}
                        </button>
                      );
                    })}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    <Input label="States Served" value={statesText} onChange={(e) => setStatesText(e.target.value)} />
                    <Input label="Districts Served" value={districtsText} onChange={(e) => setDistrictsText(e.target.value)} />
                    <Input label="Cities Served" value={citiesText} onChange={(e) => setCitiesText(e.target.value)} />
                  </div>
                </div>
              )}

              {ngoStep === 4 && (
                <div className="space-y-4">
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                    {ngoDocs.map((d) => (
                      <div key={d.id} className="p-3 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-semibold text-slate-900">{d.label}</p>
                          <p className="font-mono text-[11px] text-slate-500">{d.fileName}</p>
                        </div>
                        <Badge tone={d.status === 'Verified' ? 'green' : 'amber'}>{d.status}</Badge>
                      </div>
                    ))}
                  </div>
                  <FileUploadField
                    label="Upload Additional NGO Compliance Documents"
                    files={ngoUploadFiles}
                    onChange={(files) => {
                      setNgoUploadFiles(files);
                      if (files.length > 0) {
                        const latest = files[files.length - 1];
                        setNgoDocs((prev) => [
                          ...prev,
                          { id: generateId('NDOC'), label: 'Uploaded Supporting Doc', fileName: latest.name, status: 'Pending Review', uploadedAt: latest.uploadedAt },
                        ]);
                      }
                    }}
                  />
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                <Button variant="outline" disabled={ngoStep === 0} onClick={() => setNgoStep((s) => s - 1)}>
                  Previous
                </Button>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => handleSaveNgo(false)}>
                    <Save className="h-4 w-4" /> Save
                  </Button>
                  {ngoStep < NGO_STEPS.length - 1 ? (
                    <Button onClick={handleNgoNext}>Next Step</Button>
                  ) : (
                    <Button variant="success" onClick={() => handleSaveNgo(true)}>
                      <CheckCircle2 className="h-4 w-4" /> Save & Submit Verification
                    </Button>
                  )}
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      )}

      {subtype === 'govt' && (
        <form onSubmit={handleSaveGovt}>
          <Card>
            <CardHeader
              title="Government Complex Registration & Profile"
              action={<StatusBadge status={govtForm.verificationStatus} />}
            />
            <CardBody className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input
                  label="Government Complex Name"
                  required
                  value={govtForm.name}
                  onChange={(e) => setGovtForm({ ...govtForm, name: e.target.value })}
                />
                <Input
                  label="Department / Authority Name"
                  required
                  value={govtForm.departmentName}
                  onChange={(e) => setGovtForm({ ...govtForm, departmentName: e.target.value })}
                />
                <Input
                  label="Official Identification Number"
                  required
                  value={govtForm.officialIdNumber}
                  onChange={(e) => setGovtForm({ ...govtForm, officialIdNumber: e.target.value })}
                />
              </div>
              <Input
                label="Complex Address"
                required
                value={govtForm.address.fullAddress}
                onChange={(e) =>
                  setGovtForm({ ...govtForm, address: { ...govtForm.address, fullAddress: e.target.value } })
                }
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input
                  label="Authorized Officer"
                  value={govtForm.authorizedOfficer.name}
                  onChange={(e) =>
                    setGovtForm({ ...govtForm, authorizedOfficer: { ...govtForm.authorizedOfficer, name: e.target.value } })
                  }
                />
                <Input
                  label="Officer Rank"
                  value={govtForm.authorizedOfficer.rank}
                  onChange={(e) =>
                    setGovtForm({ ...govtForm, authorizedOfficer: { ...govtForm.authorizedOfficer, rank: e.target.value } })
                  }
                />
                <Input
                  label="Contact Number"
                  value={govtForm.contactNumber}
                  onChange={(e) => setGovtForm({ ...govtForm, contactNumber: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input
                  label="Total Shelter Capacity"
                  type="number"
                  value={govtForm.totalCapacity}
                  onChange={(e) => setGovtForm({ ...govtForm, totalCapacity: Number(e.target.value) })}
                />
                <Input
                  label="Available Halls"
                  type="number"
                  value={govtForm.availableHalls}
                  onChange={(e) => setGovtForm({ ...govtForm, availableHalls: Number(e.target.value) })}
                />
                <Select
                  label="Power Backup Status"
                  value={govtForm.powerBackupStatus}
                  onChange={(e) =>
                    setGovtForm({
                      ...govtForm,
                      powerBackupStatus: e.target.value as typeof govtForm.powerBackupStatus,
                    })
                  }
                >
                  <option value="Active - DG 250kVA">Active - DG 250kVA</option>
                  <option value="Standby">Standby</option>
                  <option value="Grid Only">Grid Only</option>
                </Select>
              </div>
              <Textarea
                label="Disaster Preparedness Information"
                rows={2}
                value={govtForm.disasterPreparednessInfo}
                onChange={(e) => setGovtForm({ ...govtForm, disasterPreparednessInfo: e.target.value })}
              />
              <FileUploadField label="Supporting Official Documents" files={govtDocs} onChange={setGovtDocs} />
              <div className="flex justify-end">
                <Button type="submit">
                  <Save className="h-4 w-4" /> Save Government Complex
                </Button>
              </div>
            </CardBody>
          </Card>
        </form>
      )}
    </PortalLayout>
  );
};
