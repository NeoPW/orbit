import { useState } from 'react';
import { useServices } from '../../../app/services.ts';
import { useToday } from '../../../core/dates/today.ts';
import { useMessages } from '../../../core/ui/messages/MessageProvider.tsx';
import { hasExampleData, loadExampleData } from '../data/example-data.ts';

/** Loading the example data, once. */
export function useExampleData() {
  const { db } = useServices();
  const today = useToday();
  const messages = useMessages();
  const [busy, setBusy] = useState(false);

  async function load() {
    setBusy(true);
    try {
      if (await hasExampleData(db)) {
        messages.show({ text: 'The example data is already loaded', kind: 'info' });
        return;
      }
      await loadExampleData(db, () => new Date(), today);
      messages.show({ text: 'Example data loaded' });
    } finally {
      setBusy(false);
    }
  }

  return { busy, load };
}
