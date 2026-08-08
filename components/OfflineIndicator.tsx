import React, { useEffect, useState } from 'react';
import { Wifi, WifiOff, Sparkles } from 'lucide-react';
import { fetchAiHealth, isOfflineMode } from '../services/ai';

export const OfflineIndicator: React.FC = () => {
  const [label, setLabel] = useState<string>('Connecting…');
  const [tone, setTone] = useState<'amber' | 'emerald' | 'slate'>('slate');
  const forcedMock = isOfflineMode();

  useEffect(() => {
    let cancelled = false;
    fetchAiHealth().then((health) => {
      if (cancelled) return;
      if (forcedMock) {
        setLabel('Fixture mode');
        setTone('amber');
        return;
      }
      if (!health) {
        setLabel('API offline');
        setTone('amber');
        return;
      }
      if (health.liveAiEnabled) {
        setLabel('AI connected');
        setTone('emerald');
        return;
      }
      setLabel('Fixture API');
      setTone('amber');
    });
    return () => { cancelled = true; };
  }, [forcedMock]);

  const border =
    tone === 'emerald'
      ? 'border-emerald-500/20 text-emerald-400/90'
      : tone === 'amber'
        ? 'border-amber-500/20 text-amber-400/90'
        : 'border-white/10 text-slate-500';

  return (
    <div
      className={`fixed bottom-4 right-4 z-[100] flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/70 backdrop-blur border text-[10px] uppercase tracking-widest pointer-events-none ${border}`}
      title="Phase 0 defaults to non-billable fixtures. Live AI requires AETHERWORLD_ALLOW_BILLABLE_AI=true."
    >
      {tone === 'emerald' ? <Sparkles size={12} /> : tone === 'amber' ? <WifiOff size={12} /> : <Wifi size={12} className="animate-pulse" />}
      <span>{forcedMock ? 'Fixture mode' : label}</span>
    </div>
  );
};
