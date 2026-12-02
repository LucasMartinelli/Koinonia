---
name: web-design-guidelines
description: Review UI code for Web Interface Guidelines compliance. Use when asked to "review my UI", "check accessibility", "audit design", "review UX", or "check my site against best practices".
argument-hint: <file-or-pattern>
metadata:
  author: vercel
  version: '1.0.0'
---

# Web Interface Guidelines

Review files for compliance with Web Interface Guidelines.

## When to Use This Skill

Use when the goal is to **audit or review** interface code against web design best practices.

**Use when the user asks to:**

- Review a component or page UI ("review my UI", "check my interface")
- Verify interface accessibility ("check accessibility", "verify a11y")
- Audit design or UX of a screen ("audit design", "review UX")
- Check if the interface follows best practices ("check best practices")
- Review compliance with web standards ("check against standards")

**Also use when:**

- The user wants a quality checklist for their interface
- Need to ensure components follow accessibility guidelines (WCAG)
- Want feedback on usability without running the site in a browser
- Need to validate HTML/CSS/TSX code against recognized standards
- The focus is static code review (not visual inspection in the browser — for that use `web-design-reviewer`)

**Do NOT use when:**

- The goal is to visually inspect a running site in the browser (use `web-design-reviewer`)
- Want to create a new interface (use `frontend-design`)
- It's a functional/logic problem, not a design issue
- The focus is performance or debugging (use `chrome-devtools` or `systematic-debugging`)

## How It Works

1. Fetch the latest guidelines from the source URL below
2. Read the specified files (or prompt user for files/pattern)
3. Check against all rules in the fetched guidelines
4. Output findings in the terse `file:line` format

## Guidelines Source

Fetch fresh guidelines before each review:

```
https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md
```

Use WebFetch to retrieve the latest rules. The fetched content contains all the rules and output format instructions.

## Usage

When a user provides a file or pattern argument:

1. Fetch guidelines from the source URL above
2. Read the specified files
3. Apply all rules from the fetched guidelines
4. Output findings using the format specified in the guidelines

If no files specified, ask the user which files to review.
