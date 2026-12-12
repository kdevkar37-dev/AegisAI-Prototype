import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Building2,
  Compass,
  HeartPulse,
  Home,
  KeyRound,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { DEMO_CREDENTIALS } from '@/data/mockUsers';
import { Badge, Button, Card, CardBody, Input } from '@/components/common/UI';
import { ShelterSubtype, UserRole } from '@/types';
import { cn } from '@/utils/cn';

const ROLE_TABS: {
  role: UserRole;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { role: 'citizen', label: 'Citizen', icon: Users },
  { role: 'hospital', label: 'Hospital', icon: HeartPulse },
  { role: 'shelter', label: 'Shelter', icon: Home },
  { role: 'responder', label: 'SDRF', icon: Compass },
  { role: 'admin', label: 'Admin', icon: ShieldCheck },
];

const ROUTE_BY_ROLE: Record<UserRole, string> = {
  citizen: '/citizen/dashboard',
  hospital: '/hospital/dashboard',
  shelter: '/shelter/dashboard',
  admin: '/admin/dashboard',
  responder: '/responder/dashboard',
};

export const LoginPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialRole = (searchParams.get('role') as UserRole) || 'citizen';

  const [selectedRole, setSelectedRole] = useState<UserRole>(
    ['citizen', 'hospital', 'shelter', 'admin', 'responder'].includes(initialRole) ? initialRole : 'citizen'
  );
  const [shelterSubtype, setShelterSubtype] = useState<ShelterSubtype>('rehab');
  const [email, setEmail] = useState('citizen@aegisai.in');
  const [password, setPassword] = useState('Citizen@123');
  const [error, setError] = useState('');

  const { login, loginDemo } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const applyDemoPreset = (role: UserRole, subtype?: ShelterSubtype) => {
    setSelectedRole(role);
    if (subtype) setShelterSubtype(subtype);
    const preset = DEMO_CREDENTIALS.find(
      (c) => c.role === role && (!subtype || c.shelterSubtype === subtype)
    );
    if (preset) {
      setEmail(preset.email);
      setPassword(preset.password);
      setError('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = login(
      email,
      password,
      selectedRole,
      selectedRole === 'shelter' ? shelterSubtype : undefined
    );
    if (!res.ok || !res.user) {
      setError(res.error || 'Authentication failed');
      return;
    }
    toast({
      title: `Welcome, ${res.user.name}`,
      description: `Signed in to ${selectedRole.toUpperCase()} portal.`,
      variant: 'success',
    });
    navigate(ROUTE_BY_ROLE[res.user.role]);
  };

  const handleOneClickDemo = (role: UserRole, subtype?: ShelterSubtype) => {
    const user = loginDemo(role, subtype);
    if (user) {
      toast({
        title: `Demo Session Active`,
        description: `Signed in as ${user.name} (${role}${subtype ? ` / ${subtype}` : ''}).`,
        variant: 'success',
      });
      navigate(ROUTE_BY_ROLE[role]);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Login Form */}
        <div className="lg:col-span-6">
          <Card>
            <CardBody className="p-6 space-y-5">
              <div>
                <Badge tone="blue">Unified Role-Based Authentication</Badge>
                <h1 className="text-xl font-bold text-slate-900 mt-2">Sign In to AegisAI Portal</h1>
                <p className="text-xs text-slate-500 mt-1">
                  Select your role portal below. Each role unlocks a distinct dashboard and RBAC permission set.
                </p>
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {ROLE_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = selectedRole === tab.role;
                  return (
                    <button
                      key={tab.role}
                      type="button"
                      onClick={() => applyDemoPreset(tab.role, tab.role === 'shelter' ? shelterSubtype : undefined)}
                      className={cn(
                        'flex flex-col items-center justify-center gap-1 rounded-xl border py-2.5 px-1 text-[11px] font-semibold transition-all',
                        active
                          ? 'bg-navy-900 text-white border-navy-900 shadow-xs'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {selectedRole === 'shelter' && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                  <p className="text-xs font-semibold text-slate-700">Shelter Organization Subtype</p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'rehab' as const, label: 'Rehab Center' },
                      { id: 'ngo' as const, label: 'NGO Partner' },
                      { id: 'govt' as const, label: 'Govt Complex' },
                    ].map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => applyDemoPreset('shelter', sub.id)}
                        className={cn(
                          'rounded-lg border py-2 px-2 text-xs font-medium transition-colors',
                          shelterSubtype === sub.id
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                        )}
                      >
                        {sub.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Portal Email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter demo email"
                />
                <Input
                  label="Password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                />
                {error && (
                  <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700 font-medium">
                    {error}
                  </div>
                )}
                <Button type="submit" className="w-full" size="lg">
                  <KeyRound className="h-4 w-4" /> Sign In to {selectedRole.toUpperCase()} Portal
                </Button>
              </form>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                <span>New organization or citizen?</span>
                <Link to="/register" className="font-semibold text-blue-600 hover:underline">
                  Create Account / Register Org
                </Link>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Visible Demo Credentials Matrix */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Demo Login Credentials (All 5 Portals)</h2>
              <p className="text-xs text-slate-500">Click any card to sign in immediately or pre-fill the form.</p>
            </div>
            <UserCheck className="h-5 w-5 text-blue-600" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DEMO_CREDENTIALS.map((cred) => (
              <div
                key={`${cred.role}-${cred.shelterSubtype || 'main'}`}
                className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs hover:border-blue-300 transition-all flex flex-col justify-between gap-2.5"
              >
                <div>
                  <span className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${cred.badgeColor}`}>
                    {cred.label}
                  </span>
                  <p className="text-[11px] text-slate-600 mt-1.5">{cred.subtitle}</p>
                  <div className="mt-2 rounded-lg bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] text-slate-700 space-y-0.5">
                    <div>Email: {cred.email}</div>
                    <div>Pass: {cred.password}</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => applyDemoPreset(cred.role, cred.shelterSubtype)}
                  >
                    Fill
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={() => handleOneClickDemo(cred.role, cred.shelterSubtype)}
                  >
                    Instant Login
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
            <Building2 className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <strong>Note on Shelter Management:</strong> Rehabilitation Centers, NGOs, and Government Complexes are
              three organization subtypes inside the Shelter Management Portal, each with dedicated registration &
              dashboards.
            </span>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};
