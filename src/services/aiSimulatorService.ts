import {
  AIAgentConfig,
  AIExecutionLog,
  AIPipelineRun,
  BlockedRoad,
  DisasterIncident,
  HospitalRecord,
  RehabCenterRecord,
  RescueMission,
  SdrfTeam,
} from '@/types';
import { calculateDistanceKm, generateId } from '@/utils/formatters';

interface SimulationInput {
  incident: DisasterIncident;
  hospitals: HospitalRecord[];
  rehabCenters: RehabCenterRecord[];
  teams: SdrfTeam[];
  blockedRoads: BlockedRoad[];
}

export function buildSimulatedPipelineRun({
  incident,
  hospitals,
  rehabCenters,
  teams,
  blockedRoads,
}: SimulationInput): { run: AIPipelineRun; logs: AIExecutionLog[] } {
  const verifiedHospitals = hospitals.filter((h) => h.verificationStatus === 'Verified');
  const nearestHospital =
    [...verifiedHospitals].sort(
      (a, b) =>
        calculateDistanceKm(incident.latitude, incident.longitude, a.address.latitude, a.address.longitude) -
        calculateDistanceKm(incident.latitude, incident.longitude, b.address.latitude, b.address.longitude)
    )[0] || hospitals[0];

  const nearestShelter =
    [...rehabCenters].sort(
      (a, b) =>
        calculateDistanceKm(incident.latitude, incident.longitude, a.address.latitude, a.address.longitude) -
        calculateDistanceKm(incident.latitude, incident.longitude, b.address.latitude, b.address.longitude)
    )[0] || rehabCenters[0];

  const bestTeam = teams.find((t) => t.availability === 'Available') || teams[0];
  const distKm = nearestHospital
    ? calculateDistanceKm(
        incident.latitude,
        incident.longitude,
        nearestHospital.address.latitude,
        nearestHospital.address.longitude
      )
    : 5.2;
  const activeBlockages = blockedRoads.filter((b) => !b.cleared);
  const etaMinutes = Math.max(8, Math.round(distKm * 2.6 + activeBlockages.length * 3));

  const recommendedRoute =
    activeBlockages.length > 0
      ? `Staging Hub -> Arterial Bypass -> ${incident.area} (${activeBlockages[0].roadName} avoided)`
      : `Direct Arterial Corridor -> ${incident.area}, ${incident.city}`;

  const now = new Date().toISOString();
  const runId = generateId('RUN');

  const steps: AIPipelineRun['steps'] = [
    {
      stepNumber: 1,
      agentId: 'disaster-detection',
      agentName: 'Disaster Detection Agent',
      status: 'completed',
      durationMs: 295,
      confidence: 95,
      inputData: {
        reportCode: incident.reportCode,
        category: incident.category,
        area: incident.area,
        isHumanCaused: incident.isHumanCaused,
      },
      outputData: {
        classifiedCategory: incident.category,
        validatedSeverity: incident.severity,
        coordinates: `${incident.latitude.toFixed(4)}, ${incident.longitude.toFixed(4)}`,
      },
      nextAgentMessage: `Structured ${incident.severity} ${incident.category} event sent to Victim Analysis Agent.`,
    },
    {
      stepNumber: 2,
      agentId: 'victim-analysis',
      agentName: 'Victim Analysis Agent',
      status: 'completed',
      durationMs: 380,
      confidence: 92,
      inputData: {
        affectedPeople: incident.affectedPeople,
        immediateAssistanceCount: incident.immediateAssistanceCount,
      },
      outputData: {
        urgencyScore: incident.severity === 'Critical' ? 9.5 : incident.severity === 'High' ? 8.1 : 6.0,
        projectedMedicalTransfers: Math.max(1, Math.round(incident.immediateAssistanceCount * 0.25)),
        shelterCapacityRequired: Math.max(10, Math.round(incident.affectedPeople * 0.65)),
      },
      nextAgentMessage: 'Victim triage profile forwarded to Resource Management Agent.',
    },
    {
      stepNumber: 3,
      agentId: 'resource-management',
      agentName: 'Resource Management Agent',
      status: 'completed',
      durationMs: 260,
      confidence: 96,
      inputData: {
        hospitalsScanned: hospitals.length,
        sheltersScanned: rehabCenters.length,
      },
      outputData: {
        matchedHospital: nearestHospital
          ? `${nearestHospital.name} (${nearestHospital.infrastructure.emergencyBedsAvailable} ER / ${nearestHospital.infrastructure.icuBedsAvailable} ICU beds)`
          : 'No hospital matched',
        matchedShelter: nearestShelter
          ? `${nearestShelter.name} (${nearestShelter.totalCapacity - nearestShelter.occupiedCapacity} beds open)`
          : 'No shelter matched',
      },
      nextAgentMessage: 'Hospital & shelter capacity locked; passing coordinates to Route Optimization Agent.',
    },
    {
      stepNumber: 4,
      agentId: 'route-optimization',
      agentName: 'Route Optimization Agent',
      status: 'completed',
      durationMs: 345,
      confidence: 91,
      inputData: {
        activeBlockedRoads: activeBlockages.map((b) => b.roadName),
        targetArea: incident.area,
      },
      outputData: {
        recommendedRoute,
        estimatedEtaMinutes: etaMinutes,
        hazardsBypassed: activeBlockages.length,
      },
      nextAgentMessage: 'Optimal corridor computed; notifying Rescue Coordination Agent.',
    },
    {
      stepNumber: 5,
      agentId: 'rescue-coordination',
      agentName: 'Rescue Coordination Agent',
      status: 'completed',
      durationMs: 410,
      confidence: 94,
      inputData: {
        candidateTeam: bestTeam?.name || 'SDRF Alpha-Pune Unit 01',
        category: incident.category,
      },
      outputData: {
        recommendedUnit: bestTeam?.name || 'SDRF Alpha-Pune Unit 01',
        suggestedGear:
          incident.category === 'Flood'
            ? ['Inflatable Rescue Boats', 'Life Jackets', 'First-Aid Kits']
            : ['USAR Cutting Kit', 'Stretchers', 'Thermal Helmets', 'First-Aid Kits'],
      },
      nextAgentMessage: 'Draft mission assignment packaged for Decision Support Agent.',
    },
    {
      stepNumber: 6,
      agentId: 'decision-support',
      agentName: 'Decision Support Agent',
      status: 'completed',
      durationMs: 490,
      confidence: 95,
      inputData: {
        incidentCode: incident.reportCode,
        humanInTheLoop: true,
      },
      outputData: {
        recommendation: `Recommend immediate dispatch of ${bestTeam?.name || 'SDRF Unit'} via ${recommendedRoute}. Pre-alert ${nearestHospital?.name || 'nearest hospital'}.`,
        approvalStatus: 'Awaiting Disaster Authority Review',
      },
      nextAgentMessage: 'Executive recommendation awaiting System Admin approval.',
    },
  ];

  const run: AIPipelineRun = {
    id: runId,
    incidentId: incident.id,
    incidentTitle: incident.title,
    startedAt: now,
    completedAt: now,
    overallStatus: 'Awaiting Authority Approval',
    steps,
    recommendedTeam: bestTeam?.name || 'SDRF Alpha-Pune Unit 01',
    recommendedHospital: nearestHospital?.name || 'Deccan Trauma & Multi-Specialty Hospital',
    recommendedShelter: nearestShelter?.name || 'Mutha Valley Rehabilitation & Relief Center',
    recommendedRoute,
    estimatedEtaMinutes: etaMinutes,
  };

  const logs: AIExecutionLog[] = steps.map((s) => ({
    id: generateId('AIL'),
    agentId: s.agentId,
    agentName: s.agentName,
    incidentId: incident.id,
    status: 'Success',
    durationMs: s.durationMs,
    tokensUsed: 480 + s.stepNumber * 65,
    inputSummary: `Processed ${incident.reportCode} (${incident.area})`,
    outputSummary: s.nextAgentMessage,
    timestamp: now,
  }));

  return { run, logs };
}

