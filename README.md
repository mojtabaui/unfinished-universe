# The Unfinished Universe

Portfolio of Mojtaba Yazdanpanah. Next.js 16 and plain Three.js.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

## Where to edit

| What | File |
| --- | --- |
| Bio, experience, education, skills, contact, PhD text | `src/content/profile.ts` |
| Balinex, Melina, ROBOTYPE, Village and extra case study text | `src/content/projects.ts` |
| Text carried over from the previous portfolio | `src/content/legacy-projects.ts` |
| Teaching | `src/content/academy.ts` |
| AI experiments | `src/content/experiments.ts` |
| Personal notes (drafts, rewrite these) | `src/content/garden.ts` |
| Names and positions of the six worlds | `src/content/locations.ts` |
| Résumé | `public/resume/Mojtaba_Yazdanpanah_CV.pdf` |

A case study section with no text shows as "Not written yet". Set `SHOW_PLACEHOLDERS` to `false` in `src/content/projects.ts` to hide all of them.

## How it fits together

- `src/components/Stage.tsx` keeps one canvas mounted and turns the current route into a camera position.
- `src/universe/engine.ts` handles camera, input, picking and the render loop.
- `src/universe/worlds/*` and `environment.ts` draw everything. They follow `src/universe/types.ts`.
- `src/universe/store.ts` links the HTML and the 3D scene.

Design rules are in `DESIGN.md`.
