import { useEffect } from 'react';
import { handleBack } from '../core/ui/back-button.ts';
import { onBackButton, sendToBackground } from '../platform/back.ts';

/** Gives the Android Back button the app's own rules. */
export function useBackButton(): void {
  useEffect(() => onBackButton(() => handleBack(() => void sendToBackground().catch(() => {}))), []);
}