export function generateResponderAssistantReply(
  query: string,
  missions: RescueMission[],
  hospitals: HospitalRecord[],
  blockedRoads: BlockedRoad[],
  agents: AIAgentConfig[]
): { text: string; tags: string[] } {
  const q = query.toLowerCase();
  const activeMission = missions.find((m) => m.status !== 'Completed' && m.status !== 'Cancelled') || missions[0];
  const topHospital = hospitals[0];

  if (q.includes('summary') || q.includes('mission') || q.includes('brief')) {
    return {
      text: activeMission
        ? `[Simulated AI Brief — Verify with Command HQ] Active Mission ${activeMission.missionCode}: "${activeMission.title}" at ${activeMission.locationName}. Severity: ${activeMission.severity}. Affected population: ~${activeMission.affectedPopulation}. Current status: ${activeMission.status}. Suggested route: ${activeMission.recommendedRoute}.`
        : '[Simulated AI Brief] No active missions assigned currently.',
      tags: ['Mission Summary', 'Decision Support Agent'],
    };
  }

  if (q.includes('hospital') || q.includes('bed') || q.includes('medical') || q.includes('ambulance')) {
    const summary = hospitals
      .map(
        (h) =>
          `• ${h.name}: ${h.infrastructure.emergencyBedsAvailable} ER beds, ${h.infrastructure.icuBedsAvailable} ICU beds, ${h.infrastructure.ambulancesAvailable} ambulances`
      )
      .join('\n');
    return {
      text: `[Simulated AI Medical Coordination — Live Prototype Data]\nNearest Verified Trauma Centers:\n${summary}\n\nRecommendation: Route critical trauma patients to ${topHospital?.name}.`,
      tags: ['Resource Management Agent', 'Hospital Beds'],
    };
  }

  if (q.includes('route') || q.includes('road') || q.includes('block') || q.includes('traffic')) {
    const blocks = blockedRoads.filter((b) => !b.cleared);
    return {
      text: `[Simulated AI Route Advisory — Unverified Field Telemetry]\nActive road blockages (${blocks.length}): ${
        blocks.map((b) => `${b.roadName} (${b.reason})`).join('; ') || 'None reported'
      }.\nRecommended Corridor: ${activeMission?.recommendedRoute || 'Use arterial bypass routes.'}`,
      tags: ['Route Optimization Agent', 'Hazard Avoidance'],
    };
  }

  if (q.includes('priority') || q.includes('rescue') || q.includes('victim')) {
    return {
      text: `[Simulated AI Triage Priority]\n1. Immediate life-safety extraction for immobile elderly & critical trauma victims.\n2. Maintain buddy-check safety harness & VHF comms check every 15 minutes.\n3. Log Victim IDs immediately upon extraction so hospitals can prepare beds ahead of ambulance arrival.`,
      tags: ['Victim Analysis Agent', 'Rescue Priority'],
    };
  }

  const activeCount = agents.filter((a) => a.status === 'Active').length;
  return {
    text: `[Simulated AI Rescue Assistant — ${activeCount}/6 Agents Online]\nI can help summarize active missions, check live hospital bed availability, highlight blocked roads, or suggest rescue priorities. Note: All AI suggestions must be confirmed by the Field Commander and local telemetry.`,
    tags: ['Simulated Assistant'],
  };
}
