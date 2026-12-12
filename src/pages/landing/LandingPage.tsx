import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  Cpu,
  Flame,
  HeartPulse,
  Home,
  MapPin,
  PhoneCall,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Truck,
  Users,
  Waves,
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useAuth } from '@/contexts/AuthContext';
import { EMERGENCY_HELPLINES } from '@/data/puneGeoData';
import { Badge, Button, Card, CardBody, SeverityBadge } from '@/components/common/UI';
import { UserRole } from '@/types';

const DISASTER_CATEGORIES = [
  { name: 'Flood', desc: 'River overflow & urban waterlogging', icon: Waves },
  { name: 'Earthquake', desc: 'Seismic tremors & structural collapse', icon: Activity },
  { name: 'Landslide', desc: 'Ghat & hillside debris slides', icon: MapPin },
  { name: 'Cyclone', desc: 'High-wind coastal & storm surges', icon: Compass },
  { name: 'Fire', desc: 'Urban, forest & commercial fires', icon: Flame },
  { name: 'Industrial accident', desc: 'Chemical spills & MIDC hazards', icon: ShieldAlert },
  { name: 'Building collapse', desc: 'Structural failure & trapped persons', icon: Building2 },
  { name: 'Road accident', desc: 'Highway mass-casualty collisions', icon: Truck },
  { name: 'Other natural disasters', desc: 'Cloudbursts, heatwaves & lightning', icon: AlertTriangle },
  { name: 'Human-caused incidents', desc: 'Infrastructure & civic emergencies', icon: Radio },
];

const ROLE_CARDS: {
  role: UserRole;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  route: string;
}[] = [
  {
    role: 'citizen',
    title: 'Citizen Portal',
    desc: 'Report natural or human-caused emergencies, track live response status, and locate verified nearby hospitals & shelters.',
    icon: Users,
    accent: 'text-sky-600 bg-sky-50 border-sky-200',
    route: '/citizen/dashboard',
  },
  {
    role: 'hospital',
    title: 'Hospital Management',
    desc: 'Register medical facilities, update live bed/ICU/oxygen capacity, and accept incoming SDRF victim transfers.',
    icon: HeartPulse,
    accent: 'text-rose-600 bg-rose-50 border-rose-200',
    route: '/hospital/dashboard',
  },
  {
    role: 'shelter',
    title: 'Shelter, NGO & Govt Complex',
    desc: 'Unified relief portal supporting Rehabilitation Centers, NGOs, and Government Complexes for capacity & aid logistics.',
    icon: Home,
    accent: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    route: '/shelter/dashboard',
  },
  {
    role: 'responder',
    title: 'SDRF Responder Portal',
    desc: 'Receive dispatched missions, navigate hazard maps, register rescued victims, coordinate hospital handovers & SOS comms.',
    icon: Compass,
    accent: 'text-orange-600 bg-orange-50 border-orange-200',
    route: '/responder/dashboard',
  },
  {
    role: 'admin',
    title: 'System Admin Command',
    desc: 'Central operations control: verify incidents & orgs, manage RBAC, monitor 6 AI agents, broadcast alerts & export reports.',
    icon: ShieldCheck,
    accent: 'text-indigo-600 bg-indigo-50 border-indigo-200',
    route: '/admin/dashboard',
  },
];

