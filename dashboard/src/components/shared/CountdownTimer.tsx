import { getCountdownSeconds } from '../../lib/utils';
import { useEffect, useState } from 'react';
import clsx from 'clsx';

interface CountdownTimerProps {
  deadline: string;
  severity?: number;
  compact?: boolean;
}

export function CountdownTimer({ deadline, severity = 3, compact = false }: CountdownTimerProps) {
  const [secs, setSecs] = useState(() => getCountdownSeconds(deadline));

  useEffect(() => {
    const interval = setInterval(() => setSecs(getCountdownSeconds(deadline)), 1000);
    return () => clearInterval(interval);
  }, [deadline]);

  const isExpired = secs === 0;
  const isUrgent = secs < 20 && !isExpired;
  const isCritical = severity >= 5;
  const mins = Math.floor(secs / 60);
  const seconds = secs % 60;
  const display = `${String(mins).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  if (compact) {
    return (
      <span className={clsx('font-mono text-xs font-bold px-2 py-0.5 rounded-md',
        isExpired ? 'bg-red-500/20 text-red-400 animate-pulse' :
        isUrgent ? 'bg-orange-500/20 text-orange-400 animate-pulse' :
        'bg-slate-500/10 text-slate-400')}>
        {isExpired ? 'OVERDUE' : display}
      </span>
    );
  }

  return (
    <div className={clsx('flex items-center gap-2 px-3 py-2 rounded-lg',
      isExpired ? 'bg-red-500/15 border border-red-500/30' :
      isUrgent ? 'bg-orange-500/10 border border-orange-500/25' :
      'bg-slate-500/10 border border-white/5')}>
      <div className={clsx('w-2 h-2 rounded-full',
        isExpired ? 'bg-red-500 animate-ping' : isUrgent ? 'bg-orange-400 animate-pulse' :
        isCritical ? 'bg-red-400 animate-pulse' : 'bg-slate-500')} />
      <span className={clsx('font-mono font-bold text-sm',
        isExpired ? 'text-red-400' : isUrgent ? 'text-orange-400' :
        isCritical ? 'text-red-300' : 'text-slate-300')}>
        {isExpired ? '⚠ OVERDUE' : display}
      </span>
      <span className="text-xs text-slate-500">{isExpired ? 'Escalation triggered' : 'until escalation'}</span>
    </div>
  );
}
