import { STORAGE_KEYS } from '@/constants';
import { notifyStorageUnavailable } from '@/lib/client-notifications';
import type { FormData, SemesterDocument } from '@/types';

export function saveFormData(data: FormData): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(STORAGE_KEYS.FORM_DATA, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save form data:', error);
    notifyStorageUnavailable();
  }
}

export function loadFormData(): FormData | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.FORM_DATA);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Failed to load form data:', error);
    notifyStorageUnavailable();
  }
  
  return null;
}

export function clearFormData(): void {
  if (typeof window === 'undefined') return;
  try { localStorage.removeItem(STORAGE_KEYS.FORM_DATA); } catch { notifyStorageUnavailable(); }
}

export function saveDocument(document: SemesterDocument): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(STORAGE_KEYS.DOCUMENT, JSON.stringify(document));
  } catch (error) {
    console.error('Failed to save document:', error);
    notifyStorageUnavailable();
  }
}

export function loadDocument(): SemesterDocument | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.DOCUMENT);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Failed to load document:', error);
    notifyStorageUnavailable();
  }
  
  return null;
}

export function clearDocument(): void {
  if (typeof window === 'undefined') return;
  try { localStorage.removeItem(STORAGE_KEYS.DOCUMENT); } catch { notifyStorageUnavailable(); }
}

export function isStorageAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  
  try {
    const testKey = '__storage_test__';
    localStorage.setItem(testKey, testKey);
    localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export function clearAllData(): void {
  if (typeof window === 'undefined') return;
  
  clearFormData();
  clearDocument();
  try {
    localStorage.removeItem(STORAGE_KEYS.SESSION_ID);
    localStorage.removeItem(STORAGE_KEYS.QUOTA);
  } catch {
    notifyStorageUnavailable();
  }
}
