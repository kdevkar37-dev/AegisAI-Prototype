import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Plus, Save } from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { hospitalRegistrationSchema } from '@/utils/validators';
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
} from '@/components/common/UI';
import { MultiStepStepper } from '@/components/forms/MultiStepStepper';
import { FileUploadField } from '@/components/common/FileUploadField';
import { EvidenceFile, HospitalCategory, HospitalRecord, HospitalType } from '@/types';
import { generateId } from '@/utils/formatters';

type HospitalBasicValues = z.infer<typeof hospitalRegistrationSchema>;

const STEPS = [
  '1. Basic Info',
  '2. Infrastructure',
  '3. Specialties',
  '4. Additional Services',
  '5. Disaster Preparedness',
  '6. Document Upload',
];

const SPECIALTY_OPTIONS = [
  'Cardiology',
  'Neurology',
  'Neurosurgery',
  'Orthopedics',
  'Pulmonology',
  'General medicine',
  'Emergency medicine',
  'Pediatrics',
  'Gynecology',
  'Other specialties',
];

const ADDITIONAL_SERVICE_OPTIONS = [
  'Ambulance services',
  'Emergency medical assistance',
  'Trauma care',
  'Blood bank services',
  'Diagnostic facilities',
  'Pharmacy',
  'Intensive care',
  'Other services',
];

const READINESS_CATEGORIES = [
  'Flood',
  'Earthquake',
  'Fire',
  'Cyclone',
  'Landslide',
  'Industrial accident',
] as const;

