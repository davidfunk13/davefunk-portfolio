import { expect, it } from 'vitest';
import { careerSpan, jobPeriod, jobYears, type Job } from './jobs';

const job: Job = {
  id: 'example',
  company: 'Example',
  title: 'Engineer',
  start: { year: 2021, month: 'Apr' },
  end: { year: 2026, month: 'Dec' },
  highlights: [],
};

it('shows a job as a range of months', () => {
  expect(jobPeriod(job)).toBe('Apr 2021 – Dec 2026');
});

it('shows a single year once when a job starts and ends in it', () => {
  const short: Job = { ...job, start: { year: 2019 }, end: { year: 2019 } };
  expect(jobYears(short)).toBe('2019');
  expect(jobPeriod(short)).toBe('2019');
});

it('spans a career from its earliest start to its latest end, in any order', () => {
  const first: Job = { ...job, start: { year: 2017 }, end: { year: 2019 } };
  expect(careerSpan([job, first])).toBe('2017 – 2026');
  expect(careerSpan([first, job])).toBe('2017 – 2026');
});
