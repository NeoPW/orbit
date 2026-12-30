import { Palette } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useServices } from '../../../app/services.ts';
import { Button } from '../../../core/ui/components/Button.tsx';
import { ConfirmDialog } from '../../../core/ui/components/ConfirmDialog.tsx';
import { useMessages } from '../../../core/ui/messages/MessageProvider.tsx';
import { spreadAllColors } from '../data/spread-colours.ts';
import styles from './SettingsScreen.module.css';

const clock = () => new Date();

/** "Spread colours": after a confirmation, gives active projects, active goals and areas well-separated colours. */
export function SpreadColours({ trigger }: { trigger?: (ask: () => void) => ReactNode }) {
  const { db } = useServices();
  const messages = useMessages();
  const [confirming, setConfirming] = useState(false);
  return (
    <>
      {trigger ? (
        trigger(() => setConfirming(true))
      ) : (
        <div className={styles.subsection}>
          <p className={styles.note}>Give active projects, goals and areas colours that are easy to tell apart</p>
          <Button icon={<Palette />} onClick={() => setConfirming(true)}>
            Spread colours
          </Button>
        </div>
      )}
      {confirming && (
        <ConfirmDialog
          title="Spread colours"
          text="Give the active projects, the active goals and the areas new colours that are easy to tell apart? Other projects and goals keep theirs."
          confirmLabel="Spread colours"
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            setConfirming(false);
            void spreadAllColors(db, clock).then(() => messages.show({ text: 'Colours spread' }));
          }}
        />
      )}
    </>
  );
}
