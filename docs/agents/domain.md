# Domain Docs

How the engineering skills should consume this repo's domain documentation when exploring the codebase. Layout: **single-context**.

## Before exploring, read these

- **`GLOSSARY.md`** at the repo root.
- **`docs/DECISIONS.md`**: the single decision log for this repo (entry D20). Read the entries that touch the area you're about to work in. This repo does **not** use `docs/adr/`; where a skill says "ADR", it means an entry in `docs/DECISIONS.md`.
- The rest of `docs/` as pointed to from `AGENTS.md` (`CONTENT-MODEL.md` holds the content collection names and fields, which double as domain vocabulary).

If `GLOSSARY.md` doesn't exist, **proceed silently**. Don't flag its absence; don't suggest creating it upfront. The `/domain-modeling` skill (reached via `/grill-with-docs` and `/improve-codebase-architecture`) creates it lazily when terms actually get resolved.

## File structure

```
/
├── GLOSSARY.md          (created lazily)
├── docs/DECISIONS.md    decision log: D1, D2, … (date · status, reason, rejected alternatives)
└── src/
```

## Recording a decision

Append a new `### D<n>. <title>` entry to `docs/DECISIONS.md` in its existing format: date · status, reason, rejected alternatives. Don't edit past entries except to change their status; a reversal is a new entry that names the one it supersedes, and needs the web lead's approval.

## Use the glossary's vocabulary

When your output names a domain concept (in an issue title, a refactor proposal, a hypothesis, a test name), use the term as defined in `GLOSSARY.md` and `docs/CONTENT-MODEL.md` (e.g. `people`, `departments`, `publications`, tier names Member / Activist / Pengurus). Don't drift to synonyms the glossary explicitly avoids.

If the concept you need isn't in the glossary yet, that's a signal: either you're inventing language the project doesn't use (reconsider) or there's a real gap (note it for `/domain-modeling`).

## Flag decision conflicts

If your output contradicts an entry in `docs/DECISIONS.md`, surface it explicitly rather than silently overriding:

> _Contradicts D5 (Google Forms for registration), but worth reopening because…_
