import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, Flame, MapPin, Send } from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { MAHARASHTRA_DISTRICTS, PUNE_GEO_PRESETS } from '@/data/puneGeoData';
import { citizenReportSchema } from '@/utils/validators';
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
  Textarea,
} from '@/components/common/UI';
import { FileUploadField } from '@/components/common/FileUploadField';
import { LocationPickerMap } from '@/components/maps/DisasterMap';
import { DisasterCategory, EvidenceFile } from '@/types';

type ReportFormValues = z.infer<typeof citizenReportSchema>;

const ALL_CATEGORIES: DisasterCategory[] = [
  'Flood',
  'Earthquake',
  'Landslide',
  'Cyclone',
  'Fire',
  'Industrial accident',
  'Building collapse',
  'Road accident',
  'Other natural disasters',
  'Human-caused incidents',
];

export const ReportEmergencyPage: React.FC<{ humanCausedMode?: boolean }> = ({
  humanCausedMode = false,
}) => {
  const { currentUser } = useAuth();
  const { submitIncident } = useAegisStore();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [evidence, setEvidence] = useState<EvidenceFile[]>([]);
  const [causeType, setCauseType] = useState('Industrial Chemical / Solvent Fire');
  const [facilityName, setFacilityName] = useState('');
  const [hazards, setHazards] = useState<string[]>(['Structural Instability']);
  const [previewCode] = useState(() => `AEG-RPT-${Math.floor(1050 + Math.random() * 8900)}`);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ReportFormValues>({
    resolver: zodResolver(citizenReportSchema),
    defaultValues: {
      citizenName: currentUser?.name || 'Aarav Deshmukh',
      contactNumber: currentUser?.phone || '9823011223',
      category: humanCausedMode ? 'Industrial accident' : 'Flood',
      title: humanCausedMode ? '' : 'Flash Flooding Near Mutha Riverbank',
      description: '',
      state: 'Maharashtra',
      district: 'Pune',
      city: 'Pune',
      area: 'Sinhagad Road',
      exactLocation: '',
      latitude: 18.4816,
      longitude: 73.8224,
      affectedPeople: 25,
      immediateAssistanceCount: 10,
      severity: 'High',
      additionalInfo: '',
    },
  });

  useEffect(() => {
    setValue('category', humanCausedMode ? 'Industrial accident' : 'Flood');
  }, [humanCausedMode, setValue]);

  const lat = watch('latitude');
  const lng = watch('longitude');

  const applyPreset = (idxStr: string) => {
    const preset = PUNE_GEO_PRESETS[Number(idxStr)];
    if (!preset) return;
    setValue('area', preset.area);
    setValue('city', preset.city);
    setValue('district', preset.district);
    setValue('state', preset.state);
    setValue('latitude', preset.latitude);
    setValue('longitude', preset.longitude);
    setValue('exactLocation', preset.label);
  };

  const toggleHazard = (h: string) => {
    setHazards((prev) => (prev.includes(h) ? prev.filter((x) => x !== h) : [...prev, h]));
  };

  const onSubmit = (data: ReportFormValues) => {
    const created = submitIncident({
      ...data,
      citizenId: currentUser?.id || 'usr-cit-1',
      isHumanCaused:
        humanCausedMode ||
        ['Industrial accident', 'Building collapse', 'Road accident', 'Human-caused incidents'].includes(
          data.category
        ),
      humanCauseDetails: humanCausedMode
        ? {
            causeType,
            facilityOrSiteName: facilityName || data.exactLocation,
            suspectedHazards: hazards,
          }
        : undefined,
      evidence,
    });

    toast({
      title: `Emergency Report ${created.reportCode} Submitted`,
      description: 'Visible immediately in System Admin Incident Management for verification.',
      variant: 'success',
    });
    navigate('/citizen/reports');
  };

  return (
    <PortalLayout>
      <PageHeader
        title={humanCausedMode ? 'Report Human-Caused Incident' : 'Report Disaster Emergency'}
        subtitle={
          humanCausedMode
            ? 'Dedicated reporting for industrial accidents, building collapses, hazmat leaks, and urban infrastructure emergencies.'
            : 'Submit structured emergency telemetry with GPS coordinates and evidence for immediate authority triage.'
        }
        badge={
          <Badge tone={humanCausedMode ? 'orange' : 'red'}>
            Auto ID: {previewCode}
          </Badge>
        }
      />

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 space-y-6">
          <Card>
            <CardHeader
              title="1. Reporter & Incident Classification"
              subtitle="Automatically linked to your citizen profile and System Admin triage queue"
            />
            <CardBody className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input label="Report ID (Auto)" value={previewCode} disabled />
                <Input
                  label="Citizen Name"
                  required
                  error={errors.citizenName?.message}
                  {...register('citizenName')}
                />
                <Input
                  label="Contact Number"
                  required
                  error={errors.contactNumber?.message}
                  {...register('contactNumber')}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Select label="Disaster Category" required error={errors.category?.message} {...register('category')}>
                  {ALL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </Select>
                <Select label="Emergency Severity" required error={errors.severity?.message} {...register('severity')}>
                  <option value="Low">Low — Localized Minor Disruption</option>
                  <option value="Medium">Medium — Assistance Needed</option>
                  <option value="High">High — Urgent Life/Property Risk</option>
                  <option value="Critical">Critical — Immediate Mass Rescue</option>
                </Select>
              </div>

              <Input
                label="Incident Headline"
                required
                placeholder="e.g., Water entering ground-floor homes in Anand Nagar"
                error={errors.title?.message}
                {...register('title')}
              />

              <Textarea
                label="Detailed Disaster Description"
                rows={3}
                required
                placeholder="Describe water level, structural damage, trapped individuals, access constraints..."
                error={errors.description?.message}
                {...register('description')}
              />

              {humanCausedMode && (
                <div className="rounded-xl border border-orange-200 bg-orange-50/70 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-orange-800">
                    <Flame className="h-4 w-4" /> Human-Caused Incident Specifics
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Select label="Incident Cause Type" value={causeType} onChange={(e) => setCauseType(e.target.value)}>
                      <option>Industrial Chemical / Solvent Fire</option>
                      <option>Structural / Construction Collapse</option>
                      <option>Multi-Vehicle Highway Pileup</option>
                      <option>Gas Pipeline / Transformer Explosion</option>
                      <option>Other Human-Caused Hazard</option>
                    </Select>
                    <Input
                      label="Facility / Site Name"
                      value={facilityName}
                      onChange={(e) => setFacilityName(e.target.value)}
                      placeholder="e.g., Unit 14 Polymer Depot, Bhosari"
                    />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-700 mb-1.5">Suspected Hazards</p>
                    <div className="flex flex-wrap gap-2">
                      {['Toxic Smoke', 'Flammable Material', 'Structural Instability', 'Electrical Live Wires', 'Road Blockage'].map(
                        (hz) => (
                          <button
                            key={hz}
                            type="button"
                            onClick={() => toggleHazard(hz)}
                            className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                              hazards.includes(hz)
                                ? 'bg-orange-600 text-white border-orange-600'
                                : 'bg-white text-slate-700 border-slate-300'
                            }`}
                          >
                            {hz}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Estimated Affected People"
                  type="number"
                  required
                  error={errors.affectedPeople?.message}
                  {...register('affectedPeople')}
                />
                <Input
                  label="People Requiring Immediate Assistance"
                  type="number"
                  required
                  error={errors.immediateAssistanceCount?.message}
                  {...register('immediateAssistanceCount')}
                />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="2. Evidence & Additional Context" />
            <CardBody className="space-y-4">
              <FileUploadField
                label="Photographs / Video Evidence"
                files={evidence}
                onChange={setEvidence}
              />
              <Textarea
                label="Additional Information (Access routes, vulnerable persons, utilities)"
                rows={2}
                placeholder="e.g., Elderly citizens stranded on 2nd floor; approach bridge flooded..."
                {...register('additionalInfo')}
              />
            </CardBody>
          </Card>
        </div>

        {/* Right: Location & Map Pin Picker */}
        <div className="xl:col-span-5 space-y-6">
          <Card>
            <CardHeader
              title="3. Location & GPS Coordinates"
              subtitle="Select a Pune landmark preset or click directly on the map"
            />
            <CardBody className="space-y-4">
              <Select
                label="Quick Pune Location Preset"
                onChange={(e) => applyPreset(e.target.value)}
                defaultValue="0"
              >
                {PUNE_GEO_PRESETS.map((p, idx) => (
                  <option key={p.label} value={idx}>
                    {p.label}
                  </option>
                ))}
              </Select>

              <div className="grid grid-cols-2 gap-3">
                <Input label="State" required error={errors.state?.message} {...register('state')} />
                <Select label="District" required error={errors.district?.message} {...register('district')}>
                  {MAHARASHTRA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input label="City" required error={errors.city?.message} {...register('city')} />
                <Input label="Area / Locality" required error={errors.area?.message} {...register('area')} />
              </div>

              <Input
                label="Exact Address / Landmark"
                required
                placeholder="Street, building, or bridge landmark"
                error={errors.exactLocation?.message}
                {...register('exactLocation')}
              />

              <div className="grid grid-cols-2 gap-3">
                <Input label="Latitude" type="number" step="0.0001" {...register('latitude')} />
                <Input label="Longitude" type="number" step="0.0001" {...register('longitude')} />
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-medium text-slate-700 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-rose-600" /> Click Map to Pin Exact Coordinates
                </p>
                <LocationPickerMap
                  latitude={Number(lat)}
                  longitude={Number(lng)}
                  onChange={(newLat, newLng) => {
                    setValue('latitude', newLat);
                    setValue('longitude', newLng);
                  }}
                />
              </div>

              <Button type="submit" variant="danger" size="lg" className="w-full">
                <Send className="h-4 w-4" /> Submit Emergency Report to Command
              </Button>
              <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                Report immediately triggers System Admin alerts and Multi-Agent AI triage availability.
              </p>
            </CardBody>
          </Card>
        </div>
      </form>
    </PortalLayout>
  );
};
