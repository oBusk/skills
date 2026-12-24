# @oBusk/skills

Personal collection of agent skills, installable with [`pnpx skills`](https://npmx.dev/package/skills).

## Install

```bash
# Browse and pick a skill interactively
pnpx skills add oBusk/skills

# Install a specific skill directly
pnpx skills add oBusk/skills --skill nextjs-project-checkup
```

## Use without installing

Generate a prompt for one skill, or start a supported coding agent with it directly, without writing any files to the project:

```bash
pnpx skills use oBusk/skills@nextjs-project-checkup | claude

pnpx skills use oBusk/skills --skill nextjs-project-checkup --agent claude-code
```

## Skills

| Skill | What it does |
| --- | --- |
| [`nextjs-project-checkup`](skills/nextjs-project-checkup/) | Hygiene checkup for a Next.js project on Vercel — deps, audit, Tailwind v4, ESLint, pnpm toolchain, tsconfig, CI, Web Analytics, Fluid Compute |
| [`agents-md`](skills/agents-md/) | Create or update AGENTS.md and CLAUDE.md — the Next.js managed block, the @AGENTS.md reference, and the shared pnpm and code-comment sections |
| [`vercel-bot-policy`](skills/vercel-bot-policy/) | Bot and crawler policy — robots and Content-Signal, AI crawlers, Bot Protection, scanner denies, rate limiting |
| [`from-scratch`](skills/from-scratch/) | Compares the current work, a branch, a PR or a path with a fresh design made from the goal alone, to find structure left over from the iterations |
| [`review-findings`](skills/review-findings/) | Checks code review findings against the code, looks for shared causes, and recommends what to fix, leave or redesign before anything is changed |

## Structure

Each skill lives in its own directory under `skills/`, with a `SKILL.md`
containing YAML frontmatter (`name`, `description`) and instructions in the
body.

```
skills/
  nextjs-project-checkup/
    SKILL.md
```

## Adding a skill

1. Create `skills/<skill-name>/SKILL.md`.
2. Give it a specific `description` — it's what discovery matches against.
3. Add it to the table above.
