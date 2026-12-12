import React, { useState } from 'react';
import { AlertOctagon, CheckCircle2, Navigation, Plus } from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { DisasterMap } from '@/components/maps/DisasterMap';
import { Badge, Button, Card, CardBody, CardHeader, Input, Modal, PageHeader, Select, SeverityBadge } from '@/components/common/UI';
import { SeverityLevel } from '@/types';

export const LiveResponderMapPage: React.FC = () => {
  const { currentUser } = useAuth();
  const {
    incidents,
    hospitals,
    rehabCenters,
    ngos,
    govtComplexes,
    sdrfTeams,
    missions,
    blockedRoads,
    reportBlockedRoad,
    clearBlockedRoad,
  } = useAegisStore();
  const { toast } = useToast();

  const [selectedMissionId, setSelectedMissionId] = useState(missions[0]?.id || '');
  const [roadModal, setRoadModal] = useState(false);
  const [roadName, setRoadName] = useState('');
  const [reason, setReason] = useState('');
  const [severity, setSeverity] = useState<SeverityLevel>('High');

  const selectedMission = missions.find((m) => m.id === selectedMissionId) || missions[0];
  const team = sdrfTeams[0];

  const routeLine: [number, number][] | undefined =
    selectedMission && team
      ? [
          [team.latitude, team.longitude],
          [(team.latitude + selectedMission.latitude) / 2 + 0.008, (team.longitude + selectedMission.longitude) / 2 - 0.006],
          [selectedMission.latitude, selectedMission.longitude],
        ]
      : undefined;

  const handleReportRoad = (e: React.FormEvent) => {
    e.preventDefault();
    reportBlockedRoad({
      roadName,
      reason,
      severity,
      latitude: selectedMission ? selectedMission.latitude + 0.004 : 18.501,
      longitude: selectedMission ? selectedMission.longitude + 0.005 : 73.835,
      reportedBy: currentUser?.name || 'Inspector Rajesh Sawant',
    });
    setRoadModal(false);
    setRoadName('');
    setReason('');
    toast({ title: 'Blocked Road Plotted on Tactical Map', variant: 'warning' });
  };

  return (
    <PortalLayout>
      <PageHeader
        title="Live Tactical Disaster Map & Navigation"
        subtitle="Active hazards, SDRF unit coordinates, nearby hospitals/shelters, safe zones, route suggestions & blocked road alerts"
        actions={
          <Button variant="danger" onClick={() => setRoadModal(true)}>
            <Plus className="h-4 w-4" /> Report Blocked Road
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          <DisasterMap
            incidents={incidents}
            hospitals={hospitals}
            rehabCenters={rehabCenters}
            ngos={ngos}
            govtComplexes={govtComplexes}
            teams={sdrfTeams}
            missions={missions}
            blockedRoads={blockedRoads}
            routeLine={routeLine}
            height="480px"
          />
        </div>

        <div className="lg:col-span-4 space-y-4">
          <Card>
            <CardHeader title="Mission Route Suggestion" />
            <CardBody className="space-y-3 text-xs">
              <Select
                label="Target Mission"
                value={selectedMissionId}
                onChange={(e) => setSelectedMissionId(e.target.value)}
              >
                {missions.map((m) => (
                  <option key={m.id} value={m.id}>{m.missionCode} — {m.locationName}</option>
                ))}
              </Select>
              {selectedMission && (
                <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-900 flex items-center gap-1">
                      <Navigation className="h-3.5 w-3.5" /> Recommended Corridor
                    </span>
                    <Badge tone="blue">ETA ~{selectedMission.estimatedEtaMinutes || 14} min</Badge>
                  </div>
                  <p className="text-blue-800">{selectedMission.recommendedRoute}</p>
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Reported Road Blockages" />
            <CardBody className="space-y-2.5 text-xs">
              {blockedRoads.map((b) => (
                <div key={b.id} className="rounded-lg border border-slate-200 p-2.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900 flex items-center gap-1">
                      <AlertOctagon className="h-3.5 w-3.5 text-amber-600 shrink-0" /> {b.roadName}
                    </span>
                    <SeverityBadge severity={b.severity} />
                  </div>
                  <p className="text-slate-600">{b.reason}</p>
                  {!b.cleared ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        clearBlockedRoad(b.id);
                        toast({ title: 'Road Marked Cleared', variant: 'success' });
                      }}
                    >
                      <CheckCircle2 className="h-3 w-3" /> Mark Cleared
                    </Button>
                  ) : (
                    <Badge tone="green">Cleared</Badge>
                  )}
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      </div>

      <Modal open={roadModal} onClose={() => setRoadModal(false)} title="Report Road Blockage / Hazard">
        <form onSubmit={handleReportRoad} className="space-y-3">
          <Input label="Road / Bridge Name" required value={roadName} onChange={(e) => setRoadName(e.target.value)} placeholder="e.g., Mhatre Bridge Approach" />
          <Input label="Blockage Reason" required value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g., 4 ft waterlogging / fallen tree" />
          <Select label="Hazard Severity" value={severity} onChange={(e) => setSeverity(e.target.value as SeverityLevel)}>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </Select>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setRoadModal(false)}>Cancel</Button>
            <Button type="submit" variant="danger">Publish Road Alert</Button>
          </div>
        </form>
      </Modal>
    </PortalLayout>
  );
};
