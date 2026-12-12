import React, { useState } from 'react';
import { CheckCircle2, Cpu, GitMerge, Plus, Send, ShieldAlert, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { ColumnDef, DataTable } from '@/components/tables/DataTable';
import {
  Badge,
  Button,
  Input,
  Modal,
  PageHeader,
  Select,
  SeverityBadge,
  StatusBadge,
  Textarea,
} from '@/components/common/UI';
import { DisasterCategory, DisasterIncident, ReportStatus, SeverityLevel } from '@/types';
import { formatDateTime } from '@/utils/formatters';

export const IncidentManagementPage: React.FC = () => {
  const { currentUser } = useAuth();
  const {
    incidents,
    sdrfTeams,
    updateIncidentStatus,
    submitIncident,
    mergeIncidents,
    createMission,
    runAIPipelineSimulation,
  } = useAegisStore();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selected, setSelected] = useState<DisasterIncident | null>(null);
  const [dispatchTarget, setDispatchTarget] = useState<DisasterIncident | null>(null);
  const [teamId, setTeamId] = useState(sdrfTeams[0]?.id || 'team-alpha');
  const [missionDesc, setMissionDesc] = useState('');
  const [mergeModal, setMergeModal] = useState(false);
  const [primaryId, setPrimaryId] = useState(incidents[0]?.id || '');
  const [dupId, setDupId] = useState(incidents[1]?.id || '');
  const [createModal, setCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<DisasterCategory>('Flood');
  const [newArea, setNewArea] = useState('Deccan Gymkhana');
  const [newSeverity, setNewSeverity] = useState<SeverityLevel>('High');
  const [newDesc, setNewDesc] = useState('');

  const filtered = statusFilter === 'all' ? incidents : incidents.filter((i) => i.status === statusFilter);
  const actor = currentUser?.name || 'Vikramaditya Gokhale';

  const handleStatusChange = (inc: DisasterIncident, nextStatus: ReportStatus, note: string, sev?: SeverityLevel) => {
    updateIncidentStatus(inc.id, nextStatus, actor, 'System Admin', note, sev);
    toast({ title: `${inc.reportCode} -> ${nextStatus}`, description: note, variant: 'success' });
    setSelected(null);
  };

  const handleDispatchMission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispatchTarget) return;
    const team = sdrfTeams.find((t) => t.id === teamId) || sdrfTeams[0];
    const mission = createMission({
      incidentId: dispatchTarget.id,
      title: `${dispatchTarget.category} Rescue: ${dispatchTarget.area}`,
      description: missionDesc || dispatchTarget.description,
      category: dispatchTarget.category,
      severity: dispatchTarget.severity,
      locationName: `${dispatchTarget.area}, ${dispatchTarget.city}`,
      latitude: dispatchTarget.latitude,
      longitude: dispatchTarget.longitude,
      affectedPopulation: dispatchTarget.affectedPeople,
      assignedTeamId: team.id,
      assignedTeamName: team.name,
      assignedEquipment:
        dispatchTarget.category === 'Flood'
          ? ['2x Inflatable Rescue Boats', '30x Life Jackets', 'First-Aid Kits']
          : ['USAR Cutting Kit', 'Stretchers', 'First-Aid Kits'],
      status: 'Assigned',
      estimatedEtaMinutes: 15,
      recommendedRoute: `Staging Post -> Bypass Corridor -> ${dispatchTarget.area}`,
    });
    toast({
      title: `Mission ${mission.missionCode} Dispatched`,
      description: `Assigned to ${team.name}. Visible now in SDRF Responder Portal.`,
      variant: 'success',
    });
    setDispatchTarget(null);
    setMissionDesc('');
  };

  const handleCreateIncident = (e: React.FormEvent) => {
    e.preventDefault();
    const created = submitIncident({
      citizenId: currentUser?.id || 'usr-adm-1',
      citizenName: actor,
      contactNumber: '020-25501269',
      category: newCategory,
      title: newTitle,
      description: newDesc,
      state: 'Maharashtra',
      district: 'Pune',
      city: 'Pune',
      area: newArea,
      exactLocation: `${newArea}, Pune`,
      latitude: 18.5167,
      longitude: 73.8415,
      affectedPeople: 40,
      immediateAssistanceCount: 12,
      severity: newSeverity,
      evidence: [],
      additionalInfo: 'Created directly by Command Operations.',
      isHumanCaused: ['Industrial accident', 'Building collapse', 'Road accident'].includes(newCategory),
    });
    updateIncidentStatus(created.id, 'Verified', actor, 'System Admin', 'Verified upon creation by Disaster Authority.');
    setCreateModal(false);
    setNewTitle('');
    setNewDesc('');
    toast({ title: `Incident ${created.reportCode} Created & Verified`, variant: 'success' });
  };

  const columns: ColumnDef<DisasterIncident>[] = [
    {
      key: 'code',
      header: 'Report ID',
      sortable: true,
      sortValue: (r) => r.reportCode,
      render: (r) => <span className="font-mono text-xs font-bold text-blue-700">{r.reportCode}</span>,
    },
    {
      key: 'title',
      header: 'Incident & Reporter',
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900 text-xs sm:text-sm">{r.title}</p>
          <p className="text-[11px] text-slate-500">
            {r.category} • {r.area}, {r.city} • By {r.citizenName}
          </p>
        </div>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      sortable: true,
      sortValue: (r) => r.severity,
      render: (r) => <SeverityBadge severity={r.severity} />,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortValue: (r) => r.status,
      render: (r) => (
        <div className="space-y-1">
          <StatusBadge status={r.status} />
          {r.linkedMissionIds.length > 0 && (
            <p className="text-[10px] font-mono text-purple-700">Missions: {r.linkedMissionIds.join(', ')}</p>
          )}
        </div>
      ),
    },
    {
      key: 'time',
      header: 'Reported',
      sortable: true,
      sortValue: (r) => r.createdAt,
      render: (r) => <span className="text-xs text-slate-500">{formatDateTime(r.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Command Actions',
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          {(r.status === 'Submitted' || r.status === 'Under Verification') && (
            <Button
              size="sm"
              variant="success"
              onClick={() => handleStatusChange(r, 'Verified', 'Verified by Disaster Authority triage desk.')}
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> Verify
            </Button>
          )}
          <Button
            size="sm"
            variant="primary"
            onClick={() => {
              setDispatchTarget(r);
              setMissionDesc(r.description);
            }}
          >
            <Send className="h-3.5 w-3.5" /> Dispatch SDRF
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              runAIPipelineSimulation(r.id);
              navigate('/ai-architecture');
            }}
          >
            <Cpu className="h-3.5 w-3.5" /> AI Analyze
          </Button>
          <Button size="sm" variant="outline" onClick={() => setSelected(r)}>
            Manage
          </Button>
        </div>
      ),
    },
  ];

  return (
    <PortalLayout>
      <PageHeader
        title="Disaster & Incident Management"
        subtitle="Verify incoming citizen reports, adjust severity, merge duplicates, run AI analysis, and dispatch SDRF teams"
        actions={
          <>
            <Button variant="outline" onClick={() => setMergeModal(true)}>
              <GitMerge className="h-4 w-4" /> Merge Duplicates
            </Button>
            <Button onClick={() => setCreateModal(true)}>
              <Plus className="h-4 w-4" /> Create Incident
            </Button>
          </>
        }
      />

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(r) => r.id}
        searchPlaceholder="Search incidents by ID, area, category, or reporter..."
        toolbarExtra={
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="Submitted">Submitted</option>
            <option value="Under Verification">Under Verification</option>
            <option value="Verified">Verified</option>
            <option value="Response Assigned">Response Assigned</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Rejected">Rejected</option>
          </Select>
        }
      />

      {/* Manage Incident Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.reportCode} — ${selected.title}` : ''}
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <p className="text-slate-700">{selected.description}</p>
            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <p><strong>Location:</strong> {selected.exactLocation}</p>
              <p><strong>Affected:</strong> {selected.affectedPeople} ({selected.immediateAssistanceCount} urgent)</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Update Severity"
                defaultValue={selected.severity}
                onChange={(e) =>
                  updateIncidentStatus(selected.id, selected.status, actor, 'System Admin', `Severity adjusted to ${e.target.value}.`, e.target.value as SeverityLevel)
                }
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </Select>
              <Select
                label="Update Status"
                defaultValue={selected.status}
                onChange={(e) =>
                  handleStatusChange(selected, e.target.value as ReportStatus, `Status updated to ${e.target.value}.`)
                }
              >
                {(['Submitted', 'Under Verification', 'Verified', 'Response Assigned', 'In Progress', 'Resolved', 'Rejected'] as const).map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="danger" onClick={() => handleStatusChange(selected, 'Rejected', 'Rejected as false/duplicate alarm.')}>
                <XCircle className="h-4 w-4" /> Reject Report
              </Button>
              <Button variant="success" onClick={() => handleStatusChange(selected, 'Resolved', 'Incident resolved and closed by Command.')}>
                <ShieldAlert className="h-4 w-4" /> Close Resolved
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Dispatch Mission Modal */}
      <Modal
        open={Boolean(dispatchTarget)}
        onClose={() => setDispatchTarget(null)}
        title={`Dispatch SDRF Mission for ${dispatchTarget?.reportCode || ''}`}
      >
        <form onSubmit={handleDispatchMission} className="space-y-4">
          <Select label="Assign SDRF Unit" value={teamId} onChange={(e) => setTeamId(e.target.value)}>
            {sdrfTeams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.availability})
              </option>
            ))}
          </Select>
          <Textarea label="Mission Orders & Objectives" rows={3} value={missionDesc} onChange={(e) => setMissionDesc(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDispatchTarget(null)}>Cancel</Button>
            <Button type="submit">Dispatch Mission Now</Button>
          </div>
        </form>
      </Modal>

      {/* Merge Modal */}
      <Modal open={mergeModal} onClose={() => setMergeModal(false)} title="Merge Duplicate Incident Reports">
        <div className="space-y-4">
          <Select label="Primary Incident (Keep)" value={primaryId} onChange={(e) => setPrimaryId(e.target.value)}>
            {incidents.map((i) => (
              <option key={i.id} value={i.id}>{i.reportCode} — {i.title}</option>
            ))}
          </Select>
          <Select label="Duplicate Report (Merge & Remove)" value={dupId} onChange={(e) => setDupId(e.target.value)}>
            {incidents.filter((i) => i.id !== primaryId).map((i) => (
              <option key={i.id} value={i.id}>{i.reportCode} — {i.title}</option>
            ))}
          </Select>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setMergeModal(false)}>Cancel</Button>
            <Button
              onClick={() => {
                mergeIncidents(primaryId, dupId, actor);
                toast({ title: 'Reports Merged', variant: 'success' });
                setMergeModal(false);
              }}
            >
              Confirm Merge
            </Button>
          </div>
        </div>
      </Modal>

      {/* Create Incident Modal */}
      <Modal open={createModal} onClose={() => setCreateModal(false)} title="Create Official Disaster Incident">
        <form onSubmit={handleCreateIncident} className="space-y-3">
          <Input label="Incident Title" required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
          <div className="grid grid-cols-3 gap-2">
            <Select label="Category" value={newCategory} onChange={(e) => setNewCategory(e.target.value as DisasterCategory)}>
              <option value="Flood">Flood</option>
              <option value="Earthquake">Earthquake</option>
              <option value="Landslide">Landslide</option>
              <option value="Fire">Fire</option>
              <option value="Industrial accident">Industrial accident</option>
              <option value="Building collapse">Building collapse</option>
            </Select>
            <Select label="Severity" value={newSeverity} onChange={(e) => setNewSeverity(e.target.value as SeverityLevel)}>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </Select>
            <Input label="Area" required value={newArea} onChange={(e) => setNewArea(e.target.value)} />
          </div>
          <Textarea label="Description" rows={3} required value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateModal(false)}>Cancel</Button>
            <Button type="submit">Create & Verify</Button>
          </div>
        </form>
      </Modal>
    </PortalLayout>
  );
};
