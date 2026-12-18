export type Proficiency = 'fluent' | 'familiar' | 'learning';

export type Language = {
  name: string;
  level: Proficiency;
};

export const languages: readonly Language[] = [
  { name: 'TypeScript', level: 'fluent' },
  { name: 'JavaScript', level: 'fluent' },
  { name: 'PHP', level: 'fluent' },
  { name: 'SQL', level: 'fluent' },
  { name: 'Go', level: 'familiar' },
  { name: 'C#', level: 'familiar' },
  { name: 'Rust', level: 'learning' },
];

export const skillGroups = [
  {
    title: 'Front end',
    effect: 'Distortion',
    skills: ['React', 'React Native', 'Next.js', 'Vue', 'Svelte', 'Astro', 'Redux', 'Tailwind'],
  },
  {
    title: 'Back end and data',
    effect: 'Compressor',
    skills: [
      'Laravel',
      'Node.js',
      'Express',
      'GraphQL',
      'WebSockets',
      'MySQL',
      'PostgreSQL',
      'MongoDB',
      'Redis',
    ],
  },
  {
    title: 'Cloud and DevOps',
    effect: 'Reverb',
    skills: ['AWS', 'Docker', 'Linux', 'Nginx', 'GitLab CI/CD', 'GitHub Actions'],
  },
  {
    title: 'Testing and AI tooling',
    effect: 'Noise gate',
    skills: [
      'PHPUnit',
      'Jest',
      'Cypress',
      'Playwright',
      'Sentry',
      'New Relic',
      'Claude Code',
      'Codex',
    ],
  },
] as const;

export type SkillGroup = (typeof skillGroups)[number];
