export const layout = {
  breakpoints: { compact: 360, phone: 560, tablet: 860, laptop: 1080 },
  headerHeight: 60,
  pageGutter: 20,
} as const;

export const palette = {
  background: '#0d0d0e',
  bezel: '#0c0b0b',
  panelEdge: '#141313',
  steel: '#77726a',
  chrome: '#8b8781',
  lit: '#f6f1e4',
  accent: '#f2a33c',
} as const;

export const knobSweep = { minAngle: -135, degrees: 270 } as const;

export const photoWidths = { phone: 340, tablet: 240, desktop: 280 } as const;

export const shirt = {
  widestColumn: 420,
  viewBox: { width: 400, height: 440 },
} as const;
