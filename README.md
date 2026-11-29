# Smart Study Assistant

```bash
npm install
cp .env.example .env   # add your client-side Flagsmith environment key later
npm run dev
```

Preview both variants without Flagsmith: `/?variant=quiz` (A) and `/?variant=dashboard` (B).
The `?variant=` override is ignored once `VITE_FLAGSMITH_ENVIRONMENT_ID` is set in a production build.

## Flagsmith setup (not yet done)
1. Create a feature named `onboarding_variant` with string values `quiz` and `dashboard`.
2. Add it as a multivariate flag and split traffic between the two values.
3. Set `VITE_FLAGSMITH_ENVIRONMENT_ID` (client-side key only).
4. In Flagsmith Experimentation, use the `start_learning_click` event as the primary goal.
5. Check the event-tracking call in `src/flags.js` against the Flagsmith docs for your SDK version.
