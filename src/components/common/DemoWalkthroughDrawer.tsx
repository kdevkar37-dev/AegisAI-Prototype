import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Circle, Play, RotateCcw, Sparkles, X } from 'lucide-react';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { Button } from '@/components/common/UI';
import { UserRole } from '@/types';

export const DemoWalkthroughDrawer: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const { loginDemo } = useAuth();
  const { toast } = useToast();
  const {
    incidents,
    pipelineRuns,
    missions,
    victims,
    patientTransfers,
    hospitals,
    resetDemoData,
  } = useAegisStore();

  if (!open) return null;

  const floodInc = incidents.find((i) => i.category === 'Flood');
  const hasNewCitizenReport = incidents.length > 4 || Boolean(floodInc);
  const floodVerified = Boolean(floodInc && floodInc.status !== 'Submitted' && floodInc.status !== 'Under Verification');
  const aiAnalyzed = Boolean(pipelineRuns.length > 0 && floodInc?.aiAnalyzed);
  const floodMission = missions.find((m) => m.category === 'Flood');
  const missionAccepted = Boolean(floodMission && floodMission.status !== 'Assigned');
  const missionProgressed = Boolean(
    floodMission && ['Mobilizing', 'On Scene', 'In Progress', 'Completed'].includes(floodMission.status)
  );
  const hasVictims = victims.length >= 3;
  const hasTransfers = patientTransfers.length >= 2;
  const transferAccepted = patientTransfers.some((t) => t.status === 'Accepted' || t.status === 'Admitted');
  const missionCompleted = Boolean(floodMission?.status === 'Completed');

  const steps: {
    num: number;
    title: string;
    portal: string;
    role?: UserRole;
    route: string;
    done: boolean;
  }[] = [
    { num: 1, title: 'Citizen reports Pune flooding', portal: 'Citizen', role: 'citizen', route: '/citizen/report', done: hasNewCitizenReport },
    { num: 2, title: 'Incident appears in Admin triage', portal: 'System Admin', role: 'admin', route: '/admin/incidents', done: hasNewCitizenReport },
    { num: 3, title: 'Authority verifies incident', portal: 'System Admin', role: 'admin', route: '/admin/incidents', done: floodVerified },
    { num: 4, title: '6-Agent AI analyzes incident', portal: 'AI Architecture', route: '/ai-architecture', done: aiAnalyzed },
    { num: 5, title: 'Authority dispatches rescue mission', portal: 'System Admin', role: 'admin', route: '/admin/incidents', done: Boolean(floodMission) },
    { num: 6, title: 'SDRF team receives assignment', portal: 'SDRF Responder', role: 'responder', route: '/responder/missions', done: Boolean(floodMission) },
    { num: 7, title: 'Responder accepts mission', portal: 'SDRF Responder', role: 'responder', route: '/responder/missions', done: missionAccepted },
    { num: 8, title: 'Responder updates field progress', portal: 'SDRF Responder', role: 'responder', route: '/responder/missions', done: missionProgressed },
    { num: 9, title: 'Responder registers rescued victims', portal: 'SDRF Responder', role: 'responder', route: '/responder/victims', done: hasVictims },
    { num: 10, title: 'Responder requests medical transfer', portal: 'SDRF Responder', role: 'responder', route: '/responder/medical', done: hasTransfers },
    { num: 11, title: 'Hospital receives & accepts transfer', portal: 'Hospital', role: 'hospital', route: '/hospital/patients', done: transferAccepted },
    { num: 12, title: 'Hospital updates bed/ICU capacity', portal: 'Hospital', role: 'hospital', route: '/hospital/infrastructure', done: hospitals.length > 0 },
    { num: 13, title: 'Responder completes mission', portal: 'SDRF Responder', role: 'responder', route: '/responder/missions', done: missionCompleted },
    { num: 14, title: 'Admin views ops & exports reports', portal: 'System Admin', role: 'admin', route: '/admin/reports', done: missionCompleted },
  ];

  const jumpToStep = (step: (typeof steps)[number]) => {
    if (step.role) {
      loginDemo(step.role);
    }
    navigate(step.route);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[9500] flex justify-end bg-slate-950/50 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        <div className="px-5 py-4 bg-navy-900 text-white flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-blue-400" />
              <h2 className="text-sm font-bold">Pune Flood Demo Scenario Guide</h2>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">14-step end-to-end connected workflow tracker</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10" aria-label="Close drawer">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {steps.map((s) => (
            <div
              key={s.num}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 hover:border-blue-300 transition-colors"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                {s.done ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="h-4 w-4 text-slate-300 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900">
                    {s.num}. {s.title}
                  </p>
                  <p className="text-[11px] text-slate-500">Portal: {s.portal}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => jumpToStep(s)}
                className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100 shrink-0"
              >
                <Play className="h-3 w-3" /> Open
              </button>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              resetDemoData();
              toast({ title: 'Demo Data Reset', description: 'All Pune prototype records restored to initial state.', variant: 'info' });
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
          </Button>
          <Button size="sm" onClick={onClose}>
            Close Guide
          </Button>
        </div>
      </div>
    </div>
  );
};
