type Month =
  'Jan' | 'Feb' | 'Mar' | 'Apr' | 'May' | 'Jun' | 'Jul' | 'Aug' | 'Sep' | 'Oct' | 'Nov' | 'Dec';

type JobDate = {
  year: number;
  month?: Month;
};

export type Job = {
  id: string;
  company: string;
  title: string;
  start: JobDate;
  end: JobDate;
  note?: string;
  highlights: readonly string[];
  stack?: readonly string[];
};

export const jobs: readonly Job[] = [
  {
    id: 'storage360',
    company: 'Storage360',
    title: 'Software Engineer IV',
    start: { year: 2021, month: 'Apr' },
    end: { year: 2026, month: 'Dec' },
    note: 'Promoted from Junior Engineer to Software Engineer IV',
    highlights: [
      'Built a property management platform from scratch for a national self-storage operator with about 90 facilities.',
      'Built features across the full rental lifecycle: online rentals, payments and billing, leases and e-signature, gate access, pricing, reporting, move-in and move-out.',
      'Started the version 2 front end as its sole engineer: a React Native app for web, iOS and Android on the existing Laravel API.',
      'Migrated the entire React codebase from class components to function components single-handedly.',
      'Ran deployments through Docker and GitLab CI/CD, managed the production database, and handled production incidents.',
      'Led a team of 4 starting an email delivery service on Amazon SES.',
      'Longest-tenured engineer on the team, through several refactors and four rounds of layoffs.',
    ],
    stack: ['Laravel', 'React', 'React Native', 'TypeScript', 'MySQL', 'Docker', 'AWS'],
  },
  {
    id: 'scorpion',
    company: 'Scorpion',
    title: 'Web Developer',
    start: { year: 2020, month: 'Jan' },
    end: { year: 2021, month: 'Mar' },
    highlights: [
      'Built client websites for a large digital marketing agency, working inside its proprietary .NET CMS.',
      'Built internal tools in C#.',
    ],
    stack: ['HTML', 'CSS', 'JavaScript', 'C#'],
  },
  {
    id: 'pubgenius',
    company: 'PubGenius',
    title: 'Software Engineer',
    start: { year: 2019 },
    end: { year: 2019 },
    highlights: [
      'Built ad placement, Google AdSense and tracking features at a three-person ad tech startup.',
    ],
    stack: ['React', 'TypeScript', 'Node.js'],
  },
  {
    id: 'freelance',
    company: 'Freelance',
    title: 'Web Developer',
    start: { year: 2017 },
    end: { year: 2019 },
    highlights: ['Built company websites for small business clients.'],
  },
];

const formatDate = ({ month, year }: JobDate): string => (month ? `${month} ${year}` : `${year}`);

const formatRange = (start: string, end: string): string =>
  start === end ? start : `${start} – ${end}`;

export const jobYears = ({ start, end }: Job): string =>
  formatRange(`${start.year}`, `${end.year}`);

export const jobPeriod = ({ start, end }: Job): string =>
  formatRange(formatDate(start), formatDate(end));

export const careerSpan = (career: readonly Job[]): string =>
  formatRange(
    `${Math.min(...career.map(({ start }) => start.year))}`,
    `${Math.max(...career.map(({ end }) => end.year))}`,
  );
