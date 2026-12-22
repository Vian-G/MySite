# Portfolio instructions

## Portfolio Design Rules

1. Reuse the existing grid and keep the number of alignment lines small.
2. Give each shareable page a title, description, and social preview image.
3. Keep motion smooth. Treat 24 fps as the minimum and aim higher. Respect `prefers-reduced-motion`.
4. Keep each color ramp within one hue family.
5. Keep related buttons on one line when they fit. Let them wrap or stack on phones.
6. Ease gradient transitions.
7. Use slashed zeroes in code only. Keep standard zeroes in body text.
8. Fade overlapping elements as a group by applying opacity to their shared container.
9. Make the primary highlight stand out from secondary accents.
10. Reuse the existing design system before adding components or tokens.
11. Keep a visible focus ring for keyboard navigation.
12. Prevent page-level horizontal scrolling.
13. Avoid small, thin text.
14. Describe genuine urgency with specific words. Never manufacture urgency.
15. Use `min-height: 100svh` for full-screen sections so content can grow.
16. Tint shadows to suit colored surfaces.
17. Where practical, hang opening quotation marks outside the text alignment edge.
18. Avoid hyphens, en dashes, and em dashes in visible portfolio copy. Rephrase compounds, use “to” for ranges, and separate titles with a middle dot. Preserve exact names, identifiers, URLs, code, and mathematical operators.

## Deployment

Whenever the user says “deploy” or “use the deploy workflow”, complete the full CMU release unless they explicitly limit the scope. Use the `publish-cmu-portfolio` skill.

1. Verify that Build AFS Portfolio succeeded for the intended main revision and that `afs-deploy` matches it.
2. Run the MobaXterm `git-pull-site` session and confirm that the CMU checkout reached the expected deployment commit.
3. Publish Personal Web Pages for `viang` through CMU Publishing and confirm success.
4. Verify that https://www.andrew.cmu.edu/user/viang/ serves the expected build and that the requested changes and assets are live on the affected pages.

Only report deployment complete after live verification. If blocked, state the last verified step and resume from there.
