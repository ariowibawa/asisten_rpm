import { STORAGE_KEYS } from '@/constants';
import type { Session } from '@/types';

/**
 * Session Manager - Handles device session tracking for quota management
 * Requirements: 2.4, 2.5
 */

// Generate a unique session ID with timestamp and random component
export function generateSessionId(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 15);
  return `session_${timestamp}_${randomPart}`;
}

// Get existing session or create new one
export function getSessionId(): string {
  if (typeof window === 'undefined') {
    return generateSessionId();
  }

  let sessionId = localStorage.getItem(STORAGE_KEYS.SESSION_ID);
  
  if (!sessionId) {
    sessionId = generateSessionId();
    localStorage.setItem(STORAGE_KEYS.SESSION_ID, sessionId);
    
    // Initialize session metadata
    const now = new Date();
    const sessionData: Session = {
      id: sessionId,
      createdAt: now,
      lastActive: now,
    };
    localStorage.setItem(STORAGE_KEYS.SESSION_DATA, JSON.stringify(sessionData));
  }
  
  return sessionId;
}

// Get full session data with timestamps
export function getSession(): Session | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const sessionData = localStorage.getItem(STORAGE_KEYS.SESSION_DATA);
  if (!sessionData) {
    return null;
  }

  try {
    const parsed = JSON.parse(sessionData);
    return {
      ...parsed,
      createdAt: new Date(parsed.createdAt),
      lastActive: new Date(parsed.lastActive),
    };
  } catch {
    return null;
  }
}

// Update last active timestamp
export function updateLastActive(): void {
  if (typeof window === 'undefined') {
    return;
  }

  const session = getSession();
  if (session) {
    session.lastActive = new Date();
    localStorage.setItem(STORAGE_KEYS.SESSION_DATA, JSON.stringify(session));
  }
}

// Check if session exists and is valid
export function isSessionValid(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  
  const sessionId = localStorage.getItem(STORAGE_KEYS.SESSION_ID);
  return !!sessionId && sessionId.startsWith('session_');
}

// Get session creation timestamp
export function getSessionCreatedAt(): Date | null {
  const session = getSession();
  return session?.createdAt ?? null;
}

// Get last active timestamp
export function getSessionLastActive(): Date | null {
  const session = getSession();
  return session?.lastActive ?? null;
}

// Clear all session data including quota, form data, and document
export function clearSession(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEYS.SESSION_ID);
    localStorage.removeItem(STORAGE_KEYS.SESSION_DATA);
    localStorage.removeItem(STORAGE_KEYS.QUOTA);
    localStorage.removeItem(STORAGE_KEYS.FORM_DATA);
    localStorage.removeItem(STORAGE_KEYS.DOCUMENT);
  }
}

// Initialize session - call on app start
export function initializeSession(): Session {
  getSessionId(); // Ensures session exists
  updateLastActive();
  return getSession()!;
}

// Restore session from localStorage - for session persistence across page reloads
export function restoreSession(): Session | null {
  const session = getSession();
  if (session) {
    // Update last active to reflect restoration
    updateLastActive();
  }
  return session;
}