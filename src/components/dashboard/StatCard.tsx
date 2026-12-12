import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  tone?: 'blue' | 'red' | 'orange' | 'green' | 'slate' | 'indigo';
  trend?: string;
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'blue',
  trend,
  onClick,
}) => {
  const iconColors = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    red: 'bg-rose-50 text-rose-600 border-rose-100',
    orange: 'bg-orange-50 text-orange-600 border-orange-100',
    green: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        'rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm transition-all',
        onClick && 'cursor-pointer hover:border-blue-300 hover:shadow-md'
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 truncate">{title}</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 tracking-tight">{value}</p>
        </div>
        <div className={cn('rounded-xl border p-2.5 shrink-0', iconColors[tone])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {(subtitle || trend) && (
        <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
          {subtitle && <span className="text-slate-500 truncate">{subtitle}</span>}
          {trend && <span className="font-medium text-emerald-600 shrink-0">{trend}</span>}
        </div>
      )}
    </div>
  );
};
