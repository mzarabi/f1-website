import { useRef, useState } from 'react';
import type { Circuit } from '../../types/f1';
import styles from './CircuitMap.module.css';

/** The track layout; click it to see the labels full size. */
const CircuitMap = ({ circuit }: { circuit: Circuit }) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const [missing, setMissing] = useState(false);
  const src = `/assets/circuits/${circuit.circuitId}.webp`;
  const alt = `${circuit.circuitName} layout`;

  // Some circuits have no map.
  if (missing) return null;

  return (
    <>
      <button
        type="button"
        className={styles.open}
        aria-label={`Enlarge the ${alt}`}
        onClick={() => dialog.current?.showModal()}
      >
        <img src={src} alt={alt} onError={() => setMissing(true)} />
      </button>

      {/* Any click closes it; Escape works natively. */}
      <dialog
        ref={dialog}
        className={styles.dialog}
        onClick={() => dialog.current?.close()}
      >
        <img src={src} alt={alt} />
        <button type="button" className={styles.close}>
          Close
        </button>
      </dialog>
    </>
  );
};

export default CircuitMap;
