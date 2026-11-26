export function notifyStorageUnavailable(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('app-storage-error'));
}
