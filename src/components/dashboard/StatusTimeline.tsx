import React from 'react';
import { CheckCircle2, Circle, XCircle } from 'lucide-react';
import { cn } from '@/utils/cn';

export const StatusTimeline: React.FC<{
  stages: string[];
  currentStage: string;
  rejected?: boolean;
}> = ({ stages, currentStage, rejected }) => {
  const currentIdx = stages.indexOf(currentStage);

  return (
    <div className="flex items-center justify-between gap-1 overflow-x-auto py-2">
      {stages.map((stage, idx) => {
        const done = !rejected && currentIdx >= idx;
        const isCurrent = currentStage === stage;
        return (
          <React.Fragment key={stage}>
            <div className="flex flex-col items-center min-w-[80px] text-center">
              <div
                className={cn(
                  'h-7 w-7 rounded-full flex items-center justify-center border text-xs font-semibold',
                  rejected && isCurrent
                    ? 'bg-rose-100 border-rose-300 text-rose-700'
                    : done
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-white border-slate-300 text-slate-400'
                )}
              >
                {rejected && isCurrent ? (
                  <XCircle className="h-4 w-4" />
                ) : done ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <Circle className="h-3.5 w-3.5" />
                )}
              </div>
              <span
                className={cn(
                  'mt-1.5 text-[11px] leading-tight font-medium',
                  isCurrent ? 'text-slate-900 font-semibold' : done ? 'text-emerald-700' : 'text-slate-400'
                )}
              >
                {stage}
              </span>
            </div>
            {idx < stages.length - 1 && (
              <div
                className={cn(
                  'h-0.5 flex-1 min-w-[18px] -mt-5',
                  !rejected && currentIdx > idx ? 'bg-emerald-500' : 'bg-slate-200'
                )}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
