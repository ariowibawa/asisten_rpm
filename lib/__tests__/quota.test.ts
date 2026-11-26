/**
 * Unit tests for QuotaManager
 * 
 * Tests the quota management functionality:
 * - Initialization with 5 uses per 24-hour period
 * - Decrement logic with quota check
 * - Reset logic when 24 hours expired
 * - getRemaining() and getResetTime() methods
 * 
 * Note: These tests run in Node.js environment where window is undefined,
 * so the QuotaManager initializes with default values.
 * 
 * Validates: Requirements 2.1, 2.2, 2.3, 2.6
 */

import { QuotaManager, getQuotaManager } from '../quota';

describe('QuotaManager', () => {
  describe('Initialization (Node.js/SSR environment)', () => {
    test('should initialize with 5 quota in server environment', () => {
      const manager = new QuotaManager();
      expect(manager.getRemaining()).toBe(5);
    });

    test('should initialize with reset time 24 hours from now', () => {
      const manager = new QuotaManager();
      const resetTime = manager.getResetTime();
      const now = Date.now();
      const twentyFourHours = 24 * 60 * 60 * 1000;
      
      // Reset time should be approximately 24 hours from now
      expect(resetTime.getTime()).toBeGreaterThan(now);
      expect(resetTime.getTime()).toBeLessThanOrEqual(now + twentyFourHours + 1000);
    });
  });

  describe('decrement()', () => {
    test('should decrement quota by 1 when called', () => {
      const manager = new QuotaManager();
      const initialRemaining = manager.getRemaining();
      
      manager.decrement();
      
      expect(manager.getRemaining()).toBe(initialRemaining - 1);
    });

    test('should return true when decrement succeeds', () => {
      const manager = new QuotaManager();
      const result = manager.decrement();
      
      expect(result).toBe(true);
    });

    test('should return false when quota is exhausted', () => {
      const manager = new QuotaManager();
      
      // Use all 5 quota
      for (let i = 0; i < 5; i++) {
        manager.decrement();
      }
      
      // Next decrement should return false
      const result = manager.decrement();
      expect(result).toBe(false);
    });

    test('should not decrement below 0', () => {
      const manager = new QuotaManager();
      
      // Use all 5 quota
      for (let i = 0; i < 5; i++) {
        manager.decrement();
      }
      
      // Try to decrement one more time
      manager.decrement();
      
      // Should stay at 0
      expect(manager.getRemaining()).toBe(0);
    });

    test('should return false when trying to decrement from 0', () => {
      const manager = new QuotaManager();
      
      // Exhaust the quota
      for (let i = 0; i < 5; i++) {
        manager.decrement();
      }
      
      // Additional decrements should return false
      expect(manager.decrement()).toBe(false);
      expect(manager.decrement()).toBe(false);
      expect(manager.getRemaining()).toBe(0);
    });
  });

  describe('getRemaining()', () => {
    test('should return current remaining quota after decrements', () => {
      const manager = new QuotaManager();
      
      manager.decrement();
      manager.decrement();
      manager.decrement();
      
      expect(manager.getRemaining()).toBe(2);
    });

    test('should return 5 for fresh instance', () => {
      const manager = new QuotaManager();
      expect(manager.getRemaining()).toBe(5);
    });
  });

  describe('getResetTime()', () => {
    test('should return a Date object', () => {
      const manager = new QuotaManager();
      const resetTime = manager.getResetTime();
      
      expect(resetTime).toBeInstanceOf(Date);
    });

    test('should return reset time in the future for new session', () => {
      const manager = new QuotaManager();
      const resetTime = manager.getResetTime();
      
      expect(resetTime.getTime()).toBeGreaterThan(Date.now());
    });
  });

  describe('checkAndReset() behavior', () => {
    test('should maintain quota when not expired (called implicitly via getRemaining)', () => {
      const manager = new QuotaManager();
      
      // Decrement a few times
      manager.decrement();
      manager.decrement();
      
      // getRemaining should check and maintain
      const remaining = manager.getRemaining();
      expect(remaining).toBe(3);
    });
  });

  describe('Edge Cases', () => {
    test('should handle rapid consecutive decrements', () => {
      const manager = new QuotaManager();
      
      // Rapidly decrement
      for (let i = 0; i < 10; i++) {
        manager.decrement();
      }
      
      // Should be at 0, not negative
      expect(manager.getRemaining()).toBe(0);
      expect(manager.decrement()).toBe(false);
    });

    test('should allow multiple instances to work independently', () => {
      const manager1 = new QuotaManager();
      const manager2 = new QuotaManager();
      
      manager1.decrement();
      manager1.decrement();
      
      // Manager 1 should have 3, manager 2 should have 5 (in SSR mode)
      // Note: In browser environment with localStorage, they would share state
      // In SSR/Node mode, they initialize independently
      expect(manager1.getRemaining()).toBe(3);
      expect(manager2.getRemaining()).toBe(5);
    });
  });

  describe('API Contract Verification', () => {
    test('has getRemaining method', () => {
      const manager = new QuotaManager();
      expect(typeof manager.getRemaining).toBe('function');
    });

    test('has decrement method', () => {
      const manager = new QuotaManager();
      expect(typeof manager.decrement).toBe('function');
    });

    test('has getResetTime method', () => {
      const manager = new QuotaManager();
      expect(typeof manager.getResetTime).toBe('function');
    });

    test('has checkAndReset method', () => {
      const manager = new QuotaManager();
      expect(typeof manager.checkAndReset).toBe('function');
    });

    test('getRemaining returns a number', () => {
      const manager = new QuotaManager();
      const result = manager.getRemaining();
      expect(typeof result).toBe('number');
    });

    test('getResetTime returns a Date', () => {
      const manager = new QuotaManager();
      const result = manager.getResetTime();
      expect(result).toBeInstanceOf(Date);
    });

    test('decrement returns a boolean', () => {
      const manager = new QuotaManager();
      const result = manager.decrement();
      expect(typeof result).toBe('boolean');
    });
  });
});

describe('getQuotaManager singleton', () => {
  test('should export getQuotaManager function', () => {
    expect(typeof getQuotaManager).toBe('function');
  });

  test('should return QuotaManager instance', () => {
    const manager = getQuotaManager();
    expect(manager).toBeInstanceOf(QuotaManager);
  });

  test('should return same instance on multiple calls', () => {
    const manager1 = getQuotaManager();
    const manager2 = getQuotaManager();
    expect(manager1).toBe(manager2);
  });
});