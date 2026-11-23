import { useState } from 'react';
import { useServices } from '../../../app/services.ts';
import { ColorPicker } from '../../../core/ui/components/ColorPicker.tsx';
import { ConfirmDialog } from '../../../core/ui/components/ConfirmDialog.tsx';
import { Sheet } from '../../../core/ui/components/Sheet.tsx';
import { TextField } from '../../../core/ui/components/TextField.tsx';
import { useLiveQuery } from '../../../core/db/live.ts';
import { farthestColor } from '../../../core/ui/colors.ts';
import type { Area } from '../../../core/db/schema.ts';
import { AREA_ERRORS, createArea, deleteArea, listAreaColorsInUse, updateArea } from '../data/areas-repository.ts';

export interface AreaSheetProps {
  /** The area to edit; a new area without it. */
  area?: Area;
  onClose: () => void;
}

const clock = () => new Date();

export function AreaSheet({ area, onClose }: AreaSheetProps) {
  const { db } = useServices();
  const [name, setName] = useState(area?.name ?? '');
  // The picked colour; until then an area shows its own and a new one the farthest from the other areas.
  const [picked, setPicked] = useState<string | null>(null);
  const colorsInUse = useLiveQuery((database) => listAreaColorsInUse(database, area?.id), [area?.id]);
  const color = picked ?? area?.color ?? (colorsInUse ? farthestColor(colorsInUse) : '');
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  async function save() {
    const result = area ? await updateArea(db, clock, area.id, { name, color: picked }) : await createArea(db, clock, { name, color: color || null });
    if (result.ok) onClose();
    else setError(AREA_ERRORS[result.error]);
  }

  return (
    <>
      <Sheet title={area ? 'Edit area' : 'New area'} onClose={onClose} onSave={() => void save()} onDelete={area ? () => setConfirming(true) : undefined}>
        <TextField
          label="Name"
          value={name}
          error={error}
          onChange={(event) => {
            setName(event.target.value);
            setError(null);
          }}
        />
        <ColorPicker label="Colour" value={color} onChange={setPicked} marks={colorsInUse} />
      </Sheet>
      {confirming && area && (
        <ConfirmDialog
          title="Delete area"
          text={`Delete "${area.name}"? Its projects stay, without an area.`}
          confirmLabel="Delete"
          danger
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            void deleteArea(db, clock, area.id).then(onClose);
          }}
        />
      )}
    </>
  );
}
