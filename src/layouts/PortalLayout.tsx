import React, { useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BedDouble,
  Bell,
  Building2,
  ClipboardCheck,
  Compass,
  Cpu,
  DatabaseBackup,
  FileText,
  Flame,
  HeartPulse,
  History,
  Home,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  Menu,
  MessageSquare,
  Package,
  Radio,
  RotateCcw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Truck,
  UserCheck,
  UserCog,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { AegisLogo } from './PublicLayout';
import { DemoWalkthroughDrawer } from '@/components/common/DemoWalkthroughDrawer';
import { cn } from '@/utils/cn';
import { formatRelativeTime } from '@/utils/formatters';
import { UserRole } from '@/types';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
}

export const PortalLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, logout, switchShelterSubtype } = useAuth();
  const { notifications, markNotificationRead, resetDemoData, systemConfig } = useAegisStore();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [walkthroughOpen, setWalkthroughOpen] = useState(false);

  const role: UserRole = currentUser?.role || 'citizen';

  const navItems: NavItem[] = useMemo(() => {
    switch (role) {
      case 'citizen':
        return [
          { label: 'Citizen Dashboard', to: '/citizen/dashboard', icon: LayoutDashboard },
          { label: 'Report Disaster', to: '/citizen/report', icon: AlertTriangle },
          { label: 'Human-Caused Incident', to: '/citizen/report-human', icon: Flame },
          { label: 'Track My Reports', to: '/citizen/reports', icon: ClipboardCheck },
          { label: 'Nearby Services & Map', to: '/citizen/services', icon: MapIcon },
          { label: 'AI Workflow View', to: '/ai-architecture', icon: Cpu },
          { label: 'My Profile', to: '/citizen/profile', icon: UserCog },
        ];
      case 'hospital':
        return [
          { label: 'Hospital Dashboard', to: '/hospital/dashboard', icon: LayoutDashboard },
          { label: 'Beds & Infrastructure', to: '/hospital/infrastructure', icon: BedDouble },
          { label: 'Patient Transfers', to: '/hospital/patients', icon: HeartPulse },
          { label: 'Disaster Response', to: '/hospital/disaster-response', icon: ShieldAlert },
          { label: 'Registration & Docs', to: '/hospital/register', icon: FileText },
          { label: 'Hospital Profile', to: '/hospital/profile', icon: Building2 },
          { label: 'AI Workflow View', to: '/ai-architecture', icon: Cpu },
        ];
      case 'shelter':
        return [
          { label: 'Shelter Dashboard', to: '/shelter/dashboard', icon: LayoutDashboard },
          { label: 'Operations & Residents', to: '/shelter/operations', icon: Users },
          { label: 'Supplies & Inventory', to: '/shelter/inventory', icon: Package },
          { label: 'Relief Requests', to: '/shelter/requests', icon: ClipboardCheck },
          { label: 'Organization Registration', to: '/shelter/register', icon: FileText },
          { label: 'Organization Profile', to: '/shelter/profile', icon: Home },
          { label: 'AI Workflow View', to: '/ai-architecture', icon: Cpu },
        ];
      case 'admin':
        return [
          { label: 'Command Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
          { label: 'Disaster & Incidents', to: '/admin/incidents', icon: ShieldAlert },
          { label: 'Organizations', to: '/admin/organizations', icon: Building2 },
          { label: 'Users & RBAC', to: '/admin/users', icon: UserCheck },
          { label: 'Teams & Resources', to: '/admin/resources', icon: Truck },
          { label: 'AI Agent Centre', to: '/admin/ai-agents', icon: Cpu },
          { label: 'AI Architecture Visual', to: '/ai-architecture', icon: Sparkles },
          { label: 'Alerts & Broadcasts', to: '/admin/alerts', icon: Bell },
          { label: 'Reports & Analytics', to: '/admin/reports', icon: BarChart3 },
          { label: 'System Health', to: '/admin/health', icon: Activity },
          { label: 'Security & Audit Logs', to: '/admin/audit-logs', icon: FileText },
          { label: 'Backup & Recovery', to: '/admin/backup', icon: DatabaseBackup },
          { label: 'System Configuration', to: '/admin/config', icon: Settings },
        ];
      case 'responder':
        return [
          { label: 'SDRF Field Dashboard', to: '/responder/dashboard', icon: LayoutDashboard },
          { label: 'Rescue Missions', to: '/responder/missions', icon: Compass },
          { label: 'Tactical Map & Nav', to: '/responder/map', icon: MapIcon },
          { label: 'Victim Management', to: '/responder/victims', icon: Users },
          { label: 'Medical & Hospitals', to: '/responder/medical', icon: HeartPulse },
          { label: 'Field Situation Reports', to: '/responder/field-reports', icon: FileText },
          { label: 'Equipment & Gear', to: '/responder/equipment', icon: Wrench },
          { label: 'Emergency Comms & SOS', to: '/responder/comms', icon: Radio },
          { label: 'Team Management', to: '/responder/team', icon: UserCheck },
          { label: 'AI Rescue Assistant', to: '/responder/ai-assistant', icon: MessageSquare },
          { label: 'Training & SOPs', to: '/responder/training', icon: ShieldCheck },
          { label: 'Mission History', to: '/responder/history', icon: History },
        ];
    }
  }, [role]);

  const roleNotifications = notifications.filter((n) => !n.targetRole || n.targetRole === role);
  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  const roleLabelMap: Record<UserRole, string> = {
    citizen: 'Citizen Portal',
    hospital: 'Hospital Management',
    shelter:
      currentUser?.shelterSubtype === 'ngo'
        ? 'Shelter • NGO Partner'
        : currentUser?.shelterSubtype === 'govt'
        ? 'Shelter • Govt Complex'
        : 'Shelter • Rehab Center',
    admin: 'System Admin Command',
    responder: 'SDRF Field Responder',
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-200">
      <div className="px-4 h-16 flex items-center justify-between border-b border-white/10">
        <AegisLogo light />
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1 rounded text-slate-400 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 py-3 border-b border-white/10 bg-navy-950/50">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-400">Active Role</p>
        <p className="text-xs font-semibold text-white mt-0.5 truncate">{roleLabelMap[role]}</p>
        {role === 'shelter' && (
          <div className="mt-2 grid grid-cols-3 gap-1">
            {(['rehab', 'ngo', 'govt'] as const).map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => {
                  switchShelterSubtype(sub);
                  navigate('/shelter/dashboard');
                }}
                className={cn(
                  'rounded py-1 text-[10px] font-semibold uppercase transition-colors',
                  currentUser?.shelterSubtype === sub
                    ? 'bg-blue-600 text-white'
                    : 'bg-white/10 text-slate-300 hover:bg-white/20'
                )}
              >
                {sub}
              </button>
            ))}
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-colors',
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-2">
        <div className="rounded-lg bg-white/5 p-2.5">
          <p className="text-xs font-semibold text-white truncate">{currentUser?.name}</p>
          <p className="text-[11px] text-slate-400 truncate">{currentUser?.email}</p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/login"
            className="flex-1 text-center rounded-lg bg-white/10 hover:bg-white/20 py-1.5 text-[11px] font-medium text-slate-200"
          >
            Switch Role
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-rose-600/90 hover:bg-rose-600 px-3 py-1.5 text-[11px] font-medium text-white"
          >
            <LogOut className="h-3.5 w-3.5" /> Exit
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-[8000] lg:hidden flex">
          <div className="w-72 h-full">{sidebarContent}</div>
          <div className="flex-1 bg-slate-950/60" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        {systemConfig.maintenanceMode && (
          <div className="bg-amber-500 text-slate-950 text-xs font-semibold px-4 py-1.5 text-center">
            MAINTENANCE MODE ACTIVE — System configuration flag enabled by System Admin.
          </div>
        )}

        <header className="sticky top-0 z-40 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-slate-900">{currentUser?.organizationName || 'AegisAI Pune Regional Hub'}</p>
              <p className="text-[11px] text-slate-500">Pune & Maharashtra Disaster Coordination Prototype</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setWalkthroughOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Demo Scenario Guide</span>
              <span className="sm:hidden">Demo</span>
            </button>

            <button
              type="button"
              onClick={() => {
                resetDemoData();
                toast({
                  title: 'Demo Data Reset',
                  description: 'All incidents, hospitals, shelters, and missions restored.',
                  variant: 'info',
                });
              }}
              title="Reset Demo Data"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Reset</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-[16px] rounded-full bg-rose-600 text-[10px] font-bold text-white flex items-center justify-center px-1">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900">Notifications ({unreadCount} unread)</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-slate-400 hover:text-slate-600"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {roleNotifications.length === 0 ? (
                      <p className="p-4 text-xs text-slate-500 text-center">No notifications yet.</p>
                    ) : (
                      roleNotifications.slice(0, 8).map((n) => (
                        <div
                          key={n.id}
                          onClick={() => {
                            markNotificationRead(n.id);
                            if (n.link) navigate(n.link);
                            setNotifOpen(false);
                          }}
                          className={cn('p-3 cursor-pointer hover:bg-slate-50', !n.read && 'bg-blue-50/40')}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                            <span className="text-[10px] text-slate-400 shrink-0">{formatRelativeTime(n.createdAt)}</span>
                          </div>
                          <p className="text-[11px] text-slate-600 mt-0.5">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>

      <DemoWalkthroughDrawer open={walkthroughOpen} onClose={() => setWalkthroughOpen(false)} />
    </div>
  );
};
