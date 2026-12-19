import { knobSweep } from '@/config/design';
import { finishes, knobTickCount, lampByLevel, rackColors } from '@/features/skills/rack.config';
import { toSassMap, toSassStringMap, toSassVariables } from '@/lib/sass';

const finishMaps = Object.fromEntries(
  Object.entries(finishes).map(([name, colors]) => [name, toSassStringMap(colors)]),
);

export const rackSass = toSassVariables({
  colors: toSassStringMap(rackColors),
  finishes: toSassMap(finishMaps),
  'lamp-by-level': toSassStringMap(lampByLevel),
  'knob-tick-gap': `${knobSweep.degrees / knobTickCount}deg`,
});
