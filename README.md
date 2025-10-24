# Match My Trial

Find actively recruiting and upcoming clinical trials in India based on disease/condition, age group, and gender.

## Getting Started

- `npm install` – install dependencies  
- `npm run dev` – start the development server on `http://localhost:3000`  
- `npm run build && npm start` – create and run the production build  
- `npm run lint` – run Next.js/ESLint checks

The first search against a condition/gender/age combination calls the ClinicalTrials.gov OpenAPI and stores the response in `.cache/trials-cache.json`. Subsequent searches reuse the cached response for up to two weeks before refreshing. A representative fallback dataset is returned if the API is unreachable so the interface still demonstrates expected behaviour. The cache directory is ignored by git.

## Project Notes

- UI matches the provided `match_my_trial_App_image.jpg` mockups using the supplied logo.
- Status indicators use green (recruiting), blue (not yet recruiting), and red (not recruiting) dots as shown in the designs.
- The About panel reproduces the supplied copy and will surface GitHub/LinkedIn links once available.
- The API route handles upstream failures by serving cached data when available and responds with friendly messaging if no trials match.

Ready for GitHub and future Vercel deployment once credentials and environment variables (if any) are added.
