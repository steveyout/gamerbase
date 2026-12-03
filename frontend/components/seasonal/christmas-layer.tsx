'use client';

import 'react-christmas-effects/dist/index.css';
import { ChristmasEffects } from 'react-christmas-effects';

export function ChristmasLayer() {
  return (
    <ChristmasEffects
      snowflakeCount={85}
      showText={false}
      fireworks={false}
      force
    />
  );
}
