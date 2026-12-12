import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertTriangle, Cpu, LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/utils/cn';

export const AegisLogo: React.FC<{ light?: boolean }> = ({ light }) => (
  <Link to="/" className="inline-flex items-center gap-2.5 group">
    <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-sm">
      <ShieldCheck className="h-5 w-5" />
    </div>
    <div className="leading-tight">
      <span className={cn('text-base font-extrabold tracking-tight block', light ? 'text-white' : 'text-slate-900')}>
        Aegis<span className="text-blue-500">AI</span>
      </span>
      <span className={cn('text-[10px] font-medium uppercase tracking-wider block', light ? 'text-slate-300' : 'text-slate-500')}>
        Emergency Command
      </span>
    </div>
  </Link>
);

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, currentUser } = useAuth();
  const location = useLocation();

  const dashboardHref =
    currentUser?.role === 'citizen'
      ? '/citizen/dashboard'
      : currentUser?.role === 'hospital'
      ? '/hospital/dashboard'
      : currentUser?.role === 'shelter'
      ? '/shelter/dashboard'
      : currentUser?.role === 'admin'
      ? '/admin/dashboard'
      : currentUser?.role === 'responder'
      ? '/responder/dashboard'
      : '/login';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <AegisLogo />
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link
              to="/"
              className={cn('hover:text-blue-600 transition-colors', location.pathname === '/' && 'text-blue-600 font-semibold')}
            >
              Overview
            </Link>
            <a href="/#how-it-works" className="hover:text-blue-600 transition-colors">
              How It Works
            </a>
            <Link
              to="/ai-architecture"
              className={cn(
                'inline-flex items-center gap-1.5 hover:text-blue-600 transition-colors',
                location.pathname === '/ai-architecture' && 'text-blue-600 font-semibold'
              )}
            >
              <Cpu className="h-4 w-4" /> Multi-Agent AI
            </Link>
            <a href="/#portals" className="hover:text-blue-600 transition-colors">
              Portals
            </a>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link
              to="/citizen/report"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700 shadow-xs transition-colors"
            >
              <AlertTriangle className="h-3.5 w-3.5" /> Report Emergency
            </Link>
            <Link
              to={isAuthenticated ? dashboardHref : '/login'}
              className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 transition-colors"
            >
              <LogIn className="h-3.5 w-3.5" />
              {isAuthenticated ? 'Open My Portal' : 'Portal Login'}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-navy-950 text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
          <div className="space-y-3">
            <AegisLogo light />
            <p className="text-slate-400 leading-relaxed">
              Multi-Agent AI-Powered Emergency Response & Disaster Management System connecting citizens, hospitals,
              shelters, NGOs, disaster authorities, and SDRF rescue units.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Access Portals</h4>
            <ul className="space-y-2 text-slate-400">
              <li><Link to="/login?role=citizen" className="hover:text-white">Citizen Emergency Portal</Link></li>
              <li><Link to="/login?role=hospital" className="hover:text-white">Hospital Management Portal</Link></li>
              <li><Link to="/login?role=shelter" className="hover:text-white">Shelter / NGO / Govt Complex</Link></li>
              <li><Link to="/login?role=responder" className="hover:text-white">SDRF Field Responder</Link></li>
              <li><Link to="/login?role=admin" className="hover:text-white">System Admin Command</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Emergency Helplines (Demo)</h4>
            <ul className="space-y-2 text-slate-400">
              <li>National Emergency: <strong className="text-white">112</strong></li>
              <li>Pune Disaster Control: <strong className="text-white">020-25501269</strong></li>
              <li>SDRF Control Room: <strong className="text-white">1070</strong></li>
              <li>Medical Ambulance: <strong className="text-white">108</strong></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Prototype Command Desk</h4>
            <p className="text-slate-400">Pune Regional Operations Center, Council Hall Sector, Pune, Maharashtra 411001</p>
            <p className="text-slate-400 mt-2">command@aegisai.in • +91 20 2612 0000</p>
            <p className="text-[11px] text-amber-300/90 mt-3">
              BE Final-Year Engineering Prototype — All data & AI agent workflows are simulated locally.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
