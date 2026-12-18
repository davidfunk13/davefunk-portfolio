export type Review = {
  quote: string;
  author: string;
  title: string;
  relationship: string;
};

export const reviews: readonly Review[] = [
  {
    quote:
      'Dave is one of the most tenacious developers I’ve worked with. When a problem gets hard, he digs in and sees it through rather than settling for a workaround.',
    author: 'Brad Nolan',
    title: 'UX Designer, Senior Product Owner',
    relationship: 'Worked with Dave for four years',
  },
  {
    quote:
      'He has the kind of judgment you expect from a Senior Engineer. He knew when something needed to be built properly and when a simpler solution was the right call, and he could explain his reasoning so the whole team understood it.',
    author: 'Brian Báez',
    title: 'Software Engineer',
    relationship: 'Worked with Dave for more than two years',
  },
  {
    quote:
      'He is an incredible developer and I would trust no one more to work on the front end or backend of any software application.',
    author: 'Greyson Gorman',
    title: 'Product Owner at S360',
    relationship: 'Worked with Dave for half a decade',
  },
  {
    quote:
      'As the lead front-end engineer on the entire application, he established the patterns we followed and made the key decisions that shaped the codebase.',
    author: 'Anderson Altissimo',
    title: 'Senior Full-Stack / Product Engineer',
    relationship: 'Worked with Dave on the same team',
  },
];
