const experience = '9 years';
const metroArea = 'Denver';

export const site = {
  name: 'Dave Funk',
  role: 'Senior Full-Stack Software Engineer',
  location: `Littleton, CO (${metroArea} area)`,
  experience,
  availability: `Open to senior roles, remote or ${metroArea}`,
  description: `Senior full-stack engineer near ${metroArea} with ${experience} of experience building and running production web applications.`,
  education: {
    software: 'UCLA Extension, Full Stack Development',
    music: 'Berklee College of Music, Bachelor’s in Guitar Performance',
  },
  email: 'davefunk135@gmail.com',
  links: {
    github: 'https://github.com/davidfunk13',
    linkedin: 'https://www.linkedin.com/in/davidfunk13',
    resume: '/dave-funk-resume.pdf',
  },
} as const;