export const LandingPage: React.FC = () => {
  const { alerts, hospitals, rehabCenters, ngos, govtComplexes, incidents } = useAegisStore();
  const { loginDemo } = useAuth();
  const navigate = useNavigate();

  const activeAlert = alerts.find((a) => a.active);

  const handleQuickRoleEnter = (role: UserRole, route: string) => {
    loginDemo(role);
    navigate(route);
  };

  return (
    <PublicLayout>
      {activeAlert && (
        <div className="bg-rose-700 text-white px-4 py-2.5 text-xs">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 animate-pulse" />
              <span className="font-bold uppercase tracking-wide">{activeAlert.title}:</span>
              <span className="text-rose-100 line-clamp-1">{activeAlert.message}</span>
            </div>
            <Link to="/citizen/services" className="underline font-semibold shrink-0 hover:text-white">
              View Safe Zones & Shelters
            </Link>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(37,99,235,0.28),_transparent_55%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20 relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold text-blue-300">
              <Cpu className="h-3.5 w-3.5" /> Multi-Agent AI-Powered Emergency Response Platform
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Coordinated Disaster Response Across <span className="text-blue-400">Citizens, Hospitals, Shelters & SDRF</span>
            </h1>
            <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
              AegisAI unifies real-time citizen emergency reporting, six specialized AI coordination agents, hospital
              trauma capacity, NGO/rehabilitation shelters, and State Disaster Response Force field operations in one
              auditable command ecosystem.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                variant="danger"
                size="lg"
                onClick={() => handleQuickRoleEnter('citizen', '/citizen/report')}
              >
                <AlertTriangle className="h-4 w-4" /> Report an Emergency Now
              </Button>
              <Link to="/login">
                <Button variant="primary" size="lg">
                  Select Portal & Sign In <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/ai-architecture">
                <Button variant="outline" size="lg" className="bg-white/5 border-white/20 text-white hover:bg-white/10">
                  <Cpu className="h-4 w-4" /> Explore 6-Agent AI Flow
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-white/10">
              <div>
                <p className="text-2xl font-bold text-white">{incidents.length}</p>
                <p className="text-xs text-slate-400">Pune Demo Incidents</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-400">{hospitals.length}</p>
                <p className="text-xs text-slate-400">Connected Hospitals</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-emerald-400">
                  {rehabCenters.length + ngos.length + govtComplexes.length}
                </p>
                <p className="text-xs text-slate-400">Shelters, NGOs & Complexes</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-amber-400">6 Agents</p>
                <p className="text-xs text-slate-400">Multi-Agent AI Core</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/15 bg-navy-900/90 p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                  Live Pune Operations Snapshot
                </span>
                <Badge tone="red">Prototype Active</Badge>
              </div>
              <div className="space-y-2.5">
                {incidents.slice(0, 3).map((inc) => (
                  <div key={inc.id} className="rounded-xl bg-white/5 border border-white/10 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono text-blue-300">{inc.reportCode}</span>
                      <SeverityBadge severity={inc.severity} />
                    </div>
                    <p className="text-sm font-semibold text-white mt-1 line-clamp-1">{inc.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {inc.area}, {inc.city} • Status: <span className="text-slate-200">{inc.status}</span>
                    </p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl bg-blue-600/15 border border-blue-400/25 p-3 text-xs text-blue-200">
                <strong>Instant Demo Access:</strong> Use the role cards below or visit{' '}
                <Link to="/login" className="underline font-semibold text-white">
                  Portal Login
                </Link>{' '}
                for pre-filled demo credentials across all 5 roles.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Role Selection Interface */}
      <section id="portals" className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <Badge tone="blue">5 Dedicated Role-Based Portals</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">
            Role-Specific Command & Field Portals
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Select a portal to inspect its dedicated dashboard, permissions, and cross-portal workflows — or sign in
            with demo credentials.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {ROLE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Card key={card.role} className="flex flex-col justify-between hover:border-blue-300 transition-all">
                <CardBody className="space-y-4">
                  <div className={`inline-flex rounded-xl border p-3 ${card.accent}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{card.title}</h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{card.desc}</p>
                  </div>
                </CardBody>
                <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between rounded-b-xl">
                  <Link to={`/login?role=${card.role}`} className="text-xs font-medium text-slate-600 hover:text-slate-900">
                    Sign-in screen
                  </Link>
                  <Button size="sm" onClick={() => handleQuickRoleEnter(card.role, card.route)}>
                    Enter Demo <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </Card>
            );
          })}

          <Card className="bg-gradient-to-br from-navy-900 to-navy-800 text-white border-navy-700 flex flex-col justify-between">
            <CardBody className="space-y-4">
              <div className="inline-flex rounded-xl bg-blue-500/20 border border-blue-400/30 p-3 text-blue-300">
                <Cpu className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold">Multi-Agent AI Architecture</h3>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                  Watch how all 6 specialized AI agents analyze incidents, verify capacity, optimize hazard-free
                  routes, and draft SDRF dispatch plans.
                </p>
              </div>
            </CardBody>
            <div className="px-5 py-3.5 bg-white/5 border-t border-white/10 flex justify-end rounded-b-xl">
              <Link to="/ai-architecture">
                <Button size="sm" variant="primary">
                  Open AI Visualizer <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>

      {/* How AegisAI Works + Multi-Agent AI */}
      <section id="how-it-works" className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="text-center max-w-2xl mx-auto">
            <Badge tone="green">End-to-End Orchestration</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">How AegisAI Works</h2>
            <p className="text-sm text-slate-600 mt-2">
              From citizen distress signal to verified rescue dispatch, victim medical handover, and relief shelter intake.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { step: '01', title: 'Citizen Reporting', text: 'Citizens submit natural or human-caused incident reports with GPS pin, severity, and photo evidence.' },
              { step: '02', title: '6-Agent AI Triage', text: 'Detection, Victim, Resource, Route, Coordination & Decision Support agents generate a structured response brief.' },
              { step: '03', title: 'Authority & SDRF Dispatch', text: 'System Admin verifies the incident and dispatches SDRF units with equipment and hazard-free routes.' },
              { step: '04', title: 'Hospital & Shelter Handover', text: 'Hospitals accept incoming victim transfers and update live bed/ICU capacity while shelters house evacuees.' },
            ].map((item) => (
              <div key={item.step} className="rounded-xl border border-slate-200 p-5 bg-slate-50/70">
                <span className="text-xs font-mono font-bold text-blue-600">STAGE {item.step}</span>
                <h3 className="text-sm font-bold text-slate-900 mt-1.5">{item.title}</h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>

          {/* Disaster Categories */}
          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-4">Supported Disaster & Emergency Categories</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {DISASTER_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                return (
                  <div key={cat.name} className="rounded-xl border border-slate-200 p-3.5 bg-white hover:border-blue-300 transition-colors">
                    <Icon className="h-5 w-5 text-blue-600 mb-2" />
                    <p className="text-xs font-bold text-slate-900">{cat.name}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{cat.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Participating Organizations & Helplines */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Participating Organizations (Pune Network)</h2>
          <p className="text-sm text-slate-600">
            All participating facilities operate on shared real-time prototype capacity records.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {hospitals.slice(0, 2).map((h) => (
              <div key={h.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <Badge tone="red">Hospital</Badge>
                  <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> {h.verificationStatus}
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-900 mt-2">{h.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {h.infrastructure.emergencyBedsAvailable} ER Beds • {h.infrastructure.icuBedsAvailable} ICU Open
                </p>
              </div>
            ))}
            {rehabCenters.slice(0, 1).map((r) => (
              <div key={r.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <Badge tone="amber">Rehabilitation Center</Badge>
                <p className="text-sm font-bold text-slate-900 mt-2">{r.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {r.totalCapacity - r.occupiedCapacity} / {r.totalCapacity} Shelter Spots Open
                </p>
              </div>
            ))}
            {ngos.slice(0, 1).map((n) => (
              <div key={n.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <Badge tone="green">NGO Relief Partner</Badge>
                <p className="text-sm font-bold text-slate-900 mt-2">{n.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {n.volunteers.length} Volunteers • {n.services.length} Active Services
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <Card>
            <CardBody className="space-y-3">
              <div className="flex items-center gap-2 text-rose-600">
                <PhoneCall className="h-5 w-5" />
                <h3 className="text-base font-bold text-slate-900">Emergency Assistance Helplines</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {EMERGENCY_HELPLINES.map((h) => (
                  <div key={h.service} className="py-2.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{h.service}</span>
                    <span className="font-mono font-bold text-slate-900">{h.number}</span>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        </div>
      </section>
    </PublicLayout>
  );
};
