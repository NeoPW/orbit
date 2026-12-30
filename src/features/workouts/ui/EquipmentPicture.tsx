import { Bike, Car, Cat, Dog, Microwave, Milk, Motorbike, Panda, WashingMachine, type LucideIcon } from 'lucide-react';
import type { CSSProperties } from 'react';
import { STACK_PLATES, type Picture, type ThingKey } from '../domain/equipment.ts';
import styles from './EquipmentPicture.module.css';

const ICONS: Record<ThingKey, LucideIcon> = {
  car: Car,
  motorbike: Motorbike,
  panda: Panda,
  washingMachine: WashingMachine,
  labrador: Dog,
  microwave: Microwave,
  bike: Bike,
  cat: Cat,
  milk: Milk,
};

/** A plate's height in px and theme colour by its size in kg. */
const PLATES: Record<number, [number, string]> = {
  25: [96, 'var(--pc4)'],
  20: [88, 'var(--pc1)'],
  15: [76, 'var(--pc7)'],
  10: [64, 'var(--pc2)'],
  5: [48, 'var(--color-text)'],
  2.5: [38, 'var(--color-text-muted)'],
  1.25: [30, 'var(--color-text-muted)'],
};

function Plate({ size }: { size: number }) {
  const [height, color] = PLATES[size] ?? [30, 'var(--color-text-muted)'];
  return <span className={styles.plate} data-heavy={size >= 10 || undefined} style={{ '--height': `${height}px`, '--color': color } as CSSProperties} />;
}

function Barbell({ plates }: { plates: number[] }) {
  return (
    <div className={styles.barbell}>
      <span className={styles.shaft} />
      <span className={styles.collar} />
      {plates.map((size, i) => (
        <Plate key={i} size={size} />
      ))}
      <span className={styles.sleeve} />
    </div>
  );
}

function Dumbbell({ discs }: { discs: number[] }) {
  const side = (list: number[]) =>
    list.map((size, i) => <span key={i} className={styles.disc} style={{ '--height': `${20 + Math.sqrt(size) * 9}px` } as CSSProperties} />);
  return (
    <div className={styles.dumbbell}>
      {/* Largest discs inside, next to the grip. */}
      {side([...discs].reverse())}
      <span className={styles.grip} />
      {side(discs)}
    </div>
  );
}

function Stack({ step, pin, addOn }: { step: number; pin: number; addOn: boolean }) {
  return (
    <div className={styles.stack}>
      {addOn && <span className={styles.addOn}>+ add-on</span>}
      {Array.from({ length: STACK_PLATES }, (_, i) => i + 1).map((n) => (
        <span key={n} className={styles.slab} data-on={n <= pin || undefined} data-pin={n === pin || undefined}>
          {n * step}
        </span>
      ))}
    </div>
  );
}

/** What the value sheet draws for a weight, with its caption. Just a picture: the caption says it all. */
export function EquipmentPicture({ picture }: { picture: Picture }) {
  const Icon = picture.type === 'comparison' ? ICONS[picture.comparison.thing] : null;
  return (
    <figure className={styles.figure}>
      <div className={styles.art} role="img" aria-label={picture.caption || picture.detail}>
        {picture.type === 'barbell' && <Barbell plates={picture.plates ?? []} />}
        {picture.type === 'dumbbell' && (
          <div className={styles.pair}>
            <Dumbbell discs={picture.discs} />
            <Dumbbell discs={picture.discs} />
          </div>
        )}
        {picture.type === 'stack' && <Stack {...picture.stack} />}
        {picture.type === 'comparison' && Icon && (
          <div className={styles.things}>
            {Array.from({ length: picture.comparison.icons }, (_, i) => (
              <Icon key={i} data-alternate={i % 2 || undefined} />
            ))}
            {picture.comparison.partial && <Icon data-partial />}
          </div>
        )}
      </div>
      <figcaption className={styles.caption}>
        {picture.caption && <strong>{picture.caption}</strong>}
        {picture.detail && <span>{picture.detail}</span>}
      </figcaption>
    </figure>
  );
}
