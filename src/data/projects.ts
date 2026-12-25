export const HIGHEST_CHARTED_FRET = 4;

type Fret = 0 | 1 | 2 | 3 | typeof HIGHEST_CHARTED_FRET | 'x';

type FretsLowToHigh = readonly [Fret, Fret, Fret, Fret, Fret, Fret];

export type Chord = {
  name: string;
  frets: FretsLowToHigh;
};

export type Project = {
  name: string;
  summary: string;
  stack: readonly string[];
  chord: Chord;
  url?: string;
  isComingSoon?: boolean;
};

export const projects: readonly Project[] = [
  {
    name: 'Solo Teacher',
    summary:
      'A desktop app for learning guitar. Open or write a tab, edit it, and learn any section on an animated 3D neck. The repo is private for now.',
    stack: ['Electron', 'React', 'TypeScript', 'three.js', 'Python'],
    chord: { name: 'Asus2', frets: ['x', 0, 2, 2, 0, 0] },
    url: 'https://github.com/davidfunk13/solo-teacher',
    isComingSoon: true,
  },
];
