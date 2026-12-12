export type AgentId =
  | 'disaster-detection'
  | 'victim-analysis'
  | 'resource-management'
  | 'route-optimization'
  | 'rescue-coordination'
  | 'decision-support';

export type AgentOperationalStatus = 'Active' | 'Processing' | 'Idle' | 'Paused' | 'Error';

export interface AIAgentConfig {
  id: AgentId;
  name: string;
  shortName: string;
  roleDescription: string;
  status: AgentOperationalStatus;
  modelName: string;
  temperature: number;
  maxTokens: number;
  avgResponseMs: number;
  successRate: number;
  totalExecutions: number;
  failedExecutions: number;
  tokensUsedToday: number;
  lastExecutionAt: string;
}

export interface AIExecutionLog {
  id: string;
  agentId: AgentId;
  agentName: string;
  incidentId: string;
  status: 'Success' | 'Failed' | 'Warning';
  durationMs: number;
  tokensUsed: number;
  inputSummary: string;
  outputSummary: string;
  errorMessage?: string;
  timestamp: string;
}

export interface AgentStepResult {
  stepNumber: number;
  agentId: AgentId;
  agentName: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  durationMs: number;
  inputData: Record<string, unknown>;
  outputData: Record<string, unknown>;
  confidence: number;
  nextAgentMessage: string;
}

export interface AIPipelineRun {
  id: string;
  incidentId: string;
  incidentTitle: string;
  startedAt: string;
  completedAt?: string;
  overallStatus: 'Completed' | 'Running' | 'Awaiting Authority Approval' | 'Approved & Dispatched';
  steps: AgentStepResult[];
  recommendedTeam: string;
  recommendedHospital: string;
  recommendedShelter: string;
  recommendedRoute: string;
  estimatedEtaMinutes: number;
}

export interface AIAssistantMessage {
  id: string;
  sender: 'responder' | 'ai';
  text: string;
  timestamp: string;
  isSimulatedNotice?: boolean;
  tags?: string[];
}
