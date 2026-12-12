import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';

export const MultiStepStepper: React.FC<{
  steps: string[];
  currentStep: number;
  onSelectStep?: (idx: number) => void;
}> = ({ steps, currentStep, onSelectStep }) => (
  <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-5 border-b border-slate-200">
    {steps.map((label, idx) => {
      const done = idx < currentStep;
      const active = idx === currentStep;
      return (
        <button
          key={label}
          type="button"
          onClick={() => onSelectStep && onSelectStep(idx)}
          className={cn(
            'flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
            active
              ? 'bg-blue-600 text-white shadow-xs'
              : done
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          )}
        >
          <span
            className={cn(
              'h-5 w-5 rounded-full flex items-center justify-center text-[11px] font-bold',
              active ? 'bg-white text-blue-600' : done ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'
            )}
          >
            {done ? <Check className="h-3 w-3" /> : idx + 1}
          </span>
          <span>{label}</span>
        </button>
      );
    })}
  </div>
);
