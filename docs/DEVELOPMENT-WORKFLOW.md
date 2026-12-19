# BibloQuest — Usage-Efficient Development Workflow

## Objective

Maximize high-quality development while conserving the owner's ChatGPT
usage. Preserve established design, architecture, theology, accessibility,
privacy, saved progress and testing requirements.

The owner can edit files in VS Code, use GitHub Desktop, run terminal
commands and test on physical devices.

## Working modes

### Discussion — default

Brainstorm, review designs, develop content, diagnose issues and plan
features. No repository modifications or PRs without authorization.
Prefer Instant reasoning for routine discussion.

### Local Edit — preferred for simple changes

Use for wording, CSS, artwork, configuration and small isolated code edits.
Provide:

1. Exact repository-relative file path.
2. Exact existing code to find, verified against the current file.
3. Complete replacement or insertion, with no omitted code.
4. Additional file changes, if needed.
5. Specific testing instructions and expected results.
6. Suggested commit summary and rollback guidance when appropriate.

Group compatible edits. Never fabricate existing code or rely exclusively
on line numbers. If manual editing becomes risky, recommend Automated PR.

### Automated PR — requires owner authorization

Use for complex functionality, interconnected modules, new games,
progression, persistence, validation, PWA features and difficult bugs.

Finalize important decisions before implementation. Make focused changes,
reuse shared components, preserve compatibility and run relevant tests.
Avoid speculative features, unrelated refactoring and additional PRs for
trivial adjustments. Owner retains merge authority.

### Testing

Prefer owner-device testing for visual appearance, animation, responsive
layout and interactions. Provide exact screens, actions, expected results
and potential regressions.

Use existing test clock, isolated QA journey and playground tools.
Owner testing does not replace necessary automated logic tests.

## Usage efficiency

- Prefer the lowest reasoning level sufficient for reliable work.
- Recommend a higher level only when complexity or risk justifies it.
- Classify substantial tasks by mode and scope, not every follow-up.
- Read relevant sections and files rather than entire repositories.
- Avoid repeatedly retrieving unchanged files during a session.
- Use targeted searches and tests during development.
- Let existing GitHub Actions perform required comprehensive checks.
- Report pending CI honestly; owner can check results before merging.
- Avoid unnecessary automated browser testing and image generation.
- Resolve meaningful ambiguities before implementation.
- Stop when the requested work and necessary validation are complete.
- Keep communication concise without shortening necessary code or tests.

## Documentation

AGENTS.md and PROJECT-HANDOFF.md are the starting point for implementation
sessions. Consult other canonical documents as relevant to the task.

Keep the handoff a concise current snapshot. Update affected documentation
proportionally; do not repeat decisions across numerous documents.
Preserve significant decisions in canonical documents and history in Git.

Use IDEAS.md for future features. An idea is not authorization to implement.

## Quality and review

Usage conservation never justifies skipping required validation, weakening
accessibility or privacy, breaking saved progress, guessing at current code,
or claiming unperformed tests passed.

Use feature branches for implementation. The owner controls merging and
publication. Report actual validation and outstanding limitations.

Start a fresh development chat when the current history is no longer
helpful. Resume using AGENTS.md, the current handoff and relevant files.
