import { knobSweep } from '@/config/design';
import { KNOB_MAX, channels, initialLevels } from '@/features/amp/amp.config';
import { getLighting } from '@/features/amp/scripts/amp-state';
import { toSassMap, toSassStringMap, toSassVariables } from '@/lib/sass';

const channelGlow = Object.fromEntries(channels.map(({ id, glowRgb }) => [id, glowRgb.join(' ')]));

export const ampSass = toSassVariables({
  'knob-step': `${knobSweep.degrees / KNOB_MAX}deg`,
  'initial-levels': toSassMap(initialLevels),
  'initial-lighting': toSassStringMap(getLighting(initialLevels)),
  'channel-glow': toSassStringMap(channelGlow),
});
