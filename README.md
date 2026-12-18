# davefunk.net

Portfolio site. Astro, TypeScript and SCSS, built to static files.

```sh
npm install
npm run dev      # local server
npm test         # unit tests
npm run lint     # eslint
npm run build    # type-check, then build to dist/
npm run format   # prettier
```

## Structure

```
src/
  config/       Site details, section order, logo data and shared design values
  data/         Skills, jobs and projects
  styles/       Design tokens, mixins, global styles
  lib/          Small helpers with no knowledge of the site
  components/   Reusable UI
  features/     Amp, guitar, skills, experience and projects: each keeps its own parts together
  sections/     Page sections
  layouts/      Document shell
  pages/        Routes
```

## Styles

- Every styled component `Name.astro` has `Name.styles.scss` beside it and pulls it in with `@use` inside its `<style>` tag. Astro scopes those styles to the component, unless the tag is marked `is:global`.
- Mixins shared by one feature sit in a partial in that feature's folder (`features/skills/_rack.scss`).
- No inline styles. A value that differs per instance is picked by an attribute and set in the stylesheet.
- Values defined in TypeScript config reach Sass through `src/config/sass-modules.ts`, so each one is written once.
- Scripts only set custom properties, and only for numbers that change while the page runs.
