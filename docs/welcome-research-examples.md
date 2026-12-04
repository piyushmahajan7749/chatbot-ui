# Welcome research questions

The current AWS app has a question field, five domain buttons, and a one-question-per-domain bug. The base GitHub branch has an older welcome screen. Apply the picker to the current form before releasing it. The marketing website does not change.

## Wiring the form

Import `WelcomeResearchExamples` from `@/components/onboarding/welcome-examples/picker.mjs` in the welcome form and replace only the existing “Suggested research questions” group. Keep the form, textarea, submit logic, and analytics handler. Bind the form’s existing question state directly.

```tsx
<WelcomeResearchExamples
  className={styles.questionPills}
  introClassName={styles.pillIntro}
  readQuestion={() => question}
  onSelect={setQuestion}
/>
```

The optional `onExampleEvent` receives only the stable domain ID and surface. Connect it to the existing example-selection analytics handler if present. Never send typed questions or science data to analytics. If the legacy group is a standalone component that cannot access the form state, the default adapter sends a bubbling input event to the textarea with ID `research-question`.

For an exact markup match, `node scripts/wire-welcome-examples.cjs <welcome-source.tsx>` prints the proposed source. Add `--write` to apply it. The helper requires `@babel/parser` (available with the app's Babel tooling). It leaves unrelated form content intact and refuses unfamiliar markup. Inspect the existing selection handler for side effects, preserve existing analytics, and remove any obsolete single-question constants left unused before releasing.

## Verification

- Run `node --test test/welcome-catalog.test.mjs` for catalogue invariants.
- Set `WELCOME_URL` to the integrated welcome-screen URL and run `npx playwright test -c test/welcome-playwright.config.ts`. It does not submit a real design.
- Verify all five domains produce distinct questions 1 to 4, wrap, and resume their own sequence. Verify an edited draft is retained unless its owner confirms replacement.
- The paper link points to the study inspiring the question and remains outside the submitted research text. Questions are original examples, not quotations or claims that users are guaranteed the same result.
