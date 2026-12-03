'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

type FestivalType = 'christmas' | 'halloween' | null;

const ChristmasLayer = dynamic(
  () => import('./christmas-layer').then((m) => m.ChristmasLayer),
  { ssr: false }
);

const HALLOWEEN_CLASSES = [
  'halloween',
  'halloween-eyes',
  'halloween-witches',
  'halloween-spider-drop',
  'halloween-intensity-subtle',
];

function getActiveFestival(now: Date): FestivalType {
  const month = now.getMonth(); // 0 = Jan, 9 = Oct, 10 = Nov, 11 = Dec
  const day = now.getDate();

  // Halloween season: Oct 15 – Nov 2
  if ((month === 9 && day >= 15) || (month === 10 && day <= 2)) {
    return 'halloween';
  }

  // Christmas / Holiday season: Dec 1 – Jan 5
  if (month === 11 || (month === 0 && day <= 5)) {
    return 'christmas';
  }

  return null;
}

export function FestivalEffects() {
  const [festival, setFestival] = useState<FestivalType>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const active = getActiveFestival(new Date());
    if (!active) return undefined;

    let idleHandle: number | null = null;
    let timeoutHandle: ReturnType<typeof setTimeout> | null = null;

    const activate = () => setFestival(active);

    if (typeof window.requestIdleCallback === 'function') {
      idleHandle = window.requestIdleCallback(activate, { timeout: 1500 });
    } else {
      timeoutHandle = setTimeout(activate, 800);
    }

    return () => {
      if (idleHandle !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== null) {
        clearTimeout(timeoutHandle);
      }
    };
  }, []);

  useEffect(() => {
    if (festival !== 'halloween' || typeof document === 'undefined') {
      return undefined;
    }

    let cancelled = false;
    const { body } = document;
    body.setAttribute('data-halloween-start', '15-10');
    body.setAttribute('data-halloween-end', '02-11');
    body.classList.add(...HALLOWEEN_CLASSES);

    import('halloween.js')
      .then((mod) => {
        if (!cancelled && typeof mod.halloween === 'function') {
          mod.halloween();
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      body.classList.remove(...HALLOWEEN_CLASSES);
      body.removeAttribute('data-halloween-start');
      body.removeAttribute('data-halloween-end');
    };
  }, [festival]);

  if (festival !== 'christmas') {
    return null;
  }

  return (
    <div aria-hidden="true" style={{ pointerEvents: 'none' }}>
      <ChristmasLayer />
    </div>
  );
}
