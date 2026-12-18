export const sections = [
  { id: 'skills', title: 'Skills', eyebrow: 'Full stack', inNav: true },
  { id: 'about', title: 'About', eyebrow: 'Intro', inNav: false },
  { id: 'experience', title: 'Experience', eyebrow: 'Tour dates', inNav: true },
  { id: 'reviews', title: 'Reviews', eyebrow: 'Press', inNav: false },
  { id: 'projects', title: 'Projects', eyebrow: 'Chord charts', inNav: true },
  { id: 'contact', title: 'Contact', eyebrow: 'Booking', inNav: true },
] as const;

export type SectionId = (typeof sections)[number]['id'];