export const HospitalRegistrationPage: React.FC<{ isProfileMode?: boolean }> = ({
  isProfileMode = false,
}) => {
  const { currentUser } = useAuth();
  const { hospitals, upsertHospital } = useAegisStore();
  const { toast } = useToast();

  const existing =
    hospitals.find((h) => h.id === currentUser?.organizationId) || hospitals[0];

  const [step, setStep] = useState(0);
  const [infra, setInfra] = useState(existing.infrastructure);
  const [specialties, setSpecialties] = useState<string[]>(existing.specialties);
  const [customSpecialty, setCustomSpecialty] = useState('');
  const [additionalServices, setAdditionalServices] = useState<string[]>(existing.additionalServices);
  const [customService, setCustomService] = useState('');
  const [prep, setPrep] = useState(existing.disasterPreparedness);
  const [documents, setDocuments] = useState(existing.documents);
  const [logoPreview, setLogoPreview] = useState<EvidenceFile[]>([]);
  const [extraDocFiles, setExtraDocFiles] = useState<EvidenceFile[]>([]);

  const {
    register,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<HospitalBasicValues>({
    resolver: zodResolver(hospitalRegistrationSchema),
    defaultValues: {
      name: existing.name,
      registrationNumber: existing.registrationNumber,
      nmcCertificateNumber: existing.nmcCertificateNumber,
      type: existing.type,
      category: existing.category,
      yearEstablished: existing.yearEstablished,
      website: existing.website,
      officialEmail: existing.officialEmail,
      contactNumber: existing.contactNumber,
      fullAddress: existing.address.fullAddress,
      street: existing.address.street,
      landmark: existing.address.landmark,
      taluka: existing.address.taluka,
      city: existing.address.city,
      district: existing.address.district,
      state: existing.address.state,
      pinCode: existing.address.pinCode,
      latitude: existing.address.latitude,
      longitude: existing.address.longitude,
      adminName: existing.administrator.name,
      adminPhone: existing.administrator.phone,
      adminEmail: existing.administrator.email,
      headDoctorName: existing.administrator.headDoctorName,
      headDoctorLicense: existing.administrator.headDoctorLicense,
    },
  });

  const toggleItem = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, item: string) => {
    setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const handleNext = async () => {
    if (step === 0) {
      const valid = await trigger();
      if (!valid) {
        toast({ title: 'Validation Required', description: 'Please complete highlighted hospital basic fields.', variant: 'warning' });
        return;
      }
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handleSaveHospital = (submitForVerification: boolean) => {
    const v = getValues();
    const updated: HospitalRecord = {
      ...existing,
      name: v.name,
      registrationNumber: v.registrationNumber,
      nmcCertificateNumber: v.nmcCertificateNumber,
      type: v.type as HospitalType,
      category: v.category as HospitalCategory,
      yearEstablished: Number(v.yearEstablished),
      website: v.website || '',
      officialEmail: v.officialEmail,
      contactNumber: v.contactNumber,
      logoUrl: logoPreview[0]?.previewUrl || existing.logoUrl,
      address: {
        fullAddress: v.fullAddress,
        street: v.street,
        landmark: v.landmark || '',
        taluka: v.taluka,
        city: v.city,
        district: v.district,
        state: v.state,
        pinCode: v.pinCode,
        latitude: Number(v.latitude),
        longitude: Number(v.longitude),
      },
      administrator: {
        name: v.adminName,
        designation: existing.administrator.designation || 'Hospital Administrator',
        phone: v.adminPhone,
        email: v.adminEmail,
        headDoctorName: v.headDoctorName,
        headDoctorLicense: v.headDoctorLicense,
      },
      infrastructure: {
        ...infra,
        totalBeds:
          Number(infra.generalBedsTotal) +
          Number(infra.icuBedsTotal) +
          Number(infra.oxygenBedsTotal) +
          Number(infra.emergencyBedsTotal),
      },
      specialties,
      additionalServices,
      disasterPreparedness: prep,
      documents: [
        ...documents,
        ...extraDocFiles.map((f) => ({
          id: f.id,
          label: 'Uploaded Supporting Document',
          fileName: f.name,
          status: 'Pending Review' as const,
          uploadedAt: f.uploadedAt,
        })),
      ],
      verificationStatus: submitForVerification ? 'Pending' : existing.verificationStatus,
      updatedAt: new Date().toISOString(),
    };
    upsertHospital(updated);
    toast({
      title: isProfileMode ? 'Hospital Profile Updated' : 'Hospital Registration Submitted',
      description: submitForVerification
        ? 'Submitted to System Admin Organization Verification queue.'
        : 'All 6 hospital configuration sections saved.',
      variant: 'success',
    });
  };

  return (
    <PortalLayout>
      <PageHeader
        title={isProfileMode ? 'Hospital Profile & Configuration' : 'Hospital Registration & Verification'}
        subtitle="Comprehensive 6-section facility registration, bed capacities, clinical specialties, disaster readiness & regulatory documents"
        badge={<StatusBadge status={existing.verificationStatus} />}
      />

      <MultiStepStepper steps={STEPS} currentStep={step} onSelectStep={setStep} />

      <Card>
        <CardHeader title={STEPS[step]} subtitle="All changes persist locally across portals" />
        <CardBody className="space-y-5">
          {step === 0 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input label="Hospital Name" required error={errors.name?.message} {...register('name')} />
                <Input label="Registration Number" required error={errors.registrationNumber?.message} {...register('registrationNumber')} />
                <Input label="NMC / Regulatory Cert No." required error={errors.nmcCertificateNumber?.message} {...register('nmcCertificateNumber')} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Select label="Hospital Type" {...register('type')}>
                  <option value="Medical College">Medical College</option>
                  <option value="General Hospital">General Hospital</option>
                  <option value="Multi-specialty Hospital">Multi-specialty Hospital</option>
                  <option value="Super-specialty Hospital">Super-specialty Hospital</option>
                </Select>
                <Select label="Hospital Category" {...register('category')}>
                  <option value="Government">Government</option>
                  <option value="Private">Private</option>
                  <option value="NGO">NGO</option>
                  <option value="Military">Military</option>
                  <option value="Semi-Government">Semi-Government</option>
                </Select>
                <Input label="Year of Establishment" type="number" error={errors.yearEstablished?.message} {...register('yearEstablished')} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input label="Official Website" {...register('website')} />
                <Input label="Official Email" type="email" required error={errors.officialEmail?.message} {...register('officialEmail')} />
                <Input label="Contact Number" required error={errors.contactNumber?.message} {...register('contactNumber')} />
              </div>
              <Input label="Complete Hospital Address" required error={errors.fullAddress?.message} {...register('fullAddress')} />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Input label="Street" required error={errors.street?.message} {...register('street')} />
                <Input label="Landmark" {...register('landmark')} />
                <Input label="Taluka" required error={errors.taluka?.message} {...register('taluka')} />
                <Input label="PIN Code" required error={errors.pinCode?.message} {...register('pinCode')} />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <Input label="City" required error={errors.city?.message} {...register('city')} />
                <Input label="District" required error={errors.district?.message} {...register('district')} />
                <Input label="State" required error={errors.state?.message} {...register('state')} />
                <Input label="Latitude" type="number" step="0.0001" {...register('latitude')} />
                <Input label="Longitude" type="number" step="0.0001" {...register('longitude')} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                <Input label="Administrator Name" required error={errors.adminName?.message} {...register('adminName')} />
                <Input label="Admin Contact Phone" required error={errors.adminPhone?.message} {...register('adminPhone')} />
                <Input label="Admin Email" type="email" required error={errors.adminEmail?.message} {...register('adminEmail')} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input label="Head Doctor Name" required error={errors.headDoctorName?.message} {...register('headDoctorName')} />
                <Input label="Head Doctor Certificate / MMC ID" required error={errors.headDoctorLicense?.message} {...register('headDoctorLicense')} />
              </div>
              <FileUploadField label="Hospital Logo Upload" files={logoPreview} onChange={setLogoPreview} accept="image/*" />
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <p className="text-xs text-slate-600">
                Specify both <strong>Total Capacity</strong> and <strong>Current Availability</strong> separately for each ward type.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {(
                  [
                    ['General Beds', 'generalBedsTotal', 'generalBedsAvailable'],
                    ['ICU Beds', 'icuBedsTotal', 'icuBedsAvailable'],
                    ['Oxygen-Supported Beds', 'oxygenBedsTotal', 'oxygenBedsAvailable'],
                    ['Emergency Beds', 'emergencyBedsTotal', 'emergencyBedsAvailable'],
                  ] as const
                ).map(([label, totKey, availKey]) => (
                  <div key={label} className="rounded-xl border border-slate-200 p-3.5 space-y-2.5 bg-slate-50/70">
                    <p className="text-xs font-bold text-slate-900">{label}</p>
                    <Input
                      label="Total Capacity"
                      type="number"
                      value={infra[totKey]}
                      onChange={(e) => setInfra({ ...infra, [totKey]: Number(e.target.value) })}
                    />
                    <Input
                      label="Current Available"
                      type="number"
                      value={infra[availKey]}
                      onChange={(e) => setInfra({ ...infra, [availKey]: Number(e.target.value) })}
                    />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <Input
                  label="Total Ambulances"
                  type="number"
                  value={infra.ambulancesTotal}
                  onChange={(e) => setInfra({ ...infra, ambulancesTotal: Number(e.target.value) })}
                />
                <Input
                  label="Available Ambulances"
                  type="number"
                  value={infra.ambulancesAvailable}
                  onChange={(e) => setInfra({ ...infra, ambulancesAvailable: Number(e.target.value) })}
                />
                <Input
                  label="Oxygen Supply Level (%)"
                  type="number"
                  value={infra.oxygenSupplyPercent}
                  onChange={(e) => setInfra({ ...infra, oxygenSupplyPercent: Number(e.target.value) })}
                />
              </div>
              <div className="flex flex-wrap gap-4 pt-2 text-xs">
                <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={infra.bloodBankAvailable}
                    onChange={(e) => setInfra({ ...infra, bloodBankAvailable: e.target.checked })}
                  />
                  Blood Bank Available
                </label>
                <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={infra.generatorAvailable}
                    onChange={(e) => setInfra({ ...infra, generatorAvailable: e.target.checked })}
                  />
                  Backup Generator Available
                </label>
                <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={infra.oxygenSupplyAvailable}
                    onChange={(e) => setInfra({ ...infra, oxygenSupplyAvailable: e.target.checked })}
                  />
                  Central Oxygen Supply Available
                </label>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <p className="text-xs text-slate-600">Select clinical specialties available at your hospital:</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                {SPECIALTY_OPTIONS.map((spec) => {
                  const selected = specialties.includes(spec);
                  return (
                    <button
                      key={spec}
                      type="button"
                      onClick={() => toggleItem(specialties, setSpecialties, spec)}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-medium text-left transition-colors ${
                        selected ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {spec}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 max-w-md pt-2">
                <Input
                  placeholder="Add custom specialty (e.g., Burn Unit)"
                  value={customSpecialty}
                  onChange={(e) => setCustomSpecialty(e.target.value)}
                />
                <Button
                  variant="outline"
                  onClick={() => {
                    if (customSpecialty.trim()) {
                      setSpecialties([...specialties, customSpecialty.trim()]);
                      setCustomSpecialty('');
                    }
                  }}
                >
                  <Plus className="h-4 w-4" /> Add
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <p className="text-xs text-slate-600">Select additional medical & support services:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
                {ADDITIONAL_SERVICE_OPTIONS.map((srv) => {
                  const selected = additionalServices.includes(srv);
                  return (
                    <button
                      key={srv}
                      type="button"
                      onClick={() => toggleItem(additionalServices, setAdditionalServices, srv)}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-medium text-left transition-colors ${
                        selected ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {srv}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 max-w-md pt-2">
                <Input
                  placeholder="Add custom service/facility"
                  value={customService}
                  onChange={(e) => setCustomService(e.target.value)}
                />
                <Button
                  variant="outline"
                  onClick={() => {
                    if (customService.trim()) {
                      setAdditionalServices([...additionalServices, customService.trim()]);
                      setCustomService('');
                    }
                  }}
                >
                  <Plus className="h-4 w-4" /> Add
                </Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {(
                  [
                    ['hasResponseTeam', 'Dedicated Disaster Response Team'],
                    ['hasPreparednessPlan', 'Written Disaster Preparedness Plan'],
                    ['fireSafetyCertificate', 'Valid Fire Safety Certificate'],
                    ['emergencyEntryExit', 'Separate Emergency Entry & Exit Gates'],
                    ['emergencyWaterSupply', '72-Hour Emergency Water Supply'],
                    ['backupPowerSupply', 'Redundant Backup Power Supply'],
                    ['decontaminationFacility', 'Hazmat / Chemical Decontamination Bay'],
                    ['emergencyCommunication', 'VHF / Redundant Emergency Communication'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="flex items-center justify-between rounded-xl border border-slate-200 p-3 cursor-pointer hover:bg-slate-50">
                    <span className="font-medium text-slate-800">{label}</span>
                    <input
                      type="checkbox"
                      checked={prep[key]}
                      onChange={(e) => setPrep({ ...prep, [key]: e.target.checked })}
                      className="h-4 w-4"
                    />
                  </label>
                ))}
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">Disaster Readiness Categories</p>
                <div className="flex flex-wrap gap-2">
                  {READINESS_CATEGORIES.map((cat) => {
                    const active = prep.readinessCategories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() =>
                          setPrep({
                            ...prep,
                            readinessCategories: active
                              ? prep.readinessCategories.filter((c) => c !== cat)
                              : [...prep.readinessCategories, cat],
                          })
                        }
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border ${
                          active ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-700 border-slate-300'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {documents.map((doc) => (
                  <div key={doc.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-semibold text-slate-900">{doc.label}</p>
                      <p className="text-slate-500 font-mono text-[11px]">{doc.fileName}</p>
                    </div>
                    <Badge tone={doc.status === 'Verified' ? 'green' : 'amber'}>{doc.status}</Badge>
                  </div>
                ))}
              </div>

              <FileUploadField
                label="Upload Additional Regulatory / Fire / Credential Certificates"
                files={extraDocFiles}
                onChange={(files) => {
                  setExtraDocFiles(files);
                  if (files.length > 0 && documents.length < 5) {
                    const latest = files[files.length - 1];
                    setDocuments((prev) => [
                      ...prev,
                      {
                        id: generateId('HDOC'),
                        label: 'Uploaded Credential',
                        fileName: latest.name,
                        status: 'Pending Review',
                        uploadedAt: latest.uploadedAt,
                      },
                    ]);
                  }
                }}
              />
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <Button variant="outline" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
              Previous Section
            </Button>
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={() => handleSaveHospital(false)}>
                <Save className="h-4 w-4" /> Save Progress
              </Button>
              {step < STEPS.length - 1 ? (
                <Button onClick={handleNext}>Next Section</Button>
              ) : (
                <Button variant="success" onClick={() => handleSaveHospital(true)}>
                  <CheckCircle2 className="h-4 w-4" /> Submit for Admin Verification
                </Button>
              )}
            </div>
          </div>
        </CardBody>
      </Card>
    </PortalLayout>
  );
};
