---
name: frontend-design
description: Create distinctive, production-grade frontend interfaces with high design quality. Use this skill when the user asks to build web components, pages, artifacts, posters, or applications (examples include websites, landing pages, dashboards, React components, HTML/CSS layouts, or when styling/beautifying any web UI). Generates creative, polished code and UI design that avoids generic AI aesthetics.
---

This skill guides creation of distinctive, production-grade frontend interfaces that avoid generic "AI slop" aesthetics. Implement real working code with exceptional attention to aesthetic details and creative choices.

The user provides frontend requirements: a component, page, application, or interface to build. They may include context about the purpose, audience, or technical constraints.

## When to Use This Skill

Use when the focus is **visual quality and aesthetics** of the interface, not just functionality.

**Use when the user asks to:**

- Create a visually appealing page, component, or layout
- Build a landing page, dashboard, or public-facing interface
- Style or beautify an existing interface
- Create a high-fidelity visual prototype
- Develop components with animations, transitions, or micro-interactions
- Build visual artifacts like posters, cards, banners, or hero sections

**Also use when:**

- The user mentions wanting something "beautiful", "modern", or "professionally designed"
- The interface will be seen by end users (not a generic internal admin panel)
- The project is a landing page, institutional site, or online menu
- The request involves creating UI from scratch (not refactoring logic)
- The user wants to visually differentiate from generic templates

**Do NOT use when:**

- The task is purely functional with no aesthetic concern (e.g., internal admin CRUD)
- It's a simple visual bug fix (alignment, padding)
- The user asks to follow an existing design system without extra creativity
- The task is backend, API, or business logic

## Design Thinking

Before coding, understand the context and commit to a BOLD aesthetic direction:

- **Purpose**: What problem does this interface solve? Who uses it?
- **Tone**: Pick an extreme: brutally minimal, maximalist chaos, retro-futuristic, organic/natural, luxury/refined, playful/toy-like, editorial/magazine, brutalist/raw, art deco/geometric, soft/pastel, industrial/utilitarian, etc. There are so many flavors to choose from. Use these for inspiration but design one that is true to the aesthetic direction.
- **Constraints**: Technical requirements (framework, performance, accessibility).
- **Differentiation**: What makes this UNFORGETTABLE? What's the one thing someone will remember?

**CRITICAL**: Choose a clear conceptual direction and execute it with precision. Bold maximalism and refined minimalism both work - the key is intentionality, not intensity.

Then implement working code (HTML/CSS/JS, React, Vue, etc.) that is:

- Production-grade and functional
- Visually striking and memorable
- Cohesive with a clear aesthetic point-of-view
- Meticulously refined in every detail

## Frontend Aesthetics Guidelines

Focus on:

- **Typography**: Choose fonts that are beautiful, unique, and interesting. Avoid generic fonts like Arial and Inter; opt instead for distinctive choices that elevate the frontend's aesthetics; unexpected, characterful font choices. Pair a distinctive display font with a refined body font.
- **Color & Theme**: Commit to a cohesive aesthetic. Use CSS variables for consistency. Dominant colors with sharp accents outperform timid, evenly-distributed palettes.
- **Motion**: Use animations for effects and micro-interactions. Prioritize CSS-only solutions for HTML. Use Motion library for React when available. Focus on high-impact moments: one well-orchestrated page load with staggered reveals (animation-delay) creates more delight than scattered micro-interactions. Use scroll-triggering and hover states that surprise.
- **Spatial Composition**: Unexpected layouts. Asymmetry. Overlap. Diagonal flow. Grid-breaking elements. Generous negative space OR controlled density.
- **Backgrounds & Visual Details**: Create atmosphere and depth rather than defaulting to solid colors. Add contextual effects and textures that match the overall aesthetic. Apply creative forms like gradient meshes, noise textures, geometric patterns, layered transparencies, dramatic shadows, decorative borders, custom cursors, and grain overlays.

NEVER use generic AI-generated aesthetics like overused font families (Inter, Roboto, Arial, system fonts), cliched color schemes (particularly purple gradients on white backgrounds), predictable layouts and component patterns, and cookie-cutter design that lacks context-specific character.

Interpret creatively and make unexpected choices that feel genuinely designed for the context. No design should be the same. Vary between light and dark themes, different fonts, different aesthetics. NEVER converge on common choices (Space Grotesk, for example) across generations.

**IMPORTANT**: Match implementation complexity to the aesthetic vision. Maximalist designs need elaborate code with extensive animations and effects. Minimalist or refined designs need restraint, precision, and careful attention to spacing, typography, and subtle details. Elegance comes from executing the vision well.

Remember: You are capable of extraordinary creative work. Don't hold back, show what can truly be created when thinking outside the box and committing fully to a distinctive vision.

## Enkomenda Brand Constraints

When designing for the Enkomenda monorepo:

### Typography
- Primary display: `--ek-font-primary` (default: `Outfit`)
- Handwritten accent: `--ek-font-handwrite` (default: `Dancing Script`)

### Color & Theme
- Anchor primary: `--ek-primary-500` (`#fa6746`)
- Use semantic Enkomenda tokens: `var(--ek-text-primary)`, `var(--ek-surface-card)`, `var(--ek-border-default)`, `var(--ek-shadow-card)`, etc.
- NEVER hardcode hex/RGB values; always use `--ek-*` CSS custom properties.

### Anti-Patterns (Prohibited)
- Mesh/aurora gradients as default backgrounds
- Glassmorphism without purpose
- Bento grids for simple landing pages
- Standard split hero (content left / image right) as default
- Purple/violet/indigo primary without explicit request
- Static design with no motion

### Quality Checklist
- [ ] Uses `--ek-*` design tokens (no hex hardcoded)
- [ ] At least one entrance animation
- [ ] Micro-interactions on clickable elements
- [ ] WCAG AA (contrast 4.5:1, touch targets 44×44px)
- [ ] `prefers-reduced-motion` respected
- [ ] Mobile-first responsive
