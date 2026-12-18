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
};

export const projects: readonly Project[] = [
  {
    name: 'New material',
    summary: 'Personal projects, built in the open. The first one lands here soon.',
    stack: [],
    chord: { name: 'Asus2', frets: ['x', 0, 2, 2, 0, 0] },
  },
];
