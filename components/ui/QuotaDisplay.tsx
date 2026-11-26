'use client';

import { useState, useEffect } from 'react';
import { getQuotaManager } from '@/lib/quota';
import { DAILY_QUOTA } from '@/constants';

interface QuotaDisplayProps {
  showLabel?: boolean;
  showResetTime?: boolean;
}

export default function QuotaDisplay({ showLabel = true, showResetTime = true }: QuotaDisplayProps) {
  const [remaining, setRemaining] = useState(DAILY_QUOTA);
  const [resetTime, setResetTime] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const quotaManager = getQuotaManager();
    const refreshFromServer = async () => {
      try {
        const response = await fetch('/api/quota', { cache: 'no-store' });
        if (!response.ok) return;
        const state = await response.json();
        quotaManager.setQuotaState(state.remaining, state.resetAt);
        setRemaining(state.remaining);
        setResetTime(new Date(state.resetAt));
      } catch {
        setRemaining(quotaManager.getRemaining());
        setResetTime(quotaManager.getResetTime());
      } finally {
        setIsLoading(false);
      }
    };
    void refreshFromServer();

    const handleQuotaChanged = () => {
      setRemaining(quotaManager.getRemaining());
      setResetTime(quotaManager.getResetTime());
    };
    window.addEventListener('quota-state-changed', handleQuotaChanged);


    // Refresh quota every 30 seconds
    const interval = setInterval(() => {
      void refreshFromServer();
      const newRemaining = quotaManager.getRemaining();
      setRemaining(newRemaining);
      // Only update reset time if quota was reset
      if (newRemaining === DAILY_QUOTA) {
        setResetTime(quotaManager.getResetTime());
      }
    }, 30000);

    return () => { clearInterval(interval); window.removeEventListener('quota-state-changed', handleQuotaChanged); };
  }, []);

  const percentage = (remaining / DAILY_QUOTA) * 100;
  const isLow = remaining <= 2;
  const isExhausted = remaining === 0;

  // Format reset time as HH:MM
  const formattedResetTime = resetTime
    ? resetTime.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
    : '';

  return (
    <div className="flex items-center gap-2">
      {showLabel && (
        <span className="text-sm text-gray-600">Kuota AI:</span>
      )}
      <div className="flex items-center gap-2">
        <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              isExhausted
                ? 'bg-red-500'
                : isLow
                ? 'bg-amber-500'
                : 'bg-green-500'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <span
          className={`text-sm font-semibold ${
            isExhausted
              ? 'text-red-600'
              : isLow
              ? 'text-amber-600'
              : 'text-green-600'
          }`}
        >
          {isLoading ? '...' : `${remaining}/${DAILY_QUOTA}`}
        </span>
      </div>
      {showResetTime && isExhausted && !isLoading && (
        <span className="text-xs text-red-500">
          Reset: {formattedResetTime}
        </span>
      )}
    </div>
  );
}