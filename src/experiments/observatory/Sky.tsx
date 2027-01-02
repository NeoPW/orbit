import { useLayoutEffect } from 'react';
import { sectionOf } from '../../core/routing/routes.ts';
import { useRoute } from '../../core/routing/useRoute.ts';
import { PICTURES, skyOf } from './pictures.ts';
import styles from './Sky.module.css';

/** The photograph of the current destination behind the whole app; `data-sky` on `<html>` sets the accent to match. */
export function Sky() {
  const current = skyOf(sectionOf(useRoute()));

  useLayoutEffect(() => {
    const { dataset } = document.documentElement;
    dataset.sky = current;
    return () => {
      delete dataset.sky;
    };
  }, [current]);

  return (
    <div className={styles.sky} aria-hidden="true">
      {PICTURES.map(({ id, src }) => (
        <img key={id} src={src} alt="" decoding="async" className={`${styles.picture} ${id === current ? styles.current : ''}`} />
      ))}
    </div>
  );
}
