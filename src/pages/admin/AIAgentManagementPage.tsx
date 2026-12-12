import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Cpu, Pause, Play, RotateCw, Sparkles } from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { Badge, Button, Card, CardBody, CardHeader, PageHeader, StatusBadge } from '@/components/common/UI';
import { formatDateTime } from '@/utils/formatters';

export const AIAgentManagementPage: React.FC = () => {
  const { aiAgents, aiLogs, pipelineRuns, toggleAIAgentStatus } = useAegisStore();
  const { toast } = useToast();
  const [logFilter, setLogFilter] = useState<'all' | 'Failed' | 'Success' | 'Warning'>('all');

  const filteredLogs = logFilter === 'all' ? aiLogs : aiLogs.filter((l) => l.status === logFilter);

  return (
    <PortalLayout>
      <PageHeader
        title="AI Agent Management Centre"
        subtitle="Monitor all 6 specialized AegisAI agents, token usage, latency, execution logs & model controls (simulated)"
        actions={
          <Link to="/ai-architecture">
            <Button>
              <Sparkles className="h-4 w-4" /> Open Visual Multi-Agent Workflow
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
        {aiAgents.map((agent) => (
          <Card key={agent.id}>
            <CardBody className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-navy-900 text-white flex items-center justify-center">
                    <Cpu className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{agent.name}</h3>
                    <p className="text-[11px] font-mono text-slate-500">{agent.modelName}</p>
                  </div>
                </div>
                <StatusBadge status={agent.status} />
              </div>

              <p className="text-xs text-slate-600">{agent.roleDescription}</p>

              <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-2.5 text-center text-xs">
                <div>
                  <p className="text-[10px] text-slate-500">Avg Latency</p>
                  <p className="font-bold text-slate-900">{agent.avgResponseMs}ms</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500">Success</p>
                  <p className="font-bold text-emerald-700">{agent.successRate}%</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500">Tokens Today</p>
                  <p className="font-bold text-blue-700">{agent.tokensUsedToday.toLocaleString()}</p>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                <span>Runs: {agent.totalExecutions} ({agent.failedExecutions} failed)</span>
                <div className="flex gap-1">
                  {agent.status === 'Active' ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        toggleAIAgentStatus(agent.id, 'Paused');
                        toast({ title: `${agent.shortName} Agent Paused`, variant: 'warning' });
                      }}
                    >
                      <Pause className="h-3 w-3" /> Pause
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="success"
                      onClick={() => {
                        toggleAIAgentStatus(agent.id, 'Active');
                        toast({ title: `${agent.shortName} Agent Started`, variant: 'success' });
                      }}
                    >
                      <Play className="h-3 w-3" /> Start
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      toggleAIAgentStatus(agent.id, 'Active');
                      toast({ title: `${agent.shortName} Restarted`, description: 'Health check passed.', variant: 'info' });
                    }}
                  >
                    <RotateCw className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7">
          <CardHeader
            title="Agent Execution Logs & Error Monitoring"
            action={
              <div className="flex gap-1 text-xs">
                {(['all', 'Success', 'Warning', 'Failed'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setLogFilter(f)}
                    className={`px-2.5 py-1 rounded-md font-medium ${logFilter === f ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-600'}`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            }
          />
          <CardBody className="divide-y divide-slate-100 max-h-96 overflow-y-auto text-xs">
            {filteredLogs.map((log) => (
              <div key={log.id} className="py-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">{log.agentName}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">{log.durationMs}ms • {log.tokensUsed} tok</span>
                    <StatusBadge status={log.status} />
                  </div>
                </div>
                <p className="text-slate-600"><strong>In:</strong> {log.inputSummary}</p>
                <p className="text-slate-700"><strong>Out:</strong> {log.outputSummary}</p>
                {log.errorMessage && <p className="text-rose-600 font-mono">{log.errorMessage}</p>}
                <p className="text-[10px] text-slate-400">{formatDateTime(log.timestamp)}</p>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader title="Inter-Agent Pipeline History" subtitle={`${pipelineRuns.length} simulated runs`} />
          <CardBody className="space-y-3 text-xs">
            {pipelineRuns.map((run) => (
              <div key={run.id} className="rounded-xl border border-slate-200 p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <Badge tone="blue">{run.id}</Badge>
                  <StatusBadge status={run.overallStatus} />
                </div>
                <p className="font-bold text-slate-900">{run.incidentTitle}</p>
                <p className="text-slate-600">Team: {run.recommendedTeam} • Hospital: {run.recommendedHospital}</p>
                <p className="text-[11px] text-slate-400">{formatDateTime(run.startedAt)}</p>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>
    </PortalLayout>
  );
};
