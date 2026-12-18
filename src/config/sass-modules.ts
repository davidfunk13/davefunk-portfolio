import { designSass } from '@/config/design.sass';
import { ampSass } from '@/features/amp/amp.sass';
import { rackSass } from '@/features/skills/rack.sass';

export const sassModules: Readonly<Record<string, string>> = {
  design: designSass,
  'rack-config': rackSass,
  'amp-config': ampSass,
};
