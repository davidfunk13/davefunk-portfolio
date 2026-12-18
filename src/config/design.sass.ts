import { knobSweep, layout, palette, photoWidths, shirt } from '@/config/design';
import { toSassMap, toSassVariables } from '@/lib/sass';

export const designSass = toSassVariables({
  breakpoints: toSassMap(layout.breakpoints, 'px'),
  'header-height': `${layout.headerHeight}px`,
  'page-gutter': `${layout.pageGutter}px`,
  'shirt-widest-column': `${shirt.widestColumn}px`,
  'shirt-height-per-width': shirt.viewBox.height / shirt.viewBox.width,
  palette: toSassMap(palette),
  'knob-sweep-start': `${knobSweep.minAngle}deg`,
  'knob-sweep-degrees': `${knobSweep.degrees}deg`,
  'photo-widths': toSassMap(photoWidths, 'px'),
});
