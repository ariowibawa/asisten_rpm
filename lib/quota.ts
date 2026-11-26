import { DAILY_QUOTA, QUOTA_RESET_HOURS, STORAGE_KEYS } from '@/constants';
import { notifyStorageUnavailable } from '@/lib/client-notifications';

export class QuotaManager {
  private remaining!: number;
  private resetAt!: Date;

  constructor() {
    this.initializeFromStorage();
  }

  private initializeFromStorage(): void {
    if (typeof window === 'undefined') {
      this.remaining = DAILY_QUOTA;
      this.resetAt = new Date(Date.now() + QUOTA_RESET_HOURS * 60 * 60 * 1000);
      return;
    }

    let stored: string | null;
    try {
      stored = localStorage.getItem(STORAGE_KEYS.QUOTA);
    } catch {
      this.remaining = DAILY_QUOTA;
      this.resetAt = new Date(Date.now() + QUOTA_RESET_HOURS * 60 * 60 * 1000);
      notifyStorageUnavailable();
      return;
    }
    if (stored) {
      try {
        const data = JSON.parse(stored);
        this.remaining = data.remaining ?? DAILY_QUOTA;
        this.resetAt = new Date(data.resetAt);
        
        // Check if reset is needed
        if (new Date() > this.resetAt) {
          this.reset();
        }
      } catch {
        this.remaining = DAILY_QUOTA;
        this.resetAt = new Date(Date.now() + QUOTA_RESET_HOURS * 60 * 60 * 1000);
      }
    } else {
      this.remaining = DAILY_QUOTA;
      this.resetAt = new Date(Date.now() + QUOTA_RESET_HOURS * 60 * 60 * 1000);
    }
  }

  getRemaining(): number {
    this.checkAndReset();
    return this.remaining;
  }

  /**
   * Set remaining quota directly (used when server returns updated quota)
   */
  setRemaining(value: number): void {
    this.setQuotaState(value, this.resetAt);
  }

  setQuotaState(value: number, resetAt: Date | string): void {
    this.remaining = Math.min(DAILY_QUOTA, Math.max(0, value));
    const parsedResetAt = resetAt instanceof Date ? resetAt : new Date(resetAt);
    if (!Number.isNaN(parsedResetAt.getTime())) this.resetAt = parsedResetAt;
    this.saveToStorage();
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('quota-state-changed'));
  }

  decrement(): boolean {
    this.checkAndReset();
    if (this.remaining <= 0) {
      return false;
    }
    this.remaining -= 1;
    this.saveToStorage();
    return true;
  }

  checkAndReset(): void {
    if (new Date() > this.resetAt) {
      this.reset();
    }
  }

  reset(): void {
    this.remaining = DAILY_QUOTA;
    this.resetAt = new Date(Date.now() + QUOTA_RESET_HOURS * 60 * 60 * 1000);
    this.saveToStorage();
  }

  getResetTime(): Date {
    return this.resetAt;
  }

  private saveToStorage(): void {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEYS.QUOTA, JSON.stringify({
          remaining: this.remaining,
          resetAt: this.resetAt.toISOString(),
        }));
      } catch {
        notifyStorageUnavailable();
      }
    }
  }
}

// Singleton instance
let quotaManagerInstance: QuotaManager | null = null;

export function getQuotaManager(): QuotaManager {
  if (!quotaManagerInstance) {
    quotaManagerInstance = new QuotaManager();
  }
  return quotaManagerInstance;
}
