import React, { useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Info,
  Play,
  Route,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
  Warehouse,
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { Badge, Button, Card, CardBody, CardHeader, Select, SeverityBadge, StatusBadge } from '@/components/common/UI';
import { AIPipelineRun, AgentStepResult } from '@/types';
import { formatDateTime } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const AGENT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'disaster-detection': Activity,
  'victim-analysis': Users,
  'resource-management': Warehouse,
  'route-optimization': Route,
  'rescue-coordination': Truck,
  'decision-support': ShieldCheck,
};

export const MultiAgentArchitecturePage: React.FC = () => {
  const { isAuthenticated, currentUser } = useAuth();
  const {
    incidents,
    pipelineRuns,
    sdrfTeams,
    aiAgents,
    runAIPipelineSimulation,
    approveAIPipelineAndDispatch,
  } = useAegisStore();
  const { toast } = useToast();

  const [selectedIncidentId, setSelectedIncidentId] = useState(incidents[0]?.id || '');
  const [activeRunId, setActiveRunId] = useState<string>(pipelineRuns[0]?.id || '');
  const [selectedStep, setSelectedStep] = useState<AgentStepResult | null>(
    pipelineRuns[0]?.steps[0] || null
  );
  const [animatingStep, setAnimatingStep] = useState<number | null>(null);
  const [dispatchTeamId, setDispatchTeamId] = useState(sdrfTeams[0]?.id || 'team-alpha');

  const activeRun: AIPipelineRun | undefined =
    pipelineRuns.find((r) => r.id === activeRunId) || pipelineRuns[0];

  const handleSimulate = () => {
    if (!selectedIncidentId) return;
    setAnimatingStep(1);
    const created = runAIPipelineSimulation(selectedIncidentId);
    if (!created) return;
    setActiveRunId(created.id);
    setSelectedStep(created.steps[0]);

    let stepIdx = 1;
    const timer = setInterval(() => {
      stepIdx += 1;
      if (stepIdx <= 6) {
        setAnimatingStep(stepIdx);
        setSelectedStep(created.steps[stepIdx - 1]);
      } else {
        clearInterval(timer);
        setAnimatingStep(null);
        toast({
          title: '6-Agent Simulation Complete',
          description: `Decision Support recommendation generated for ${created.incidentTitle}.`,
          variant: 'success',
        });
      }
    }, 350);
  };

  const handleDispatch = () => {
    if (!activeRun) return;
    const mission = approveAIPipelineAndDispatch(
      activeRun.id,
      currentUser?.name || 'Vikramaditya Gokhale (Command)',
      dispatchTeamId
    );
    if (mission) {
      toast({
        title: `Mission ${mission.missionCode} Dispatched`,
        description: `Assigned to ${mission.assignedTeamName} and visible in SDRF Responder Portal.`,
        variant: 'success',
      });
    }
  };

  const content = (
    <div className="space-y-6">
      {/* Prototype Transparency Notice */}
      <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="text-xs text-blue-950">
            <strong>Simulated Multi-Agent AI Architecture:</strong> This interactive diagram demonstrates how AegisAI&apos;s
            6 specialized agents exchange structured context, telemetry, and recommendations using deterministic
            prototype data (no external paid LLM API required).
          </div>
        </div>
        <Badge tone="blue" className="shrink-0">6 Agents Operational</Badge>
      </div>

      {/* Controls Bar */}
      <Card>
        <CardBody className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Select Incident to Analyze"
              value={selectedIncidentId}
              onChange={(e) => setSelectedIncidentId(e.target.value)}
            >
              {incidents.map((inc) => (
                <option key={inc.id} value={inc.id}>
                  {inc.reportCode} — {inc.category} ({inc.area}) [{inc.severity}]
                </option>
              ))}
            </Select>
            <Select
              label="Inspect Previous Pipeline Run"
              value={activeRun?.id || ''}
              onChange={(e) => {
                const found = pipelineRuns.find((r) => r.id === e.target.value);
                if (found) {
                  setActiveRunId(found.id);
                  setSelectedStep(found.steps[0]);
                }
              }}
            >
              {pipelineRuns.map((run) => (
                <option key={run.id} value={run.id}>
                  {run.id} • {run.incidentTitle.slice(0, 38)}... ({run.overallStatus})
                </option>
              ))}
            </Select>
          </div>
          <Button onClick={handleSimulate} loading={animatingStep !== null} size="lg">
            <Play className="h-4 w-4" /> Simulate Multi-Agent Pipeline
          </Button>
        </CardBody>
      </Card>

      {/* Main Architecture Flow + Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Visual Flow Diagram */}
        <div className="xl:col-span-7 space-y-4">
          <Card>
            <CardHeader
              title="End-to-End Multi-Agent Coordination Flow"
              subtitle="Click any agent node to inspect its input payload, output recommendation, and latency"
              action={activeRun && <StatusBadge status={activeRun.overallStatus} />}
            />
            <CardBody className="space-y-4">
              {/* Entry Trigger */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="h-7 w-7 rounded-lg bg-rose-600 text-white text-xs font-bold flex items-center justify-center">
                    IN
                  </span>
                  <div>
                    <p className="text-xs font-bold text-slate-900">Citizen Disaster Report Trigger</p>
                    <p className="text-[11px] text-slate-500">{activeRun?.incidentTitle || 'Select an incident to simulate'}</p>
                  </div>
                </div>
                <SeverityBadge
                  severity={incidents.find((i) => i.id === activeRun?.incidentId)?.severity || 'High'}
                />
              </div>

              <div className="flex justify-center">
                <svg width="24" height="26" viewBox="0 0 24 26">
                  <line x1="12" y1="0" x2="12" y2="24" stroke="#2563EB" strokeWidth="2.5" className="animate-flow-line" />
                </svg>
              </div>

              {/* 6 Specialized Agent Nodes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(activeRun?.steps || []).map((step) => {
                  const Icon = AGENT_ICONS[step.agentId] || Cpu;
                  const isRunning = animatingStep === step.stepNumber;
                  const isDone = animatingStep === null || animatingStep > step.stepNumber;
                  const isSelected = selectedStep?.agentId === step.agentId;
                  const agentCfg = aiAgents.find((a) => a.id === step.agentId);

                  return (
                    <button
                      key={step.agentId}
                      type="button"
                      onClick={() => setSelectedStep(step)}
                      className={cn(
                        'text-left rounded-xl border p-3.5 transition-all relative',
                        isSelected
                          ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20'
                          : 'border-slate-200 bg-white hover:border-blue-300',
                        isRunning && 'border-amber-500 bg-amber-50 animate-pulse'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div
                            className={cn(
                              'h-8 w-8 rounded-lg flex items-center justify-center',
                              isRunning
                                ? 'bg-amber-500 text-white'
                                : isDone
                                ? 'bg-navy-900 text-white'
                                : 'bg-slate-200 text-slate-600'
                            )}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="text-[10px] font-mono font-semibold text-blue-600">
                              AGENT 0{step.stepNumber}
                            </p>
                            <p className="text-xs font-bold text-slate-900">{step.agentName}</p>
                          </div>
                        </div>
                        <Badge tone={agentCfg?.status === 'Paused' ? 'amber' : 'green'}>
                          {isRunning ? 'Running' : `${step.durationMs}ms`}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-2 line-clamp-2">{step.nextAgentMessage}</p>
                      <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
                        <span>Confidence: {step.confidence}%</span>
                        <span className="text-blue-600 font-semibold inline-flex items-center gap-0.5">
                          Inspect <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-center">
                <ArrowDown className="h-5 w-5 text-blue-600 animate-bounce" />
              </div>

              {/* Downstream Action Pipeline */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3">
                  <p className="text-[10px] font-bold uppercase text-indigo-700">1. Authority Review</p>
                  <p className="text-xs font-semibold text-slate-900 mt-1">System Admin Approval</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">Human-in-the-loop sign-off before field dispatch.</p>
                </div>
                <div className="rounded-xl border border-orange-200 bg-orange-50/70 p-3">
                  <p className="text-[10px] font-bold uppercase text-orange-700">2. SDRF Execution</p>
                  <p className="text-xs font-semibold text-slate-900 mt-1">{activeRun?.recommendedTeam}</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">ETA ~{activeRun?.estimatedEtaMinutes} mins via safe route.</p>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                  <p className="text-[10px] font-bold uppercase text-emerald-700">3. Hospital & Shelter</p>
                  <p className="text-xs font-semibold text-slate-900 mt-1 truncate">{activeRun?.recommendedHospital}</p>
                  <p className="text-[11px] text-slate-600 mt-0.5 truncate">Shelter: {activeRun?.recommendedShelter}</p>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Right: Step Inspector & Authority Approval */}
        <div className="xl:col-span-5 space-y-4">
          <Card>
            <CardHeader
              title={selectedStep ? `${selectedStep.agentName} Telemetry` : 'Agent Inspector'}
              subtitle="Live simulated input/output message contract"
            />
            <CardBody className="space-y-4">
              {selectedStep ? (
                <>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-500">Execution Status</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" /> Completed in {selectedStep.durationMs} ms
                    </span>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      Input Context Received
                    </p>
                    <pre className="rounded-xl bg-slate-900 text-slate-100 p-3 text-[11px] font-mono overflow-x-auto">
                      {JSON.stringify(selectedStep.inputData, null, 2)}
                    </pre>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      Structured Agent Output
                    </p>
                    <pre className="rounded-xl bg-navy-950 text-emerald-300 p-3 text-[11px] font-mono overflow-x-auto">
                      {JSON.stringify(selectedStep.outputData, null, 2)}
                    </pre>
                  </div>
                  <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 text-xs text-blue-900">
                    <strong>Handoff Message:</strong> {selectedStep.nextAgentMessage}
                  </div>
                </>
              ) : (
                <p className="text-xs text-slate-500">Select an agent node on the left to inspect payloads.</p>
              )}
            </CardBody>
          </Card>

          {activeRun && (
            <Card>
              <CardHeader
                title="Decision Support & Mission Dispatch"
                subtitle={`Run ${activeRun.id} • ${formatDateTime(activeRun.startedAt)}`}
              />
              <CardBody className="space-y-3 text-xs">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5">
                  <p><strong>Recommended Route:</strong> {activeRun.recommendedRoute}</p>
                  <p><strong>Receiving Hospital:</strong> {activeRun.recommendedHospital}</p>
                  <p><strong>Receiving Shelter:</strong> {activeRun.recommendedShelter}</p>
                </div>

                {activeRun.overallStatus !== 'Approved & Dispatched' ? (
                  <div className="space-y-3 pt-1">
                    <Select
                      label="Assign SDRF Unit for Dispatch"
                      value={dispatchTeamId}
                      onChange={(e) => setDispatchTeamId(e.target.value)}
                    >
                      {sdrfTeams.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} ({t.availability})
                        </option>
                      ))}
                    </Select>
                    <Button variant="success" className="w-full" onClick={handleDispatch}>
                      <Sparkles className="h-4 w-4" /> Approve Recommendation & Dispatch SDRF Mission
                    </Button>
                  </div>
                ) : (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-emerald-800 font-medium flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Approved by Disaster Authority & dispatched to SDRF Responder Portal.
                  </div>
                )}
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );

  if (isAuthenticated) {
    return <PortalLayout>{content}</PortalLayout>;
  }
  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">AegisAI Multi-Agent AI Architecture</h1>
          <p className="text-sm text-slate-500 mt-1">
            Interactive 6-agent emergency coordination workflow visualizer
          </p>
        </div>
        {content}
      </div>
    </PublicLayout>
  );
};
