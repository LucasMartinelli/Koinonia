# Framework-specific Fix Guidelines

Use these guidelines when applying visual fixes discovered during browser review.

## General principles

- Prefer the framework's idiomatic styling mechanism already used by the project.
- Make the smallest selector/scoped change that fixes the visual issue.
- Do not introduce a styling library, CSS reset, or global override that the project does not already use.
- Re-check responsive behavior at mobile, tablet, and desktop widths after the fix.

## CSS-first projects

- Prefer co-located component CSS over global CSS.
- Use existing design tokens/custom properties before adding new values.
- Avoid `!important` unless overriding third-party CSS that cannot be changed directly.

## React / Next.js

- Determine whether the component is a Server Component or Client Component before adding interactivity.
- Prefer CSS modules, co-located CSS, or the project's existing styling system.
- Use `next/image` and framework metadata conventions when the issue involves images or SEO-visible markup.

## Angular

- Prefer component-scoped styles and `ChangeDetectionStrategy.OnPush`-safe state.
- Avoid global DOM manipulation; use Angular bindings and host/class bindings.
- Follow the project's existing signal/input/output patterns.

## Vue / Nuxt / Svelte

- Prefer single-file-component scoped styles.
- Keep fixes local to the component unless the issue is demonstrably global.
