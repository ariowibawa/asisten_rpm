'use client';

import { useState, useEffect, useCallback } from 'react';
import { getQuotaManager } from './quota';
import { DAILY_QUOTA } from '@/constants';

export interface UseQuotaResult {
  /** Whether the user can use AI features (quota > 0) */
  canUseAI: boolean;
  /** Remaining quota count */
  remainingQuota: number;
  /** Reset time as Date object */
  resetTime: Date | null;
  /** Formatted reset time string (HH:MM) */
  formattedResetTime: string;
  /** Whether quota is exhausted */
  isExhausted: boolean;
  /** Whether quota is low (≤ 2) */
  isLow: boolean;
  /** Refresh quota state manually */
  refresh: () => void;
  /** Decrement quota (returns false if no quota available) */
  decrement: () => boolean;
}

export function useQuota(): UseQuotaResult {
  const [remainingQuota, setRemainingQuota] = useState(DAILY_QUOTA);
  const [resetTime, setResetTime] = useState<Date | null>(null);

  // Initialize quota state from client storage on mount
  useEffect(() => {
    const manager = getQuotaManager();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRemainingQuota(manager.getRemaining());
    setResetTime(manager.getResetTime());
  }, []);

  // Refresh quota from storage
  const refresh = useCallback(() => {
    const manager = getQuotaManager();
    setRemainingQuota(manager.getRemaining());
    setResetTime(manager.getResetTime());
  }, []);

  // Decrement quota (for use before API calls)
  const decrement = useCallback(() => {
    const manager = getQuotaManager();
    const success = manager.decrement();
    setRemainingQuota(manager.getRemaining());
    setResetTime(manager.getResetTime());
    return success;
  }, []);

  // Set up interval to refresh quota periodically
  useEffect(() => {
    const interval = setInterval(() => {
      refresh();
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, [refresh]);

  // Format reset time as HH:MM
  const formattedResetTime = resetTime 
    ? resetTime.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
    : '--:--';

  return {
    canUseAI: remainingQuota > 0,
    remainingQuota,
    resetTime,
    formattedResetTime,
    isExhausted: remainingQuota === 0,
    isLow: remainingQuota <= 2,
    refresh,
    decrement,
  };
}